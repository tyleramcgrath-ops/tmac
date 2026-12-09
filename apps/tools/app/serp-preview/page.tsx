'use client'

import { ScanTool, type ScanResult } from '../_components/ScanTool'

// Google truncates by pixel width, not characters, so no tool can be exact.
// These are the widely-used character approximations, and the copy says so.
const TITLE_MAX = 60
const DESC_MAX = 155

function Gauge({ label, len, max }: { label: string; len: number; max: number }) {
  const over = len > max
  const empty = len === 0
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
        <span style={{ color: 'var(--muted)' }}>{label}</span>
        <span style={{ fontFamily: 'var(--mono)', color: empty ? 'var(--red)' : over ? 'var(--amber)' : 'var(--green)' }}>
          {len} / {max}
        </span>
      </div>
      <div className="bar">
        <i style={{ width: `${Math.min(100, (len / max) * 100)}%`, background: empty ? 'var(--red)' : over ? 'var(--amber)' : 'var(--green)' }} />
      </div>
      {empty && <p className="small no" style={{ marginTop: 4 }}>Missing — Google will invent one from the page copy.</p>}
      {over && <p className="small" style={{ marginTop: 4 }}>Likely to be cut off. The text still counts; it just will not all be shown.</p>}
    </div>
  )
}

function Results(r: ScanResult) {
  const p = r.page
  const host = (() => { try { return new URL(r.finalUrl).hostname.replace(/^www\./, '') } catch { return r.finalUrl } })()
  const path = (() => { try { return new URL(r.finalUrl).pathname } catch { return '' } })()
  const title = p.title || '(no title tag — Google will choose one)'
  const desc = p.metaDescription || '(no meta description — Google will pull a snippet from the page copy)'
  const tShown = title.slice(0, TITLE_MAX)
  const dShown = desc.slice(0, DESC_MAX)

  return (
    <>
      <h2>How it is likely to appear</h2>
      <div className="card">
        <div className="serp">
          <div className="u">{host}{path}</div>
          <div className="t">{tShown}{title.length > TITLE_MAX && <span className="trunc">…</span>}</div>
          <div className="d">{dShown}{desc.length > DESC_MAX && <span className="trunc">…</span>}</div>
        </div>
        <p className="small" style={{ marginTop: 10 }}>
          Approximate. Google truncates by pixel width, not character count, and rewrites titles and
          descriptions when it judges its own version a better match — so treat this as the shape,
          not a guarantee.
        </p>
      </div>

      <div className="card">
        <Gauge label="Title" len={p.titleLength} max={TITLE_MAX} />
        <Gauge label="Meta description" len={p.metaDescriptionLength} max={DESC_MAX} />
      </div>

      <h2>Exact text on the page</h2>
      <div className="card">
        <p className="small" style={{ marginBottom: 4 }}>TITLE</p>
        <p style={{ marginBottom: 14, fontFamily: 'var(--mono)', fontSize: 13 }}>{p.title || '—'}</p>
        <p className="small" style={{ marginBottom: 4 }}>META DESCRIPTION</p>
        <p style={{ marginBottom: 14, fontFamily: 'var(--mono)', fontSize: 13 }}>{p.metaDescription || '—'}</p>
        <p className="small" style={{ marginBottom: 4 }}>CANONICAL</p>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>{p.canonical || '— none set'}</p>
      </div>
    </>
  )
}

export default function Page() {
  return (
    <>
      <h1>Google snippet preview</h1>
      <p className="lede">
        Your real title and meta description, read from the live page and rendered the way a search
        result looks — with the point where each gets cut off marked.
      </p>
      <ScanTool cta="Preview snippet" render={Results} />
    </>
  )
}
