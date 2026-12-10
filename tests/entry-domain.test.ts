// The website someone types on the marketing site rides through signup/login
// into their Command Center as `?domain=`. It arrives from the URL bar, so the
// point of these tests is the rejection half: what must NOT survive
// normalization and reach a form or an API call.
import { describe, expect, it } from 'vitest'
import { DOMAIN_PARAM, normalizeEntryDomain, withEntryDomain } from '../app/lib/entry-domain'

describe('normalizeEntryDomain', () => {
  it('accepts what people actually type', () => {
    expect(normalizeEntryDomain('example.com')).toBe('example.com')
    expect(normalizeEntryDomain('  example.com  ')).toBe('example.com')
    expect(normalizeEntryDomain('EXAMPLE.CoM')).toBe('example.com')
    expect(normalizeEntryDomain('example.com/')).toBe('example.com')
    expect(normalizeEntryDomain('https://example.com/a/b?c=d#e')).toBe('example.com')
    expect(normalizeEntryDomain('http://www.example.co.uk/path')).toBe('www.example.co.uk')
    expect(normalizeEntryDomain('sub-domain.example.com')).toBe('sub-domain.example.com')
  })

  it('rejects empty and oversized input', () => {
    expect(normalizeEntryDomain('')).toBeNull()
    expect(normalizeEntryDomain('   ')).toBeNull()
    expect(normalizeEntryDomain(null)).toBeNull()
    expect(normalizeEntryDomain(undefined)).toBeNull()
    expect(normalizeEntryDomain(`${'a'.repeat(250)}.com`)).toBeNull()
  })

  it('rejects every scheme but http and https', () => {
    expect(normalizeEntryDomain('javascript:alert(1)')).toBeNull()
    expect(normalizeEntryDomain('data:text/html,<script>')).toBeNull()
    expect(normalizeEntryDomain('file:///etc/passwd')).toBeNull()
    expect(normalizeEntryDomain('ftp://example.com')).toBeNull()
  })

  it('rejects credentials and ports, which is how a host gets impersonated', () => {
    expect(normalizeEntryDomain('https://user:pass@example.com')).toBeNull()
    expect(normalizeEntryDomain('https://user@example.com')).toBeNull()
    expect(normalizeEntryDomain('https://example.com:8080')).toBeNull()
    expect(normalizeEntryDomain('example.com:22')).toBeNull()
  })

  it('rejects anything that is not a plain public-looking hostname', () => {
    expect(normalizeEntryDomain('localhost')).toBeNull()
    expect(normalizeEntryDomain('nodot')).toBeNull()
    expect(normalizeEntryDomain('exa mple.com')).toBeNull()
    expect(normalizeEntryDomain('-example.com')).toBeNull()
    expect(normalizeEntryDomain('example-.com')).toBeNull()
    expect(normalizeEntryDomain('exa_mple.com')).toBeNull()
    // Bare IPs are not accepted here; the scan path's own guard is what decides
    // whether an address may be fetched, but there is no reason to carry one.
    expect(normalizeEntryDomain('127.0.0.1')).toBeNull()
    expect(normalizeEntryDomain('http://169.254.169.254/latest/meta-data')).toBeNull()
    expect(normalizeEntryDomain('[::1]')).toBeNull()
  })
})

describe('withEntryDomain', () => {
  it('attaches a usable domain', () => {
    expect(withEntryDomain('/projects', 'https://example.com/x')).toBe(`/projects?${DOMAIN_PARAM}=example.com`)
    expect(withEntryDomain('/signup', 'Example.com')).toBe(`/signup?${DOMAIN_PARAM}=example.com`)
  })

  it('leaves the path alone when the domain is unusable', () => {
    expect(withEntryDomain('/projects', '')).toBe('/projects')
    expect(withEntryDomain('/projects', 'javascript:alert(1)')).toBe('/projects')
    expect(withEntryDomain('/projects', null)).toBe('/projects')
  })

  it('never lets the value break out of the query parameter', () => {
    // Anything that could add a parameter or a fragment is rejected outright,
    // so there is nothing left to escape — but assert it, because the day
    // normalization loosens is the day this matters.
    for (const hostile of ['example.com&next=//evil.com', 'example.com#@evil.com', 'example.com?x=1', 'example.com/../../evil']) {
      const out = withEntryDomain('/projects', hostile)
      expect(out === '/projects' || out === `/projects?${DOMAIN_PARAM}=example.com`).toBe(true)
    }
  })
})
