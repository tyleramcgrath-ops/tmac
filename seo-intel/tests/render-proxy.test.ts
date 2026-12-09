import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildFirecrawlProxy, buildRenderProxy, proxyCouldHelp } from '@/lib/render-proxy'
import { crawlPage } from '@/lib/crawler'
import { extractPage } from '@/lib/extract'
import type { CrawlResult } from '@/lib/types'

// The same 168-byte SiteGround Anti-Bot AI stub the validity gate was built
// against: HTTP 202 (a *success* status) with a meta-refresh to the CAPTCHA.
const SG_CAPTCHA_STUB =
  '<html><head><link rel="icon" href="data:;"><meta http-equiv="refresh" ' +
  'content="0;/.well-known/sgcaptcha/?r=%2F&y=ipr:0.0.0.0:0"></meta></head></html>'

const REAL_PAGE =
  '<!doctype html><html lang="en"><head><title>McGrath Marketing Group</title>' +
  '<meta name="description" content="Marketing services."></head><body><h1>Marketing that works</h1>' +
  `<p>${'Real readable body copy that the origin serves to an allowed egress. '.repeat(12)}</p>` +
  '</body></html>'

const TARGET = 'https://mcgrathmarketinggroup.com/'
// A realistic template: the API key rides in the query string, which is
// precisely why it must never reach an error message or a log line.
const TEMPLATE = 'https://proxy.example.com/v1?api_key=sk-super-secret-value&url={url}'

describe('buildRenderProxy', () => {
  it('labels itself by host without exposing the key, and encodes the target', () => {
    const p = buildRenderProxy(TEMPLATE)!
    expect(p.label).toBe('proxy.example.com')
    expect(p.label).not.toContain('sk-super-secret-value')
    expect(p.request(TARGET).url).toBe(
      'https://proxy.example.com/v1?api_key=sk-super-secret-value&url=https%3A%2F%2Fmcgrathmarketinggroup.com%2F'
    )
  })

  it('is disabled rather than guessed at when the template is unusable', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(buildRenderProxy(undefined)).toBeNull()
    expect(buildRenderProxy('   ')).toBeNull()
    // No {url} placeholder: appending one would be a guess at the proxy's API.
    expect(buildRenderProxy('https://proxy.example.com/v1?api_key=k')).toBeNull()
    expect(buildRenderProxy('not a url {url}')).toBeNull()
  })

  it('does not let a $& in the target corrupt the URL', () => {
    // String.replace would read `$&` as a backreference; split/join does not.
    const p = buildRenderProxy('https://p.example/?url={url}')!
    expect(p.request('https://x.example/?a=$&b').url).toContain(encodeURIComponent('https://x.example/?a=$&b'))
  })
})

describe('proxyCouldHelp', () => {
  it('retries blocks that are a property of our egress', () => {
    expect(proxyCouldHelp('waf_challenge', 202)).toBe(true)
    expect(proxyCouldHelp('transport_error', 0)).toBe(true)
    expect(proxyCouldHelp('empty_response', 0)).toBe(true)
    expect(proxyCouldHelp('http_error', 403)).toBe(true)
    expect(proxyCouldHelp('http_error', 429)).toBe(true)
  })

  it('does not spend proxy credits on an answer that cannot change', () => {
    // A 404 is a 404 from every IP, and non-HTML stays non-HTML.
    expect(proxyCouldHelp('http_error', 404)).toBe(false)
    expect(proxyCouldHelp('http_error', 500)).toBe(false)
    expect(proxyCouldHelp('not_html', 200)).toBe(false)
    expect(proxyCouldHelp('no_content', 200)).toBe(false)
    expect(proxyCouldHelp(undefined, 200)).toBe(false)
  })
})

