'use client'

import { ScanTool, scoreColor, type ScanResult } from '../_components/ScanTool'

// Types worth having on most business sites. Deliberately short: a long
// "recommended" list that does not apply to the page is noise, and chasing
// schema you do not need is wasted work.
const COMMON: [string, string][] = [
  ['Organization', 'Who publishes this site. Feeds knowledge panels and AI answers about your company.'],
  ['WebSite', 'Enables sitelinks search and names the site as an entity.'],
  ['BreadcrumbList', 'Shows the page’s place in the site hierarchy in results.'],
  ['FAQPage', 'Question/answer pairs — the format answer engines quote most.'],
  ['Article', 'For editorial pages: author, date, headline.'],
  ['LocalBusiness', 'For anywhere with a physical location or service area.'],
]

function Results(r: ScanResult) {
  const found = r.page.schemaTypes
  const score = r.categories.find((c) => c.key === 'schema')?.score ?? 0
  const has = (t: string) => found.some((f) => f.toLowerCase() === t.toLowerCase())
  const missing = COMMON.filter(([t]) => !has(t))
  const nap = r.page.localBusinessMissingFields

  return (
    <>
      <div className="card" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <div className="metric-label">Structured data</div>
          <div className="score-big" style={{ color: scoreColor(score) }}>{score}</div>
        </div>
        <div style={{ flex: '1 1 240px' }}>
          <p style={{ margin: 0, fontSize: 14 }}>
            {found.length === 0
              ? 'No structured data found on this page.'
              : <><b>{found.length}</b> schema type{found.length === 1 ? '' : 's'} found.</>}
          </p>
          <p className="small" style={{ marginTop: 6 }}>
            Read from the page&rsquo;s JSON-LD and microdata. Validity of each node is not checked here —
            use Google&rsquo;s Rich Results Test for that.
          </p>
        </div>
      </div>

      <h2>Found on the page</h2>
      <div className="card">
        {found.length === 0
          ? <p className="no">Nothing. Search engines and assistants are inferring everything about this page from prose alone.</p>
          : <div>{found.map((t) => <span key={t} className="chip">{t}</span>)}</div>}
      </div>

      {nap !== null && (
        <>
          <h2>Business details</h2>
          <div className="card">
            {nap.length === 0
              ? <p className="yes">LocalBusiness markup is present and complete.</p>
              : <>
                  <p>LocalBusiness markup is present but incomplete. Missing:</p>
                  <div style={{ marginTop: 8 }}>{nap.map((f) => <span key={f} className="chip" style={{ color: 'var(--amber)' }}>{f}</span>)}</div>
                </>}
          </div>
        </>
      )}

      <h2>Commonly worth adding</h2>
      <div className="card">
        {missing.length === 0
          ? <p className="yes">Every common type is already present.</p>
          : <ul className="clean">
              {missing.map(([t, why]) => (
                <li key={t}>
                  <span className="pill sev-info">add</span>
                  <span><b style={{ fontWeight: 600 }}>{t}</b><br /><span className="small">{why}</span></span>
                </li>
              ))}
            </ul>}
        <p className="small" style={{ marginTop: 12 }}>
          Only add a type that honestly describes the page. Marking up something the page is not is
          a manual-action risk, not a shortcut.
        </p>
      </div>
    </>
  )
}

export default function Page() {
  return (
    <>
      <h1>Structured data check</h1>
      <p className="lede">
        Reads the JSON-LD and microdata actually present on the page, shows which schema types you
        emit, and which common ones are missing.
      </p>
      <ScanTool cta="Check schema" render={Results} />
    </>
  )
}
