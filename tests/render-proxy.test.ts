// The render-proxy fallback and transport-error reporting.
//
// Two bugs these guards exist to stop coming back:
//
//  1. FABRICATION. The old code returned `status: 200` for anything the proxy
//     handed back. A proxy resolves redirects and error pages itself, so its
//     own 200 says only that the PROXY answered — a 404 relayed inside a
//     successful proxy reply was being scored as the site's homepage.
//  2. MISREPORTING. A domain with no DNS record and a host that drops the
//     connection both surface as a bare "fetch failed". The error message
//     blamed "host-level bot protection" for both, so a typo'd domain sent
//     the user into their hosting firewall settings to fix a spelling mistake.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchHtml } from '../app/api/seo-scan/analyze'
import { __setTrustedHostsForTests } from '../app/api/seo-scan/url-guard'
import {
  buildTemplateProxy,
  buildFirecrawlProxy,
  getRenderProxy,
  proxyConfigured,
  classifyNetworkError,
  networkErrorDetail,
} from '../app/api/seo-scan/render-proxy'

const TARGET = 'https://blocked.test/'
const PROXY_ORIGIN = 'https://proxy.test'
const TEMPLATE = `${PROXY_ORIGIN}/get?key=k&url={{url}}`
const FIRECRAWL = 'https://api.firecrawl.dev/v2/scrape'

const REAL_PAGE = `<!doctype html><html><head><title>Real</title></head><body>${'<p>Real content here.</p>'.repeat(20)}</body></html>`
const NOT_FOUND = `<!doctype html><html><head><title>404 Not Found</title></head><body>${'<p>That page does not exist.</p>'.repeat(20)}</body></html>`
// SiteGround Anti-Bot AI: a ~170-byte stub served with HTTP 202, a SUCCESS code.
const SG_STUB =
  '<!doctype html><html><head><meta http-equiv="refresh" content="0;url=/.well-known/sgcaptcha/?r=%2F"></head><body></body></html>'

function html(body: string, status = 200) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/html' } })
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}
/** A fetch rejection shaped the way undici reports a transport failure. */
function transportError(code: string) {
  const err = new TypeError('fetch failed')
  ;(err as Error & { cause?: unknown }).cause = Object.assign(new Error(code), { code })
  return err
}

beforeEach(() => {
  __setTrustedHostsForTests(['blocked.test', 'nope.test', 'proxy.test', 'api.firecrawl.dev'])
})
afterEach(() => {
  vi.unstubAllGlobals()
  __setTrustedHostsForTests(null)
  delete process.env.SCRAPE_API_TEMPLATE
  delete process.env.FIRECRAWL_API_KEY
})

describe('buildTemplateProxy', () => {
  it('rejects a template with no {{url}} placeholder rather than fetching a fixed URL', () => {
    expect(buildTemplateProxy('https://proxy.test/get?key=k')).toBeNull()
  })

  it('rejects an empty or whitespace-only template', () => {
    expect(buildTemplateProxy('')).toBeNull()
    expect(buildTemplateProxy('   ')).toBeNull()
    expect(buildTemplateProxy(undefined)).toBeNull()
  })

  it('rejects a template that is not a URL', () => {
    expect(buildTemplateProxy('not a url {{url}}')).toBeNull()
  })

  it('labels itself with the proxy host only — never the key', () => {
    const p = buildTemplateProxy('https://proxy.test/get?key=SECRET123&url={{url}}')!
    expect(p.label).toBe('proxy.test')
    expect(p.label).not.toContain('SECRET123')
  })

  it('url-encodes the target so its query string cannot leak into the proxy URL', () => {
    const p = buildTemplateProxy(TEMPLATE)!
    const { url } = p.request('https://site.test/a?b=c&d=e')
    expect(url).toBe(`${PROXY_ORIGIN}/get?key=k&url=${encodeURIComponent('https://site.test/a?b=c&d=e')}`)
    // One `url=` parameter, not two.
    expect(url.match(/[?&]url=/g)).toHaveLength(1)
  })

  it('does not treat `$&` in a target as a regex backreference', () => {
    // String.replace would expand `$&` to the matched text and corrupt the URL.
    const p = buildTemplateProxy(TEMPLATE)!
    const { url } = p.request('https://site.test/?q=$&x')
    expect(url).toContain(encodeURIComponent('https://site.test/?q=$&x'))
    expect(url).not.toContain('{{url}}')
  })
})

