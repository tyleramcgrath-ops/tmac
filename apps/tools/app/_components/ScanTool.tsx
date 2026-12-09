'use client'

// The one form every tool shares. Each tool passes a `render` function that
// turns a finished scan into that tool's own view, so all five stay consistent
// about the page they are describing and there is exactly one place where
// loading, failure and empty states are handled.

import { useState, type ReactNode } from 'react'

export interface ScanResult {
  url: string
  finalUrl: string
  fetchedAt: string
  status: number
  via: string
  overall: number
  categories: { key: string; label: string; score: number }[]
  page: {
    title: string
    titleLength: number
    metaDescription: string
    metaDescriptionLength: number
    canonical: string
    lang: string
    h1: string[]
    h2: string[]
    wordCount: number
    images: number
    imagesMissingAlt: number
    internalLinks: number
    externalLinks: number
    schemaTypes: string[]
    localBusinessMissingFields: string[] | null
    https: boolean
    indexable: boolean
    hasViewport: boolean
    hasFaq: boolean
    hasOpenGraph: boolean
    mixedContent: boolean
  }
  fixes: { severity: 'critical' | 'warning' | 'info'; category: string; title: string }[]
  keyword: {
    usage: {
      keyword: string
      inTitle: boolean
      inH1: boolean
      inH2s: boolean
      inMetaDescription: boolean
      inFirst100Words: boolean
      inUrl: boolean
      density: number
    }
    intentScore: number
  } | null
}

export function scoreColor(n: number): string {
  if (n >= 80) return 'var(--green)'
  if (n >= 55) return 'var(--amber)'
  return 'var(--red)'
}

export function ScanTool({
  keywordField = false,
  cta = 'Run the check',
  render,
}: {
  /** Show a second input for a target keyword (the keyword tool needs one). */
  keywordField?: boolean
  cta?: string
  render: (r: ScanResult) => ReactNode
}) {
  const [url, setUrl] = useState('')
  const [keyword, setKeyword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<ScanResult | null>(null)

  async function run(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim() || busy) return
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, keyword: keywordField ? keyword : '' }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        // The API's own message is specific (blocked host, HTTP status, no
        // response). Show it rather than a generic failure.
        setError(body?.error ?? `The scan failed (HTTP ${res.status}).`)
        return
      }
      setResult(body as ScanResult)
    } catch {
      setError('Could not reach the scanner. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <form className="form" onSubmit={run}>
        <input
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="yoursite.com/page"
          aria-label="Page URL"
          disabled={busy}
        />
        {keywordField && (
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="target keyword"
            aria-label="Target keyword"
            disabled={busy}
          />
        )}
        <button className="go" type="submit" disabled={busy || !url.trim()}>
          {busy ? 'Checking…' : cta}
        </button>
      </form>
      <p className="small">
        No sign-up, no limits, nothing stored. The page is fetched live each time you run it.
      </p>

      {error && <p className="err">{error}</p>}

      {result && (
        <>
          {render(result)}
          <p className="small" style={{ marginTop: 18 }}>
            Scanned {new Date(result.fetchedAt).toLocaleString()} · HTTP {result.status}
            {result.finalUrl !== result.url && <> · redirected to {result.finalUrl}</>}
            {result.via === 'googlebot' && (
              <> · this site refused a normal browser request, so it was read as Googlebot</>
            )}
          </p>
        </>
      )}
    </>
  )
}
