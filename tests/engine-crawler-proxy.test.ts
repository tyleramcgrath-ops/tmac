// lib/engine/crawler.ts: the render-proxy fallback and transport-error wording.
//
// This crawler feeds the site-audit pipeline, and it had no proxy fallback at
// all — so every page of a firewall-blocked site came back unreadable even
// when a proxy was configured for the single-page scan. It also relayed
// `fetch`'s bare "fetch failed", which says nothing and, for a domain that
// simply does not exist, read as bot protection.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crawlPage } from '../lib/engine/crawler'

const TARGET = 'https://blocked.test/'
const FIRECRAWL = 'https://api.firecrawl.dev/v2/scrape'

const REAL_PAGE = `<!doctype html><html><head><title>Real</title></head><body>${'<p>Real content here.</p>'.repeat(20)}</body></html>`
const NOT_FOUND = `<!doctype html><html><head><title>404</title></head><body>${'<p>Gone.</p>'.repeat(30)}</body></html>`
// SiteGround Anti-Bot AI serves this stub with HTTP 202 — a SUCCESS code.
const SG_STUB =
  '<!doctype html><html><head><meta http-equiv="refresh" content="0;url=/.well-known/sgcaptcha/?r=%2F"></head><body></body></html>'

function html(body: string, status = 200) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/html' } })
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}
function transportError(code: string) {
  const err = new TypeError('fetch failed')
  ;(err as Error & { cause?: unknown }).cause = Object.assign(new Error(code), { code })
  return err
}

beforeEach(() => {
  delete process.env.SCRAPE_API_TEMPLATE
  delete process.env.FIRECRAWL_API_KEY
})
afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.SCRAPE_API_TEMPLATE
  delete process.env.FIRECRAWL_API_KEY
})

describe('crawlPage render-proxy fallback', () => {
  it('recovers a page behind a host firewall and marks it as proxied', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    vi.stubGlobal('fetch', (input: string | URL) =>
      String(input) === FIRECRAWL
        ? Promise.resolve(json({ data: { rawHtml: REAL_PAGE, metadata: { statusCode: 200 } } }))
        : Promise.resolve(html(SG_STUB, 202))
    )

    const out = await crawlPage(TARGET)
    expect(out.viaProxy).toBe(true)
    expect(out.status).toBe(200)
    expect(out.html).toContain('Real content here.')
    expect(out.error).toBeNull()
  })

  it('rejects a 404 the proxy relays inside its own success', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    vi.stubGlobal('fetch', (input: string | URL) =>
      String(input) === FIRECRAWL
        ? Promise.resolve(json({ data: { rawHtml: NOT_FOUND, metadata: { statusCode: 404 } } }))
        : Promise.resolve(html(SG_STUB, 202))
    )

    const out = await crawlPage(TARGET)
    expect(out.viaProxy).toBeUndefined()
    expect(out.html).not.toContain('Gone.')
  })

  it('does not touch the proxy when the direct fetch already read the page', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      calls.push(String(input))
      return Promise.resolve(html(REAL_PAGE))
    })

    const out = await crawlPage(TARGET)
    expect(calls).not.toContain(FIRECRAWL)
    expect(out.viaProxy).toBeUndefined()
    expect(out.html).toContain('Real content here.')
  })

  it('does not proxy a domain that does not resolve', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      calls.push(String(input))
      return Promise.reject(transportError('ENOTFOUND'))
    })

    const out = await crawlPage('https://nope.test/')
    expect(calls).not.toContain(FIRECRAWL)
    expect(out.netError).toBe('dns')
    expect(out.error).toMatch(/does not resolve/i)
    expect(out.error).not.toMatch(/bot protection|firewall/i)
  })

  it('does not launder a private address through the proxy', async () => {
    process.env.FIRECRAWL_API_KEY = 'fc-key'
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      calls.push(String(input))
      return Promise.resolve(html(REAL_PAGE))
    })

    const out = await crawlPage('http://127.0.0.1/admin')
    expect(calls).not.toContain(FIRECRAWL)
    expect(out.html).toBeNull()
    expect(out.status).toBe(0)
  })

  it('is a no-op without a configured proxy, and still explains the block', async () => {
    const calls: string[] = []
    vi.stubGlobal('fetch', (input: string | URL) => {
      calls.push(String(input))
      return Promise.resolve(html(SG_STUB, 202))
    })

    const out = await crawlPage(TARGET)
    expect(calls).toHaveLength(1)
    expect(out.viaProxy).toBeUndefined()
    expect(out.status).toBe(202)
  })
})

describe('crawlPage transport errors', () => {
  it('names a dropped connection as bot protection, which is what that is', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(transportError('ECONNRESET')))
    const out = await crawlPage(TARGET)
    expect(out.netError).toBe('refused')
    expect(out.error).toMatch(/bot protection|firewall/i)
  })

  it('still reports a timeout as a timeout', async () => {
    vi.stubGlobal('fetch', () => {
      const err = new Error('aborted')
      err.name = 'TimeoutError'
      return Promise.reject(err)
    })
    const out = await crawlPage(TARGET)
    expect(out.netError).toBe('timeout')
    expect(out.error).toMatch(/did not respond in time/i)
  })

  it('never relays the useless bare "fetch failed" string', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(transportError('EAI_AGAIN')))
    const out = await crawlPage(TARGET)
    expect(out.error).not.toMatch(/Fetch failed/i)
  })
})
