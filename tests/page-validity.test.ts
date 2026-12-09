import { describe, expect, it } from 'vitest'
import { assessPageValidity } from '../app/api/seo-scan/page-validity'

const REAL_PAGE = `<!doctype html><html lang="en"><head><title>Acme Plumbing — Emergency Plumber</title>
<meta name="description" content="24/7 emergency plumbing."></head>
<body><h1>Emergency Plumbing</h1><p>${'We fix burst pipes, water heaters, and drains. '.repeat(30)}</p></body></html>`

describe('assessPageValidity — error pages excluded', () => {
  it('rejects a 403 with an HTML body (firewall message, not the site)', () => {
    const v = assessPageValidity('<html><body><p>Forbidden: request blocked.</p></body></html>', 403)
    expect(v.ok).toBe(false)
    expect(v.reason).toBe('http_error')
  })

  it.each([404, 429, 500, 502, 503])('rejects HTTP %i even with a substantial body', (status) => {
    const v = assessPageValidity(REAL_PAGE, status)
    expect(v.ok).toBe(false)
    expect(v.reason).toBe('http_error')
  })

  it('rejects status 0 (network failure)', () => {
    expect(assessPageValidity('<html><body>x</body></html>', 0).ok).toBe(false)
  })
})

describe('assessPageValidity — WAF/challenge pages excluded', () => {
  it('rejects a Cloudflare JS challenge even when served with status 200', () => {
    const html = `<!doctype html><html><head><title>Just a moment...</title></head>
      <body><div id="challenge-platform">Checking your browser before accessing example.com</div></body></html>`
    const v = assessPageValidity(html, 200)
    expect(v.ok).toBe(false)
    expect(v.reason).toBe('waf_challenge')
  })

  it('rejects "Attention Required! | Cloudflare" block pages', () => {
    const html = `<html><head><title>Attention Required! | Cloudflare</title></head><body>${'x'.repeat(300)}</body></html>`
    expect(assessPageValidity(html, 403).reason).toBe('waf_challenge')
  })

  it('rejects Imperva/Incapsula and PerimeterX interstitials', () => {
    expect(assessPageValidity('<html><body>Request unsuccessful. Incapsula incident ID: 1</body></html>', 200).reason).toBe('waf_challenge')
    expect(assessPageValidity('<html><body><div id="px-captcha"></div>Please verify you are a human</body></html>', 200).reason).toBe('waf_challenge')
  })

  it('rejects egress-proxy denial bodies as proxy_denial, never as site findings', () => {
    const v = assessPageValidity('Host not in allowlist: example.org. Add this host to your network egress settings.', 403)
    expect(v.ok).toBe(false)
    expect(v.reason).toBe('proxy_denial')
  })
})

describe('assessPageValidity — empty and non-HTML responses', () => {
  it('rejects empty responses', () => {
    expect(assessPageValidity('', 200).reason).toBe('empty_response')
    expect(assessPageValidity('   \n ', 200).reason).toBe('empty_response')
  })

  it('rejects non-HTML payloads (JSON served at a page URL)', () => {
    expect(assessPageValidity('{"ok":true,"items":[1,2,3]}', 200).reason).toBe('not_html')
  })

  it('rejects trivially small documents with no analyzable content', () => {
    expect(assessPageValidity('<html><body>hi</body></html>', 200).reason).toBe('no_content')
  })
})

describe('assessPageValidity — valid pages preserved', () => {
  it('accepts a normal 200 HTML page', () => {
    expect(assessPageValidity(REAL_PAGE, 200)).toEqual({ ok: true })
  })

  it('accepts a page that merely mentions security topics in its content', () => {
    const html = `<!doctype html><html><head><title>What is a WAF? — Security Guide</title></head>
      <body><h1>Web Application Firewalls explained</h1>
      <p>${'A WAF filters traffic. CAPTCHA systems and DDoS mitigation are related controls. '.repeat(20)}</p></body></html>`
    expect(assessPageValidity(html, 200).ok).toBe(true)
  })
})

describe('assessPageValidity — SiteGround Anti-Bot AI (regression: tamarindomarketing.com)', () => {
  // Captured verbatim from https://tamarindomarketing.com/ on 2026-12-09.
  // SiteGround serves this with HTTP 202 — a SUCCESS code — and a ~170-byte body.
  // Before the fix: 202 skipped the block-status retry, and the stub fell through
  // to the MIN_MEANINGFUL_CHARS check, so the audit reported "document too small
  // to contain meaningful content" for what is actually a hosting firewall.
  const SG_STUB =
    '<html><head><link rel="icon" href="data:;">' +
    '<meta http-equiv="refresh" content="0;/.well-known/sgcaptcha/?r=%2F&y=ipr:34.122.148.211:1796837857.950"></meta>' +
    '</head></html>'

  it('classifies the 202 CAPTCHA stub as a WAF challenge, not as thin content', () => {
    const v = assessPageValidity(SG_STUB, 202)
    expect(v.ok).toBe(false)
    expect(v.reason).toBe('waf_challenge')
    expect(v.reason).not.toBe('no_content')
  })

  it('names SiteGround and the operator-side remedy so the cause is actionable', () => {
    const detail = assessPageValidity(SG_STUB, 202).detail ?? ''
    expect(detail).toMatch(/SiteGround/i)
    expect(detail).toMatch(/Anti-Bot AI/i)
    expect(detail).toMatch(/SCRAPE_API_TEMPLATE/)
  })

  it('catches the challenge whatever status it arrives with', () => {
    for (const status of [200, 202, 403, 503]) {
      expect(assessPageValidity(SG_STUB, status).reason).toBe('waf_challenge')
    }
  })
})

describe('assessPageValidity — empty responses explain themselves', () => {
  it('status 0 names the likely cause instead of a bare status', () => {
    const v = assessPageValidity('', 0)
    expect(v.ok).toBe(false)
    expect(v.reason).toBe('empty_response')
    expect(v.detail).toMatch(/closed the connection/i)
    expect(v.detail).toMatch(/bot protection|firewall/i)
  })

  it('an empty body with a real status reports that status', () => {
    expect(assessPageValidity('', 204).detail).toMatch(/HTTP 204/)
  })
})