describe('crawlPage falls back to the render proxy', () => {
  const realFetch = globalThis.fetch

  beforeEach(() => {
    process.env.SCRAPE_API_TEMPLATE = TEMPLATE
  })
  afterEach(() => {
    delete process.env.SCRAPE_API_TEMPLATE
    globalThis.fetch = realFetch
    vi.restoreAllMocks()
  })

  /** Serves `direct` for the origin and `proxied` for anything on the proxy host. */
  function mockFetch(direct: () => Response | Promise<Response>, proxied: () => Response | Promise<Response>) {
    const calls: string[] = []
    globalThis.fetch = vi.fn(async (input: any) => {
      const url = String(input)
      calls.push(url)
      return url.startsWith('https://proxy.example.com/') ? proxied() : direct()
    }) as any
    return calls
  }

  const htmlRes = (body: string, status: number) =>
    new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8' } })

  it('reads the page the firewall refused us, and marks how', async () => {
    const calls = mockFetch(
      () => htmlRes(SG_CAPTCHA_STUB, 202),
      () => htmlRes(REAL_PAGE, 200)
    )

    const r = await crawlPage(TARGET)

    expect(r.error).toBeNull()
    expect(r.html).toContain('Marketing that works')
    expect(r.viaProxy).toBe(true)
    // Neither the origin's status nor its redirect chain was observed through
    // the proxy, so neither is asserted. Reporting the proxy's own 200 as the
    // origin's is the fabrication this flag exists to prevent.
    expect(r.status).toBe(0)
    expect(r.redirectChain).toEqual([])
    expect(calls).toHaveLength(2)
  })

  it('never retries a block the proxy cannot change', async () => {
    const calls = mockFetch(
      () => htmlRes('<html><head><title>Not found</title></head><body><p>gone</p></body></html>', 404),
      () => htmlRes(REAL_PAGE, 200)
    )

    const r = await crawlPage(TARGET)

    expect(r.error).toMatch(/404/)
    expect(r.viaProxy).toBeUndefined()
    expect(calls).toHaveLength(1) // the proxy was never called
  })

  it('reports the original blocker, not the proxy, when the proxy also fails', async () => {
    mockFetch(
      () => htmlRes(SG_CAPTCHA_STUB, 202),
      () => htmlRes(SG_CAPTCHA_STUB, 202)
    )

    const r = await crawlPage(TARGET)

    expect(r.html).toBeNull()
    expect(r.viaProxy).toBeUndefined()
    // The remedy the owner must act on is SiteGround's, so that stays primary.
    expect(r.error).toMatch(/SiteGround/)
    expect(r.error).toMatch(/same bot challenge/)
  })

  it('keeps the proxy API key out of every error message', async () => {
    for (const proxied of [
      () => htmlRes(SG_CAPTCHA_STUB, 202),
      () => new Response('nope', { status: 502 }),
      () => {
        throw new Error('connect ECONNREFUSED')
      },
    ]) {
      mockFetch(() => htmlRes(SG_CAPTCHA_STUB, 202), proxied as any)
      const r = await crawlPage(TARGET)
      expect(r.error).not.toContain('sk-super-secret-value')
      expect(r.error).not.toContain('api_key')
    }
  })

  it('does not hand a private target to a third-party fetcher', async () => {
    const calls = mockFetch(
      () => htmlRes(SG_CAPTCHA_STUB, 202),
      () => htmlRes(REAL_PAGE, 200)
    )
    const r = await crawlPage('http://169.254.169.254/latest/meta-data/')
    expect(r.error).toBeTruthy()
    expect(calls.some((c) => c.startsWith('https://proxy.example.com/'))).toBe(false)
  })

  it('is direct-only when no proxy is configured', async () => {
    delete process.env.SCRAPE_API_TEMPLATE
    const calls = mockFetch(
      () => htmlRes(SG_CAPTCHA_STUB, 202),
      () => htmlRes(REAL_PAGE, 200)
    )
    const r = await crawlPage(TARGET)
    expect(r.error).toMatch(/SiteGround/)
    expect(calls).toHaveLength(1)
  })
})

describe('a proxied page is not graded on data we never saw', () => {
  const proxied: CrawlResult = {
    url: TARGET,
    finalUrl: TARGET,
    status: 0,
    redirectChain: [],
    html: REAL_PAGE,
    contentType: 'text/html',
    fetchMs: 10,
    error: null,
    viaProxy: true,
  }

  it('stays indexable on robots directives despite an unobserved status', () => {
    const page = extractPage(proxied)
    expect(page.viaProxy).toBe(true)
    // status is 0, so a `status === 200` test would wrongly call this noindex.
    expect(page.indexable).toBe(true)
  })

  it('becomes non-indexable when the page itself says so', () => {
    const noindex = REAL_PAGE.replace('<title>', '<meta name="robots" content="noindex"><title>')
    expect(extractPage({ ...proxied, html: noindex }).indexable).toBe(false)
  })
})

