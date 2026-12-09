'use client'

import { ScanTool, scoreColor, type ScanResult } from '../_components/ScanTool'

function Results(r: ScanResult) {
  const ai = r.categories.find((c) => c.key === 'ai')?.score ?? 0
  const p = r.page
  const checks: [boolean, string, string][] = [
    [p.schemaTypes.length > 0, 'Structured data present', 'Schema is how an answer engine knows what the page IS rather than guessing from prose.'],
    [p.hasFaq, 'FAQ markup', 'Question-and-answer pairs are the format assistants quote most readily.'],
    [p.h2.length >= 2, 'Real heading structure', 'Headings are how a model finds the section that answers a question.'],
    [p.wordCount >= 300, 'Enough substance to quote', 'Very short pages rarely contain a passage worth citing.'],
    [p.hasOpenGraph, 'Open Graph tags', 'Used when your page is surfaced as a card or reference.'],
    [p.indexable, 'Crawlable', 'A page blocked from indexing cannot be cited by anything.'],
    [p.lang !== '', 'Language declared', 'Tells a model which language the content is in.'],
  ]
  const passed = checks.filter(([ok]) => ok).length

  return (
    <>
      <div className="card" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <div className="metric-label">AI readiness</div>
          <div className="score-big" style={{ color: scoreColor(ai) }}>{ai}</div>
        </div>
        <div style={{ flex: '1 1 240px' }}>
          <p style={{ margin: 0, fontSize: 14 }}><b>{passed} of {checks.length}</b> signals present.</p>
          <p className="small" style={{ marginTop: 6 }}>
            These are the on-page signals an answer engine can actually read. Whether any specific
            change gets you cited is not something a page scan can measure, and this does not claim it.
          </p>
        </div>
      </div>

      <div className="card">
        <ul className="clean">
          {checks.map(([ok, label, why]) => (
            <li key={label}>
              <span className={ok ? 'yes' : 'no'} style={{ fontWeight: 700, flex: 'none', width: 16 }}>{ok ? '✓' : '✕'}</span>
              <span><b style={{ fontWeight: 600 }}>{label}</b><br /><span className="small">{why}</span></span>
            </li>
          ))}
        </ul>
      </div>

      <h2>Headings an assistant would read</h2>
      <div className="card">
        {p.h1.length === 0 && p.h2.length === 0 ? (
          <p className="no">No H1 or H2 headings at all. The page is one undifferentiated block to a parser.</p>
        ) : (
          <>
            {p.h1.map((h, i) => <p key={`h1${i}`} style={{ fontSize: 14, marginBottom: 6 }}><b>H1</b> &nbsp;{h}</p>)}
            {p.h2.slice(0, 12).map((h, i) => <p key={`h2${i}`} className="small" style={{ marginBottom: 4 }}>H2 &nbsp;{h}</p>)}
            {p.h2.length > 12 && <p className="small">+ {p.h2.length - 12} more</p>}
          </>
        )}
      </div>
    </>
  )
}

export default function Page() {
  return (
    <>
      <h1>AI search readiness</h1>
      <p className="lede">
        ChatGPT, Perplexity and Google&rsquo;s AI Overviews quote pages they can parse. This checks the
        signals that make a page quotable: structured data, headings, FAQ markup, and whether there is
        enough substance to cite.
      </p>
      <ScanTool cta="Check readiness" render={Results} />
    </>
  )
}
