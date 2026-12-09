'use client'

import { ScanTool, scoreColor, type ScanResult } from '../_components/ScanTool'

type PlaceKey = 'inTitle' | 'inH1' | 'inH2s' | 'inMetaDescription' | 'inFirst100Words' | 'inUrl'

const PLACES: [PlaceKey, string, string][] = [
  ['inTitle', 'Title tag', 'The single strongest on-page placement.'],
  ['inH1', 'H1 heading', 'Confirms to a reader and a crawler what the page is about.'],
  ['inH2s', 'A subheading', 'Shows the topic is actually developed, not just named.'],
  ['inMetaDescription', 'Meta description', 'Does not affect ranking directly, but a match is bolded in results, which affects clicks.'],
  ['inFirst100Words', 'First 100 words', 'Opening copy that never states the topic reads as off-target.'],
  ['inUrl', 'URL slug', 'Minor, but free when you are naming a new page.'],
]

function Results(r: ScanResult) {
  if (!r.keyword) {
    return (
      <div className="card">
        <p>Add a target keyword above and run it again — this tool compares the page against a specific phrase.</p>
      </div>
    )
  }
  const { usage, intentScore } = r.keyword
  const hits = PLACES.filter(([k]) => usage[k]).length
  return (
    <>
      <div className="card" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <div className="metric-label">Intent match</div>
          <div className="score-big" style={{ color: scoreColor(intentScore) }}>{intentScore}</div>
        </div>
        <div style={{ flex: '1 1 240px' }}>
          <p style={{ margin: 0, fontSize: 14 }}>
            <b>&ldquo;{usage.keyword}&rdquo;</b> appears in <b>{hits} of {PLACES.length}</b> key places.
          </p>
          <p className="small" style={{ marginTop: 6 }}>
            Density {(usage.density * 100).toFixed(2)}% of body copy. Density is reported, not judged —
            there is no threshold that is correct for every page, and writing to hit one reads badly.
          </p>
        </div>
      </div>

      <div className="card">
        <ul className="clean">
          {PLACES.map(([key, label, why]) => (
            <li key={key}>
              <span className={usage[key] ? 'yes' : 'no'} style={{ fontWeight: 700, flex: 'none', width: 16 }}>
                {usage[key] ? '✓' : '✕'}
              </span>
              <span>
                <b style={{ fontWeight: 600 }}>{label}</b>
                {!usage[key] && <span className="small"> — missing</span>}
                <br /><span className="small">{why}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <h2>What the page says now</h2>
      <div className="card">
        <p className="small" style={{ marginBottom: 4 }}>TITLE</p>
        <p style={{ marginBottom: 14 }}>{r.page.title || <span className="no">No title tag</span>}</p>
        <p className="small" style={{ marginBottom: 4 }}>H1</p>
        <p>{r.page.h1.length ? r.page.h1.join(' · ') : <span className="no">No H1 on the page</span>}</p>
      </div>
    </>
  )
}

export default function Page() {
  return (
    <>
      <h1>Keyword placement check</h1>
      <p className="lede">
        Give it a page and the phrase you want that page to rank for. It reports exactly where the
        phrase appears in the real HTML and where it is missing — no guessing about volume or difficulty.
      </p>
      <ScanTool keywordField cta="Check placement" render={Results} />
    </>
  )
}