describe('the Firecrawl adapter', () => {
  const FC_KEY = 'fc-secret-key-value'

  it('posts with bearer auth and asks for the raw document', () => {
    const p = buildFirecrawlProxy(FC_KEY)!
    const { url, init } = p.request(TARGET)
    expect(url).toBe('https://api.firecrawl.dev/v2/scrape')
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${FC_KEY}`)
    const body = JSON.parse(String(init.body))
    expect(body.url).toBe(TARGET)
    // markdown would lose the head tags, canonical and schema the extractor reads
    expect(body.formats).toEqual(['rawHtml'])
    // a blocked page must not be answered out of a stale index
    expect(body.maxAge).toBe(0)
  })

  it('does not name the key in its label', () => {
    expect(buildFirecrawlProxy(FC_KEY)!.label).toBe('Firecrawl')
  })

  it('is absent without a key', () => {
    expect(buildFirecrawlProxy(undefined)).toBeNull()
    expect(buildFirecrawlProxy('  ')).toBeNull()
  })

  it('reads the page and the origin status it discloses', async () => {
    const p = buildFirecrawlProxy(FC_KEY)!
    const res = new Response(
      JSON.stringify({ success: true, data: { rawHtml: REAL_PAGE, metadata: { statusCode: 200 } } })
    )
    const page = await p.readPage(res, 1_000_000)
    expect(page!.html).toContain('Marketing that works')
    expect(page!.originStatus).toBe(200)
  })

  it('tolerates a flat response shape', async () => {
    const p = buildFirecrawlProxy(FC_KEY)!
    const page = await p.readPage(new Response(JSON.stringify({ rawHtml: REAL_PAGE })), 1_000_000)
    expect(page!.html).toContain('Marketing that works')
    expect(page!.originStatus).toBeUndefined()
  })

  it('returns no page for a reply that carries none', async () => {
    const p = buildFirecrawlProxy(FC_KEY)!
    expect(await p.readPage(new Response('not json'), 1000)).toBeNull()
    expect(await p.readPage(new Response(JSON.stringify({ success: false })), 1000)).toBeNull()
  })
})

describe('an origin error relayed inside a proxy 200 is still rejected', () => {
  const realFetch = globalThis.fetch
  afterEach(() => {
    delete process.env.FIRECRAWL_API_KEY
    globalThis.fetch = realFetch
    vi.restoreAllMocks()
  })

  it('does not score a 404 body that Firecrawl hands back successfully', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-secret-key-value'
    globalThis.fetch = vi.fn(async (input: any) =>
      String(input).startsWith('https://api.firecrawl.dev/')
        ? // Firecrawl succeeded; the ORIGIN did not.
          new Response(
            JSON.stringify({
              data: {
                rawHtml: `<!doctype html><html><head><title>Not found</title></head><body><p>${'x'.repeat(400)}</p></body></html>`,
                metadata: { statusCode: 404 },
              },
            })
          )
        : new Response(SG_CAPTCHA_STUB, { status: 202, headers: { 'content-type': 'text/html' } })
    ) as any

    const r = await crawlPage(TARGET)
    expect(r.html).toBeNull()
    expect(r.viaProxy).toBeUndefined()
    expect(r.error).toMatch(/404|unusable/)
  })

  it('is used as the fallback when no GET template is configured', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-secret-key-value'
    globalThis.fetch = vi.fn(async (input: any) =>
      String(input).startsWith('https://api.firecrawl.dev/')
        ? new Response(JSON.stringify({ data: { rawHtml: REAL_PAGE, metadata: { statusCode: 200 } } }))
        : new Response(SG_CAPTCHA_STUB, { status: 202, headers: { 'content-type': 'text/html' } })
    ) as any

    const r = await crawlPage(TARGET)
    expect(r.error).toBeNull()
    expect(r.viaProxy).toBe(true)
    expect(r.status).toBe(200) // disclosed by the proxy, not assumed
    expect(r.html).toContain('Marketing that works')
  })
})
