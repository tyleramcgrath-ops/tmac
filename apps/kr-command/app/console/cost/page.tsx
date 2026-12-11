import { requireCapability } from '@/lib/session'
import { COSTS } from '@/lib/demo-data'
import { Eyebrow } from '@/components/brand'

export const metadata = { title: 'Cost and commitment · KR Intelligence' }

export default async function CostPage() {
  await requireCapability('cost.read')
  const total = COSTS.reduce((a, c) => a + c.monthly, 0)
  const metered = COSTS.filter((c) => c.monthly > 0)

  return (
    <div className="stack">
      <div>
        <Eyebrow tone="olive">Oversight</Eyebrow>
        <h1 className="display display-l">Cost and <span className="in-blue">commitment</span></h1>
        <p className="lede">
          What this system costs to run, where the cost scales with use, and what the firm would be committing to.
          Written for the person who has to approve it rather than operate it.
        </p>
      </div>

      <div className="grid g3">
        <div className="card is-tint">
          <p className="eyebrow is-olive">Recurring, per month</p>
          <p className="display display-l">${total}</p>
          <p className="small muted">At current volumes. Every figure on this page is an estimate for the walkthrough.</p>
        </div>
        <div className="card">
          <p className="eyebrow">Metered components</p>
          <p className="display display-l">{metered.length} of {COSTS.length}</p>
          <p className="small muted">The rest are hosting or an existing commitment.</p>
        </div>
        <div className="card">
          <p className="eyebrow">New headcount required</p>
          <p className="display display-l">None</p>
          <p className="small muted">
            The components run on a schedule. What is new is review time, not a new role.
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="display display-m">Line by line</h2>
        <div className="rule" />
        <div className="table-wrap">
          <table className="matrix">
            <thead><tr><th>Component</th><th>Cost basis</th><th>Per month</th><th>How it scales</th></tr></thead>
            <tbody>
              {COSTS.map((c) => (
                <tr key={c.tool}>
                  <td>{c.tool}</td>
                  <td className="small">{c.basis}</td>
                  <td className="mono">{c.monthly === 0 ? '—' : `$${c.monthly}`}</td>
                  <td className="small muted">{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <h2 className="display display-m">What drives the number up</h2>
          <div className="rule" />
          <ul className="ticks">
            <li>Pages scored by Citation Gap. The cost is per page, so a firm-wide sweep is a one-off spike, not a new baseline.</li>
            <li>Competitor reports run. Each report is a fixed number of searches.</li>
            <li>SERP Quake stations. Four stations twice a day sits inside a free search allowance; raising it to eight moves it onto a paid tier.</li>
          </ul>
        </div>
        <div className="card is-tint">
          <h2 className="display display-m">What the money does not buy</h2>
          <div className="rule" />
          <p className="small">
            It does not buy rankings and this system does not promise them. What it buys is a record: which pages
            were changed, on whose approval, and what happened to their search performance over the fourteen days
            afterwards. The value is in being able to answer that question, which today nobody can.
          </p>
        </div>
      </div>

      <div className="notice">
        <strong>Estimates, not invoices.</strong> The figures were put together for this walkthrough from the cost
        basis of each component, not read from a billing account. Before any commitment they should be replaced with
        quoted rates at the firm&#8217;s intended volumes.
      </div>
    </div>
  )
}
