import { requireCapability } from '@/lib/session'
import { can } from '@/lib/rbac'
import { PROPOSALS } from '@/lib/demo-data'
import { Eyebrow, Badge } from '@/components/brand'

export const metadata = { title: 'The proposal queue · KR Intelligence' }

const STATE_TONE: Record<string, 'brand' | 'olive' | 'signal' | 'quiet'> = {
  held: 'signal',
  'awaiting approval': 'olive',
  approved: 'brand',
  published: 'brand',
  measured: 'quiet',
}

export default async function ProposalsPage() {
  const s = await requireCapability('intel.read')
  const mayApprove = can(s.department, 'change.approve')
  const mayPropose = can(s.department, 'change.propose')

  return (
    <div className="stack">
      <div>
        <Eyebrow>Decide</Eyebrow>
        <h1 className="display display-l">The proposal <span className="in-blue">queue</span></h1>
        <p className="lede">
          This is the join. Before the two programmes were put together, a competitor finding and a change to a
          live page were different conversations held in different tools. Here a finding becomes a numbered
          proposal, somebody other than its author releases it, and one service account carries it out.
        </p>
      </div>

      <div className="notice">
        {mayApprove ? (
          <>
            <strong>You can approve.</strong> Your department holds <span className="mono">change.approve</span>, so
            you can release a proposal you did not write. You cannot publish: no department holds{' '}
            <span className="mono">change.publish</span>. RankForge carries out what you release.
          </>
        ) : mayPropose ? (
          <>
            <strong>You can raise, not release.</strong> Your department holds{' '}
            <span className="mono">change.propose</span>. A proposal you write waits for somebody with{' '}
            <span className="mono">change.approve</span>. That separation is the whole point of the queue.
          </>
        ) : (
          <>
            <strong>You are reading, not acting.</strong> Your department can see the queue because oversight needs
            to see it, but holds neither <span className="mono">change.propose</span> nor{' '}
            <span className="mono">change.approve</span>.
          </>
        )}
      </div>

      <div className="card">
        <h2 className="display display-m">Open and recent</h2>
        <div className="rule" />
        <div className="table-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th>Ref</th><th>Page</th><th>Service line</th><th>Proposed change</th>
                <th>Raised from</th><th>State</th><th>Age</th>
              </tr>
            </thead>
            <tbody>
              {PROPOSALS.map((p) => (
                <tr key={p.id}>
                  <td className="mono">{p.id}</td>
                  <td className="mono small">{p.page}</td>
                  <td>{p.serviceLine}</td>
                  <td className="small">{p.change}</td>
                  <td className="tiny mono muted">{p.source}</td>
                  <td><Badge tone={STATE_TONE[p.state]}>{p.state}</Badge></td>
                  <td className="small muted">{p.raised}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {PROPOSALS.some((p) => p.effect) && (
          <>
            <div className="rule" />
            <ul className="ticks">
              {PROPOSALS.filter((p) => p.effect).map((p) => (
                <li key={p.id}>
                  <span className="mono">{p.id}</span> &mdash; {p.effect}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="grid g2">
        <div className="card is-tint">
          <h2 className="display display-m">Why a queue at all</h2>
          <div className="rule" />
          <ul className="ticks">
            <li>A finding with no owner is a slide. A numbered proposal has a page, a service line and a state.</li>
            <li>The author and the approver are different people, so no single account can move a live client page.</li>
            <li>The queue is where the algorithm-event hold lands: during an event, nothing publishes.</li>
            <li>Every state change is written to the audit trail, which security reads and nobody can edit.</li>
          </ul>
        </div>
        <div className="card">
          <h2 className="display display-m">What is read-only here</h2>
          <div className="rule" />
          <p className="small">
            This walkthrough shows the queue and its states, not a working approval button. The records are seeded
            in the application source and the figures were invented. What is real is the authorisation model
            underneath: the capability checks, the signed sessions, the one-writer rule and the separation between
            author and approver. Those are enforced by the server on every request you make to this console.
          </p>
        </div>
      </div>
    </div>
  )
}