describe('buildFirecrawlProxy', () => {
  it('is null without a key, so no unauthenticated call is ever made', () => {
    expect(buildFirecrawlProxy(undefined)).toBeNull()
    expect(buildFirecrawlProxy('  ')).toBeNull()
  })

  it('POSTs to the scrape endpoint with a Bearer key and asks for raw HTML', () => {
    const p = buildFirecrawlProxy('fc-key')!
    const { url, init } = p.request(TARGET)
    expect(url).toBe(FIRECRAWL)
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer fc-key')
    const body = JSON.parse(init.body as string)
    expect(body.url).toBe(TARGET)
    expect(body.formats).toContain('rawHtml')
    // maxAge 0 forces a live fetch: a blocked page must never be answered out
    // of a stale index, or the audit describes a page that no longer exists.
    expect(body.maxAge).toBe(0)
  })

  it('reports the ORIGIN status the proxy discloses, not the proxy transport status', async () => {
    const p = buildFirecrawlProxy('fc-key')!
    const page = await p.readPage(
      json({ success: true, data: { rawHtml: NOT_FOUND, metadata: { statusCode: 404 } } }),
      3_000_000
    )
    expect(page?.originStatus).toBe(404)
  })

  it('leaves originStatus undefined when the proxy does not disclose one', async () => {
    const p = buildFirecrawlProxy('fc-key')!
    const page = await p.readPage(json({ data: { rawHtml: REAL_PAGE } }), 3_000_000)
    expect(page?.html).toContain('Real content here.')
    expect(page?.originStatus).toBeUndefined()
  })

  it('returns null for a malformed or HTML-free payload instead of inventing a page', async () => {
    const p = buildFirecrawlProxy('fc-key')!
    expect(await p.readPage(new Response('not json'), 3_000_000)).toBeNull()
    expect(await p.readPage(json({ success: false, error: 'nope' }), 3_000_000)).toBeNull()
    expect(await p.readPage(json({ data: { rawHtml: null } }), 3_000_000)).toBeNull()
  })
})

describe('getRenderProxy', () => {
  it('is null when neither variable is set', () => {
    expect(getRenderProxy()).toBeNull()
    expect(proxyConfigured()).toBe(false)
  })

  it('prefers an explicit template over the Firecrawl key', () => {
    process.env.SCRAPE_API_TEMPLATE = TEMPLATE
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    expect(getRenderProxy()!.label).toBe('proxy.test')
  })

  it('falls through to Firecrawl when the template is set but unusable', () => {
    process.env.SCRAPE_API_TEMPLATE = 'https://proxy.test/no-placeholder'
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    expect(getRenderProxy()!.label).toBe('Firecrawl')
    expect(proxyConfigured()).toBe(true)
  })
})

describe('fetchHtml via the Firecrawl proxy', () => {
  it('recovers a page the host blocked with SiteGround’s HTTP 202 CAPTCHA stub', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      const u = String(input)
      calls.push(u)
      if (u === FIRECRAWL) {
        return Promise.resolve(json({ data: { rawHtml: REAL_PAGE, metadata: { statusCode: 200 } } }))
      }
      return Promise.resolve(html(SG_STUB, 202))
    })

    const out = await fetchHtml(TARGET)
    expect(calls).toContain(FIRECRAWL)
    expect(out.via).toBe('proxy')
    expect(out.status).toBe(200)
    expect(out.html).toContain('Real content here.')
    // The real target is kept so link analysis is not skewed by the proxy URL.
    expect(out.finalUrl).toBe(TARGET)
  })

  it('REJECTS a 404 relayed inside a successful proxy reply instead of scoring it', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    vi.stubGlobal('fetch', (input: string | URL) =>
      String(input) === FIRECRAWL
        ? Promise.resolve(json({ data: { rawHtml: NOT_FOUND, metadata: { statusCode: 404 } } }))
        : Promise.resolve(html(SG_STUB, 202))
    )

    const out = await fetchHtml(TARGET)
    expect(out.via).not.toBe('proxy')
    // The fabricated 200 is the bug; the stub's real 202 is what happened.
    expect(out.status).not.toBe(200)
    expect(out.html).not.toContain('That page does not exist.')
  })

  it('does not consult the proxy when the direct fetch already worked', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      calls.push(String(input))
      return Promise.resolve(html(REAL_PAGE))
    })

    const out = await fetchHtml(TARGET)
    expect(calls).not.toContain(FIRECRAWL)
    expect(out.via).toBe('browser')
  })

  it('keeps the direct result when the proxy itself errors — never claims a success', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    vi.stubGlobal('fetch', (input: string | URL) =>
      String(input) === FIRECRAWL
        ? Promise.resolve(json({ error: 'payment required' }, 402))
        : Promise.resolve(html(SG_STUB, 202))
    )

    const out = await fetchHtml(TARGET)
    expect(out.via).not.toBe('proxy')
    expect(out.proxyConfigured).toBe(true)
  })
})

