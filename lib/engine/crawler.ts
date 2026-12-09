import type { CrawlResult, RedirectHop } from './types'
import { isPrivateHostname } from './validate'
import { assessPageValidity } from '../../app/api/seo-scan/page-validity'
import {
  getRenderProxy,
  classifyNetworkError,
  networkErrorDetail,
  type RenderProxy,
  type ProxiedPage,
} from '../../app/api/seo-scan/render-proxy'

// Lightweight page crawler: follows redirects manually so the full chain is
// recorded, enforces timeouts and a response-size cap, and degrades to a
// structured error instead of throwing.

const USER_AGENTS = {
  desktop:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 SEOIntelBot/1.0',
  mobile:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1 SEOIntelBot/1.0',
}

const MAX_REDIRECTS = 8
const MAX_BODY_BYTES = 3 * 1024 * 1024 // 3 MB of HTML is plenty for analysis
const FETCH_TIMEOUT_MS = 25_000

/**
 * Crawl one page, falling back to the render proxy when a direct fetch cannot
 * read it.
 *
 * Host-level bot protection (SiteGround Anti-Bot AI, Cloudflare and the rest)
 * refuses datacenter IPs, so a page that loads in a browser can be completely
 * unreadable from the server this runs on. Without the fallback the audit has
 * nothing to score; with it, a configured proxy fetches the page from a
 * residential IP. The proxy is only consulted when the direct attempt produced
 * nothing usable, so a reachable site never incurs its cost.
 */
export async function crawlPage(
  url: string,
  device: 'desktop' | 'mobile' = 'desktop'
): Promise<CrawlResult> {
  const direct = await crawlDirect(url, device)
  if (direct.html && assessPageValidity(direct.html, direct.status).ok) return direct

  // No DNS record means there is no host to reach from anywhere, so the proxy
  // cannot help and is not billed for a typo.
  if (direct.netError === 'dns') return direct

  // A private address is refused above. Sending it to an external fetcher
  // instead would launder the request the guard just refused, so the proxy is
  // not offered a target the direct path would not take.
  try {
    if (isPrivateHostname(new URL(url).hostname)) return direct
  } catch {
    return direct
  }

  const proxy = getRenderProxy()
  if (!proxy) return direct

  try {
    const page = await fetchThroughProxy(proxy, url)
    if (page) {
      // The proxy's own success says nothing about the origin. Judge the page
      // on the origin status where the proxy discloses it, and otherwise only
      // on the validity gate that rejects challenge pages and error documents.
      const status = page.originStatus ?? 200
      if (assessPageValidity(page.html, status).ok) {
        return {
          ...direct,
          status,
          html: page.html,
          contentType: 'text/html',
          error: null,
          viaProxy: true,
          netError: undefined,
        }
      }
    }
  } catch {
    /* keep the direct result */
  }
  return direct
}

async function fetchThroughProxy(proxy: RenderProxy, target: string): Promise<ProxiedPage | null> {
  const { url, init } = proxy.request(target)
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
  if (!res.ok) return null
  return proxy.readPage(res, MAX_BODY_BYTES)
}

async function crawlDirect(url: string, device: 'desktop' | 'mobile' = 'desktop'): Promise<CrawlResult> {
  const started = Date.now()
  const redirectChain: RedirectHop[] = []
  let currentUrl = url

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const parsed = new URL(currentUrl)
      if (isPrivateHostname(parsed.hostname)) {
        return failure(url, currentUrl, redirectChain, started, 'Redirected to a private address — blocked.')
      }

      const res = await fetch(currentUrl, {
        redirect: 'manual',
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          'User-Agent': USER_AGENTS[device],
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      })

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location')
        res.body?.cancel().catch(() => {})
        if (!location) {
          return failure(url, currentUrl, redirectChain, started, `Redirect (${res.status}) without a Location header.`)
        }
        redirectChain.push({ url: currentUrl, status: res.status })
        currentUrl = new URL(location, currentUrl).toString()
        if (hop === MAX_REDIRECTS) {
          return failure(url, currentUrl, redirectChain, started, 'Too many redirects.')
        }
        continue
      }

      const contentType = res.headers.get('content-type')
      let html: string | null = null
      if (res.ok && contentType && /text\/html|application\/xhtml/i.test(contentType)) {
        html = await readCapped(res, MAX_BODY_BYTES)
      } else {
        res.body?.cancel().catch(() => {})
      }

      return {
        url,
        finalUrl: currentUrl,
        status: res.status,
        redirectChain,
        html,
        contentType,
        fetchMs: Date.now() - started,
        error: res.ok
          ? html === null
            ? `Not an HTML page (content-type: ${contentType ?? 'unknown'}).`
            : null
          : httpError(res.status),
      }
    }
    return failure(url, currentUrl, redirectChain, started, 'Too many redirects.')
  } catch (err) {
    // `fetch` reports a non-resolving domain and a dropped connection alike, as
    // a bare "fetch failed", with the real cause on `err.cause`. Relaying that
    // string told the user nothing; classify it so the reason is specific and,
    // above all, so a typo'd domain is not reported as bot protection.
    const kind = classifyNetworkError(err)
    let host = currentUrl
    try {
      host = new URL(currentUrl).host
    } catch {
      /* keep the raw value */
    }
    return { ...failure(url, currentUrl, redirectChain, started, networkErrorDetail(kind, host)), netError: kind }
  }
}

function httpError(status: number): string {
  if (status === 403) return 'The site blocked our crawler (403 Forbidden).'
  if (status === 404) return 'Page not found (404).'
  if (status === 429) return 'The site rate-limited our crawler (429).'
  if (status >= 500) return `The site returned a server error (${status}).`
  return `HTTP ${status}`
}

function failure(url: string, finalUrl: string, redirectChain: RedirectHop[], started: number, error: string): CrawlResult {
  return { url, finalUrl, status: 0, redirectChain, html: null, contentType: null, fetchMs: Date.now() - started, error }
}

async function readCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return ''
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    chunks.push(value)
    if (total >= maxBytes) {
      await reader.cancel().catch(() => {})
      break
    }
  }
  const merged = new Uint8Array(Math.min(total, maxBytes))
  let offset = 0
  for (const chunk of chunks) {
    const slice = chunk.subarray(0, Math.min(chunk.byteLength, merged.byteLength - offset))
    merged.set(slice, offset)
    offset += slice.byteLength
    if (offset >= merged.byteLength) break
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged)
}

/** Crawl many URLs with bounded concurrency. */
export async function crawlAll(
  urls: string[],
  device: 'desktop' | 'mobile',
  concurrency = 4,
  onProgress?: (done: number, total: number) => void
): Promise<CrawlResult[]> {
  const results: CrawlResult[] = new Array(urls.length)
  let next = 0
  let done = 0
  async function worker() {
    for (;;) {
      const i = next++
      if (i >= urls.length) return
      results[i] = await crawlPage(urls[i], device)
      done++
      onProgress?.(done, urls.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker))
  return results
}
