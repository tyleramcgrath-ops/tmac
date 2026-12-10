'use client'

// Carrying the website a visitor typed from wherever they typed it through to
// their project's Command Center.
//
// "Enter a website" is the first thing anyone does in RankForge, but the
// backend needs an account, so the domain has to survive a signup or login
// round trip. It travels as a `?domain=` query value and nothing else: it is
// never used as a redirect target, so there is no open-redirect surface here —
// only our own paths are ever navigated to, with this as a parameter on them.
//
// The value still arrives from the URL bar, so it is treated as untrusted and
// normalized before it reaches a form or an API call.

import { useEffect, useState } from 'react'

export const DOMAIN_PARAM = 'domain'

/**
 * Reduce a user- or URL-supplied value to a bare hostname, or null.
 *
 * Accepts what people actually type ("example.com", "https://example.com/a?b",
 * "EXAMPLE.com/"), and rejects anything that is not a plain public-looking
 * host: no scheme other than http(s), no credentials, no port, no spaces. This
 * is a sanity filter for the UI, not a security boundary — the scan path has
 * its own SSRF guard (app/api/seo-scan/url-guard.ts), which is what actually
 * decides whether a host may be fetched.
 */
export function normalizeEntryDomain(raw: string | null | undefined): string | null {
  const v = (raw ?? '').trim()
  if (!v || v.length > 253) return null
  let host: string
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(v) ? v : `https://${v}`)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    if (u.username || u.password || u.port) return null
    host = u.hostname.toLowerCase()
  } catch {
    return null
  }
  // A real public hostname: at least one dot, letters/digits/hyphens per label.
  if (!/^(?=.{1,253}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(host)) {
    return null
  }
  // A bare address passes the test above (digits and dots are legal label
  // characters) but no real domain ends in an all-digit label. Dropping these
  // keeps loopback and cloud metadata addresses (127.0.0.1, 169.254.169.254)
  // out of a value we hand to a form. The scan path's guard is still what
  // decides whether a host may be fetched; this just has no reason to carry one.
  if (/^\d+$/.test(host.slice(host.lastIndexOf('.') + 1))) return null
  return host
}

/** `path` with the domain attached, or `path` unchanged when it is unusable. */
export function withEntryDomain(path: string, raw: string | null | undefined): string {
  const host = normalizeEntryDomain(raw)
  return host ? `${path}?${DOMAIN_PARAM}=${encodeURIComponent(host)}` : path
}

/**
 * The `?domain=` on the current URL, once mounted.
 *
 * Read from `window.location` rather than `useSearchParams` on purpose: these
 * pages prerender as static, and `useSearchParams` would force a Suspense
 * boundary on each of them for a value that is only needed after the visitor
 * interacts. Returns null during SSR and on the first client render.
 */
export function useEntryDomain(): string | null {
  const [domain, setDomain] = useState<string | null>(null)
  useEffect(() => {
    try {
      setDomain(normalizeEntryDomain(new URLSearchParams(window.location.search).get(DOMAIN_PARAM)))
    } catch {
      setDomain(null)
    }
  }, [])
  return domain
}
