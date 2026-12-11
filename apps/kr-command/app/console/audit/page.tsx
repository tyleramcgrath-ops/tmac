import { requireCapability } from '@/lib/session'
import { AUDIT } from '@/lib/demo-data'
import { Eyebrow, Badge } from '@/components/brand'

export const metadata = { title: 'Audit trail · KR Intelligence' }

export default async function AuditPage() {
  const s = await requireCapability('audit.read')

  return (
    <div className="stack">
      <div>
        <Eyebrow tone="signal">Oversight</Eyebrow>
        <h1 className="display display-l">Audit <span className="in-blue">trail</span></h1>
        <p className="lede">
          Who did what, to what, and when. Service accounts are in the list beside people, because a change made by
          an automated component still has to be answered for.
        </p>
      </div>

      <div className="card">
        <h2 className="display display-m">Recent entries</h2>
        <div className="rule" />
        <div className="table-wrap">
          <table className="matrix">
            <thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Target</th><th>Detail</th></tr></thead>
            <tbody>
              {AUDIT.map((e, i) => (
                <tr key={i}>
                  <td className="mono small">{e.at}</td>
                  <td className="small">{e.actor}</td>
                  <td><Badge tone={e.action.startsWith('change.') ? 'brand' : e.action.startsWith('event.') ? 'signal' : 'quiet'}>{e.action}</Badge></td>
                  <td className="mono small">{e.target}</td>
                  <td className="small">{e.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid g2">
        <div className="card is-tint">
          <h2 className="display display-m">What the trail is for</h2>
          <div className="rule" />
          <ul className="ticks">
            <li>To show that the author of a change was not the approver of it.</li>
            <li>To show that a publication happened after an approval, not before.</li>
            <li>To show that a hold during an algorithm event actually held.</li>
            <li>To attach an outcome to a decision, so the next decision is better informed.</li>
          </ul>
        </div>
        <div className="card">
          <h2 className="display display-m">Who can read this</h2>
          <div className="rule" />
          <p className="small">
            Security and Administration, and nobody else. Marketing and the service lines cannot read the trail,
            which is deliberate: the people whose actions are recorded are not the people who review the record.
            Administration can read it and manage accounts but holds no intelligence capability at all; Security can
            read it and change nothing.
          </p>
          <p className="tiny mono muted" style={{ marginTop: '.7rem' }}>
            You are reading this as {s.department}.
          </p>
        </div>
      </div>

      <div className="notice">
        <strong>Illustrative records.</strong> The entries above were written for the walkthrough. In a production
        deployment the trail would be append-only storage that the console can read and no console user can edit,
        held separately from the application that writes to it.
      </div>
    </div>
  )
}
