import type { CrawlResult, PageBlockReason, RedirectHop } from './types'
import { isPrivateHostname } from './validate'
import { assessPageValidity } from './page-validity'
import { readCapped } from './read-capped'
import { getRenderProxy, proxyCouldHelp, PROXY_TIMEOUT_MS, type RenderProxy } from './render-proxy'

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
 * Fetch and validate a page, retrying through the configured render proxy when
 * the direct attempt was blocked by something a different egress would avoid.
 *
 * `proxy` is passed explicitly by crawlAll so a batch resolves the setting once
 * instead of hitting the settings store per URL. Omit it to resolve per call;
 * pass null to force a direct-only fetch.
 */
export async function crawlPage(
  url: string,
  device: 'desktop' | 'mobile' = 'desktop',
  proxy?: RenderProxy | null
): Promise<CrawlResult> {
  const direct = await crawlDirect(url, device)
  if (!direct.error) return direct
  if (!proxyCouldHelp(direct.blockedReason, direct.status)) return direct

  const resolved = proxy === undefined ? await getRenderProxy() : proxy
  if (!resolved) return direct

  return crawlViaProxy(url, resolved, direct)
}

async function crawlDirect(url: string, device: 'desktop' | 'mobile'): Promise<CrawlResult> {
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

      // A 2xx with an HTML content-type is not proof we got the page. Bot
      // protection answers with a challenge stub and a *success* status —
      // SiteGround's Anti-Bot AI uses 202 with a ~170-byte meta-refresh to
      // /.well-known/sgcaptcha/. Analyzing that stub is what produced reports
      // reading "0 words" with a score and a list of fixes, all describing a
      // firewall rather than the site. Drop the body so nothing downstream can
      // score it, and name the blocker instead.
      if (html !== null) {
        const validity = assessPageValidity(html, res.status)
        if (!validity.ok) {
          return {
            url,
            finalUrl: currentUrl,
            status: res.status,
            redirectChain,
            html: null,
            contentType,
            fetchMs: Date.now() - started,
            error: validity.detail ?? `The page could not be read (${validity.reason}).`,
            blockedReason: validity.reason,
          }
        }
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
        blockedReason: res.ok ? (html === null ? 'not_html' : undefined) : 'http_error',
      }
    }
    return failure(url, currentUrl, redirectChain, started, 'Too many redirects.')
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'TimeoutError'
        ? 'The page took too long to respond (timeout).'
        : describeFetchError(err)
    return failure(url, currentUrl, redirectChain, started, message, 'transport_error')
  }
}

// Node's fetch reports every transport failure as the bare string "fetch
// failed" and hides the real reason on `cause`. Surfacing only the wrapper
// produced "Fetch failed: fetch failed", which tells the user nothing. A host
// that drops the connection mid-handshake is overwhelmingly bot protection
// refusing a datacenter IP, so say that rather than echo the wrapper.
function describeFetchError(err: unknown): string {
  const cause = err instanceof Error ? (err as Error & { cause?: unknown }).cause : undefined
  const causeMessage =
    cause instanceof Error ? cause.message : typeof cause === 'string' ? cause : null
  const code =
    cause && typeof cause === 'object' && 'code' in cause ? String((cause as { code: unknown }).code) : null
  const detail = [code, causeMessage].filter(Boolean).join(': ')

  const base =
    'The server closed the connection without returning a page. A site that loads in your ' +
    'browser can still refuse automated requests from a datacenter IP — host-level bot ' +
    'protection (SiteGround Anti-Bot AI, Cloudflare, a WAF) is the usual cause.'
  return detail ? `${base} (${detail})` : base
}

function httpError(status: number): string {
  if (status === 403) return 'The site blocked our crawler (403 Forbidden).'
  if (status === 404) return 'Page not found (404).'
  if (status === 429) return 'The site rate-limited our crawler (429).'
  if (status >= 500) return `The site returned a server error (${status}).`
  return `HTTP ${status}`
}