describe('fetchHtml when the SSRF guard itself cannot resolve the host', () => {
  // This is the path a typo'd domain actually takes in production, and the one
  // the first round of these tests missed: isSafeFetchTarget resolves the host
  // itself, so a domain with no DNS record is refused by the GUARD and never
  // reaches fetch. It returns dns_failed rather than throwing, so the thrown-
  // error classifier never runs. Before this was mapped, a misspelled domain
  // still came back as "host-level bot protection or a firewall".
  it('reports a non-resolving domain as DNS, not as bot protection', async () => {
    // No trusted-host stub: the real guard runs and its lookup fails.
    __setTrustedHostsForTests(null)
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      calls.push(String(input))
      return Promise.resolve(html(REAL_PAGE))
    })

    const out = await fetchHtml('https://this-domain-does-not-exist-9f3a2b1c.test/')
    expect(out.netError).toBe('dns')
    expect(out.via).toBe('failed')
    // Nothing was fetched, and no proxy call was spent on a domain that cannot exist.
    expect(calls).toHaveLength(0)
  })

  it('does not claim DNS for a private address, which is a different refusal', async () => {
    __setTrustedHostsForTests(null)
    vi.stubGlobal('fetch', () => Promise.resolve(html(REAL_PAGE)))
    const out = await fetchHtml('http://127.0.0.1/admin')
    expect(out.netError).toBeUndefined()
    expect(out.via).toBe('failed')
  })
})

describe('fetchHtml on a target the SSRF guard refuses', () => {
  it('never routes a refused target through the proxy', async () => {
    // Laundering a refused request through an external fetcher would defeat
    // the guard entirely, so the proxy must not be consulted at all.
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    __setTrustedHostsForTests(['blocked.test'])
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      calls.push(String(input))
      return Promise.resolve(html(REAL_PAGE))
    })

    const out = await fetchHtml('http://169.254.169.254/latest/meta-data/')
    expect(calls).toHaveLength(0)
    expect(out.via).toBe('failed')
    expect(out.status).toBe(0)
    expect(out.html).toBe('')
  })
})

describe('classifyNetworkError', () => {
  it('tells a non-resolving domain apart from a dropped connection', () => {
    expect(classifyNetworkError(transportError('ENOTFOUND'))).toBe('dns')
    expect(classifyNetworkError(transportError('EAI_AGAIN'))).toBe('dns')
    expect(classifyNetworkError(transportError('ECONNREFUSED'))).toBe('refused')
    expect(classifyNetworkError(transportError('ECONNRESET'))).toBe('refused')
  })

  it('recognises a timeout from the abort name', () => {
    const err = new Error('aborted')
    err.name = 'TimeoutError'
    expect(classifyNetworkError(err)).toBe('timeout')
  })

  it('falls back to unknown rather than guessing', () => {
    expect(classifyNetworkError(new Error('something else'))).toBe('unknown')
    expect(classifyNetworkError('a string')).toBe('unknown')
  })
})

describe('networkErrorDetail', () => {
  it('says a non-resolving domain does not resolve, and never blames bot protection', () => {
    const msg = networkErrorDetail('dns', 'envuetelematic.com')
    expect(msg).toMatch(/does not resolve/i)
    expect(msg).toContain('envuetelematic.com')
    expect(msg).not.toMatch(/bot protection|firewall/i)
  })

  it('does blame bot protection for a dropped connection, which is what that is', () => {
    expect(networkErrorDetail('refused', 'site.test')).toMatch(/bot protection|firewall/i)
  })
})

describe('fetchHtml on a domain that does not resolve', () => {
  it('reports the DNS cause instead of throwing the cause away', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(transportError('ENOTFOUND')))
    const out = await fetchHtml('https://nope.test/')
    expect(out.netError).toBe('dns')
    expect(out.via).toBe('failed')
    expect(out.status).toBe(0)
  })

  it('does not spend a billable proxy call on a domain that cannot exist', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      calls.push(String(input))
      return Promise.reject(transportError('ENOTFOUND'))
    })

    const out = await fetchHtml('https://nope.test/')
    expect(calls).not.toContain(FIRECRAWL)
    expect(out.netError).toBe('dns')
  })

  it('still tries the proxy when the connection was merely dropped', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      const u = String(input)
      calls.push(u)
      if (u === FIRECRAWL) {
        return Promise.resolve(json({ data: { rawHtml: REAL_PAGE, metadata: { statusCode: 200 } } }))
      }
      return Promise.reject(transportError('ECONNRESET'))
    })

    const out = await fetchHtml(TARGET)
    expect(calls).toContain(FIRECRAWL)
    expect(out.via).toBe('proxy')
    expect(out.html).toContain('Real content here.')
  })
})
