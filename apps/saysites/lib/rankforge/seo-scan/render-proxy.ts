// Render-proxy fallback shared by the single-page scan and the site audit.
//
// SiteGround's Anti-Bot AI (and Cloudflare, and most WAFs) refuse datacenter
// IPs outright, so a site that loads fine in a browser is unreadable from the
// server this app runs on. Every site on one SiteGround account behaves the
// same way, which is why a working audit and a blocked one can differ only by
// which host the target happens to sit on.
//
// Two proxy shapes are supported, tried in this order:
//
//   SCRAPE_API_TEMPLATE  a GET URL with a {{url}} placeholder. Fits the
//                        mainstream scrapers (ScrapingBee, ScraperAPI,
//                        ZenRows, Zyte) and any in-house renderer.
//   FIRECRAWL_API_KEY    Firecrawl's POST API, which a GET template cannot
//                        express. Also reports the ORIGIN's status code, so a
//                        404 relayed inside a successful proxy reply is still
//                        rejected instead of scored.
//
// Both hold a billable API key. Errors name only the proxy's host or product
// name — never the configured value.

export interface ProxiedPage {
  html: string
  /** Status the ORIGIN gave the proxy, when disclosed. Undefined when unknowable. */
  originStatus?: number
}

export interface RenderProxy {
  /** Safe to show a user: a bare host or product name, never the key. */
  label: string
  request(target: string): { url: string; init: RequestInit }
  readPage(res: Response, maxBytes: number): Promise<ProxiedPage | null>
}

const PLACEHOLDER = '{{url}}'

async function readCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return res.text()
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let out = ''
  let received = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    received += value.byteLength
    out += decoder.decode(value, { stream: true })
    if (received >= maxBytes) {
      await reader.cancel().catch(() => {})
      break
    }
  }
  return out
}

export function buildTemplateProxy(template: string | null | undefined): RenderProxy | null {
  const t = template?.trim()
  if (!t || !t.includes(PLACEHOLDER)) return null
  let host: string
  try {
    host = new URL(t.split(PLACEHOLDER).join(encodeURIComponent('https://example.com'))).host
  } catch {
    return null
  }
  return {
    label: host,
    request: (target) => ({
      // split/join, not replace: a bare `$&` in a target would be read as a
      // backreference by String.replace and corrupt the URL.
      url: t.split(PLACEHOLDER).join(encodeURIComponent(target)),
      init: { redirect: 'follow' },
    }),
    // A GET proxy returns the page body and says nothing about the origin's
    // status, so none is claimed.
    readPage: async (res, maxBytes) => {
      const html = await readCapped(res, maxBytes)
      return html ? { html } : null
    },
  }
}

export function buildFirecrawlProxy(apiKey: string | null | undefined): RenderProxy | null {
  const key = apiKey?.trim()
  if (!key) return null
  return {
    label: 'Firecrawl',
    request: (target) => ({
      url: 'https://api.firecrawl.dev/v2/scrape',
      init: {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        // rawHtml, not markdown: the extractor reads head tags, canonical and
        // schema. maxAge 0 forces a live fetch so a blocked page is never
        // answered out of a stale index.
        body: JSON.stringify({ url: target, formats: ['rawHtml'], onlyMainContent: false, maxAge: 0 }),
      },
    }),
    readPage: async (res, maxBytes) => {
      const text = await readCapped(res, maxBytes)
      let parsed: unknown
      try {
        parsed = JSON.parse(text)
      } catch {
        return null
      }
      const body = parsed as { data?: Record<string, unknown> } & Record<string, unknown>
      const page = (body.data ?? body) as { rawHtml?: unknown; metadata?: { statusCode?: unknown } }
      const html = typeof page.rawHtml === 'string' ? page.rawHtml : null
      if (!html) return null
      const status = page.metadata?.statusCode
      return { html, originStatus: typeof status === 'number' ? status : undefined }
    },
  }
}

/** The configured proxy, or null when none is set. */
export function getRenderProxy(): RenderProxy | null {
  return (
    buildTemplateProxy(process.env.SCRAPE_API_TEMPLATE) ??
    buildFirecrawlProxy(process.env.FIRECRAWL_API_KEY)
  )
}

export function proxyConfigured(): boolean {
  return getRenderProxy() !== null
}

/**
 * Classify a thrown fetch error.
 *
 * A domain that does not resolve is not bot protection, but both arrive here
 * as a bare "fetch failed" with the real cause hidden on `err.cause`. Reporting
 * a typo as a firewall sends someone to their hosting panel to fix a spelling
 * mistake, so the two are told apart before any message is written.
 */
export function classifyNetworkError(err: unknown): 'dns' | 'timeout' | 'refused' | 'unknown' {
  if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) return 'timeout'
  const cause = err instanceof Error ? (err as Error & { cause?: unknown }).cause : undefined
  const code =
    cause && typeof cause === 'object' && 'code' in cause ? String((cause as { code: unknown }).code) : ''
  const text = `${code} ${cause instanceof Error ? cause.message : ''}`.toUpperCase()
  if (/ENOTFOUND|EAI_AGAIN|ERR_NAME_NOT_RESOLVED|GETADDRINFO/.test(text)) return 'dns'
  if (/ECONNREFUSED|ECONNRESET|EPIPE|SOCKET/.test(text)) return 'refused'
  return 'unknown'
}

/** Message for a network failure that never produced a response. */
export function networkErrorDetail(kind: ReturnType<typeof classifyNetworkError>, host: string): string {
  switch (kind) {
    case 'dns':
      return `“${host}” does not resolve — there is no DNS record for it. Check the spelling of the domain; nothing was fetched, so nothing about the site is known.`
    case 'timeout':
      return `${host} did not respond in time. The site may be slow, or it may be silently dropping automated requests.`
    default:
      return (
        'The server closed the connection without replying. This is usually host-level bot protection or a ' +
        'firewall dropping automated requests; a page that loads in your browser can still be unreachable ' +
        'from a datacenter IP.'
      )
  }
}
