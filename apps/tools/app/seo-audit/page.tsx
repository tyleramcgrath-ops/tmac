'use client'

import { ScanTool, scoreColor, type ScanResult } from '../_components/ScanTool'

const ORDER = { critical: 0, warning: 1, info: 2 } as const

function Results(r: ScanResult) {
  const fixes = [...r.fixes].sort((a, b) => ORDER[a.severity] - ORDER[b.severity])
  const counts = {
    critical: fixes.filter((f) => f.severity === 'critical').length,
    warning: fixes.filter((f) => f.severity === 'warning').length,
    info: fixes.filter((f) => f.severity === 'info').length,
  }
  return (
    <>
      <div className="card" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <div className="metric-label">Overall</div>
          <div className="score-big" style={{ color: scoreColor(r.overall) }}>{r.overall}</div>
        </div>
        <div style={{ flex: '1 1 260px', minWidth: 0 }}>
          {r.categories.map((c) => (
            <div key={c.key} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--muted)' }}>{c.label}</span>
                <span style={{ fontFamily: 'var(--mono)' }}>{c.score}</span>
              </div>
              <div className="bar"><i style={{ width: `${c.score}%`, background: scoreColor(c.score) }} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid">
        <div className="card"><div className="metric-label">Words</div><div className="metric-val">{r.page.wordCount.toLocaleString()}</div></div>
        <div className="card"><div className="metric-label">Internal links</div><div className="metric-val">{r.page.internalLinks}</div></div>
        <div className="card"><div className="metric-label">Images missing alt</div><div className="metric-val" style={{ color: r.page.imagesMissingAlt ? 'var(--amber)' : 'var(--green)' }}>{r.page.imagesMissingAlt}</div></div>
        <div className="card"><div className="metric-label">Indexable</div><div className="metric-val" style={{ color: r.page.indexable ? 'var(--green)' : 'var(--red)' }}>{r.page.indexable ? 'Yes' : 'No'}</div></div>
      </div>

      <h2>{fixes.length} issue{fixes.length === 1 ? '' : 's'} found
        <span className="small" style={{ fontWeight: 400 }}>
          {' '}· {counts.critical} critical, {counts.warning} warning, {counts.info} minor
        </span>
      </h2>
      {fixes.length === 0 ? (
        <div className="card"><p>Nothing flagged on this page. That is rare — worth a second look at a deeper page.</p></div>
      ) : (
        <div className="card">
          <ul className="clean">
            {fixes.map((f, i) => (
              <li key={i}>
                <span className={`pill sev-${f.severity}`}>{f.severity}</span>
                <span><b style={{ fontWeight: 600 }}>{f.title}</b><br /><span className="small">{f.category}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

export default function Page() {
  return (
    <>
      <h1>Free SEO audit</h1>
      <p className="lede">
        Enter any page. It gets fetched live, parsed, scored across four categories, and every real
        issue is listed worst-first. No account, no email.
      </p>
      <ScanTool cta="Audit this page" render={Results} />
    </>
  )
}
