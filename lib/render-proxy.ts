// Render-proxy fallback for pages a direct fetch cannot read.
//
// Host-level bot protection (SiteGround Anti-Bot AI, Cloudflare, a WAF)
// routinely refuses datacenter IPs, so a site that loads in a browser can be
// unreachable from the server this app runs on. The operator-side fix is to
// allowlist us or turn the protection off; where that is not possible, a
// render proxy whose egress the site does accept is used to retry blocked
// pages.
//
// Two shapes are supported, tried in this order:
//
//   SCRAPE_API_TEMPLATE  a GET URL with a {url} placeholder. Fits the mainstream
//                        scraping proxies (ScrapingBee, ScraperAPI, ZenRows,
//                        Scrapfly) and any in-house renderer.
//   FIRECRAWL_API_KEY    Firecrawl's POST API, which the template shape cannot
//                        express. Preferred when both are set only if the
//                        template is absent — an explicit template is assumed
//                        deliberate.
//
// Both values are secrets: they are read through getApiKey (env first,
// AES-256-GCM at rest) and are never written to an error message, a log line
// or a crawl result.

import { getApiKey } from './config'
import { readCapped } from './read-capped'

const PLACEHOLDER = '{url}'

/** Proxies render JavaScript before replying, so they are far slower than a direct GET. */
export const PROXY_TIMEOUT_MS = 45_000

/** A page recovered through a proxy, plus the origin status if the proxy reports one. */
export interface ProxiedPage {
  html: string
  /**
   * The status the ORIGIN gave the proxy, when the proxy discloses it. Lets the
   * validity gate reject an origin error page that a proxy would otherwise hand
   * back with its own 200. Undefined when unknowable.
   */
  originStatus?: number
}

export interface RenderProxy {
  /** Shown in error messages. Never includes the key or query string. */
  label: string
  /** The request to issue for a target page. The URL/headers carry the key — never log them. */
  request(target: string): { url: string; init: RequestInit }
  /** Pull the page out of the proxy's reply, or null when it carries no page. */
  readPage(res: Response, maxBytes: number): Promise<ProxiedPage | null>
}

// A misconfigured template is a standing condition, not a per-page event, so it
// is reported once rather than on every crawled URL.
let warnedTemplate: string | null = null

function warnOnce(template: string, message: string): null {
  if (warnedTemplate !== template) {
    warnedTemplate = template
    // The template value itself is a secret and is deliberately not included.
    console.warn(`SCRAPE_API_TEMPLATE ${message} — the render-proxy fallback is disabled.`)
  }
  return null
}

/** Parse a generic GET template into a usable proxy, or null when unset/malformed. */
export function buildRenderProxy(template: string | null | undefined): RenderProxy | null {
  const t = template?.trim()
  if (!t) return null

  if (!t.includes(PLACEHOLDER)) {
    return warnOnce(t, `is set but contains no ${PLACEHOLDER} placeholder`)
  }

  let host: string
  try {
    // Substitute a harmless target purely to validate the shape and read the host.
    const probe = new URL(t.split(PLACEHOLDER).join(encodeURIComponent('https://example.com')))
    if (probe.protocol !== 'https:' && probe.protocol !== 'http:') {
      return warnOnce(t, 'is not an http(s) URL')
    }
    host = probe.host
  } catch {
    return warnOnce(t, 'is not a valid URL')
  }

  return {
    label: host,
    request: (target: string) => ({
      // split/join rather than replace: a lone `$&` in a target would be read
      // as a backreference by String.replace and corrupt the URL.
      url: t.split(PLACEHOLDER).join(encodeURIComponent(target)),
      init: {
        redirect: 'follow',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
    }),
    // A GET proxy returns the page body itself and says nothing about the
    // origin's status, so none is claimed.
    readPage: async (res, maxBytes) => {
      const html = await readCapped(res, maxBytes)
      return html ? { html } : null
    },
  }
}

const FIRECRAWL_ENDPOINT = 'https://api.firecrawl.dev/v2/scrape'

/** Firecrawl's POST API, which the GET template shape cannot express. */
export function buildFirecrawlProxy(apiKey: string | null | undefined): RenderProxy | null {
  const key = apiKey?.trim()
  if (!key) return null

  return {
    label: 'Firecrawl',
    request: (target: string) => ({
      url: FIRECRAWL_ENDPOINT,
      init: {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        // rawHtml, not markdown: the extractor needs the real document to read
        // head tags, canonicals and schema. maxAge 0 forces a live fetch, so a
        // blocked page is not answered from a stale index.
        body: JSON.stringify({ url: target, formats: ['rawHtml'], onlyMainContent: false, maxAge: 0 }),
      },
    }),
    readPage: async (res, maxBytes) => {
      const text = await readCapped(res, maxBytes)
      let json: unknown
      try {
        json = JSON.parse(text)
      } catch {
        return null
      }
      // The REST API wraps the page in `data`; some surfaces return it flat.
      const body = json as { data?: Record<string, unknown> } & Record<string, unknown>
      const page = (body.data ?? body) as { rawHtml?: unknown; metadata?: { statusCode?: unknown } }
      const html = typeof page.rawHtml === 'string' ? page.rawHtml : null
      if (!html) return null
      const status = page.metadata?.statusCode
      return { html, originStatus: typeof status === 'number' ? status : undefined }
    },
  }
}

/** Resolve the configured proxy, or null when none is set. */
export async function getRenderProxy(): Promise<RenderProxy | null> {
  const template = buildRenderProxy(await getApiKey('SCRAPE_API_TEMPLATE'))
  if (template) return template
  return buildFirecrawlProxy(await getApiKey('FIRECRAWL_API_KEY'))
}

/**
 * Whether routing through a proxy could plausibly change the outcome.
 *
 * Only blocks that are a property of *our egress* qualify. A 404 is a 404 from
 * every IP, and a page that is genuinely not HTML stays not HTML — retrying
 * those spends proxy credits to obtain the same answer, and risks scoring a
 * proxy's own error page as the site. 403/406/429/503 are included because
 * edge firewalls commonly refuse datacenter traffic with a real error status
 * rather than a challenge body.
 */
export function proxyCouldHelp(reason: string | undefined, status: number): boolean {
  switch (reason) {
    case 'waf_challenge':
    case 'proxy_denial':
    case 'empty_response':
    case 'transport_error':
      return true
    case 'http_error':
      return status === 403 || status === 406 || status === 429 || status === 503
    default:
      return false
  }
}