function failure(
  url: string,
  finalUrl: string,
  redirectChain: RedirectHop[],
  started: number,
  error: string,
  blockedReason: PageBlockReason = 'transport_error'
): CrawlResult {
  return {
    url,
    finalUrl,
    status: 0,
    redirectChain,
    html: null,
    contentType: null,
    fetchMs: Date.now() - started,
    error,
    blockedReason,
  }
}

// ── Render-proxy retry ────────────────────────────────────────────────────────

/**
 * Re-fetch a blocked page through the render proxy.
 *
 * The proxy resolves the target's redirects itself, so no chain is observed
 * here and `status` stays 0: reporting the proxy's own 200 as the origin's is
 * exactly the fabrication the validity gate exists to prevent. On any failure
 * the ORIGINAL blocker is returned — that is what the site owner must act on —
 * with the proxy outcome appended as context. The proxy URL carries an API key
 * and is never included in an error message.
 */
async function crawlViaProxy(url: string, proxy: RenderProxy, direct: CrawlResult): Promise<CrawlResult> {
  const started = Date.now()
  try {
    // Re-check the target itself: a private address must never be handed to a
    // third-party fetcher, which would turn the proxy into an SSRF relay.
    if (isPrivateHostname(new URL(url).hostname)) return direct

    const { url: proxyUrl, init } = proxy.request(url)
    const res = await fetch(proxyUrl, { ...init, signal: AbortSignal.timeout(PROXY_TIMEOUT_MS) })

    if (!res.ok) {
      res.body?.cancel().catch(() => {})
      return proxyFailed(direct, started, `${proxy.label} returned HTTP ${res.status}`)
    }

    const page = await proxy.readPage(res, MAX_BODY_BYTES)
    if (!page) return proxyFailed(direct, started, `${proxy.label} returned no page`)

    // Where the proxy discloses the origin's status, grade against THAT, so an
    // origin 404 handed back inside a proxy's own 200 is still rejected rather
    // than scored. Where it does not, assume nothing beyond a readable body.
    const validity = assessPageValidity(page.html, page.originStatus ?? 200)
    if (!validity.ok) {
      return proxyFailed(
        direct,
        started,
        validity.reason === 'waf_challenge'
          ? `${proxy.label} was served the same bot challenge`
          : `the page via ${proxy.label} was unusable (${validity.reason})`
      )
    }

    return {
      url,
      finalUrl: direct.finalUrl,
      // 0 when the proxy disclosed no origin status: reporting the proxy's own
      // 200 as the origin's is the fabrication viaProxy exists to prevent.
      status: page.originStatus ?? 0,
      // The proxy resolves the target's redirects itself, so no chain was seen.
      redirectChain: [],
      html: page.html,
      contentType: 'text/html',
      fetchMs: direct.fetchMs + (Date.now() - started),
      error: null,
      viaProxy: true,
    }
  } catch (err) {
    const why =
      err instanceof Error && err.name === 'TimeoutError'
        ? `${proxy.label} timed out`
        : `${proxy.label} could not be reached`
    return proxyFailed(direct, started, why)
  }
}

function proxyFailed(direct: CrawlResult, started: number, why: string): CrawlResult {
  return {
    ...direct,
    fetchMs: direct.fetchMs + (Date.now() - started),
    error: `${direct.error} (Retried through the render proxy — ${why}.)`,
  }
}

/** Crawl many URLs with bounded concurrency. */
export async function crawlAll(
  urls: string[],
  device: 'desktop' | 'mobile',
  concurrency = 4,
  onProgress?: (done: number, total: number) => void
): Promise<CrawlResult[]> {
  const results: CrawlResult[] = new Array(urls.length)
  // Resolved once: getRenderProxy reads the settings store, and a batch would
  // otherwise re-read it for every URL.
  const proxy = await getRenderProxy()
  let next = 0
  let done = 0
  async function worker() {
    for (;;) {
      const i = next++
      if (i >= urls.length) return
      results[i] = await crawlPage(urls[i], device, proxy)
      done++
      onProgress?.(done, urls.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker))
  return results
}
