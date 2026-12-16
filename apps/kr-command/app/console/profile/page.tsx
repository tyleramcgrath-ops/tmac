import { requireSession } from '@/lib/session'
import { CAPABILITY_META, DEPARTMENT_META, MATRIX, type Capability } from '@/lib/rbac'
import { toolsFor } from '@/lib/catalog'
import { USERS } from '@/lib/users'
import { Eyebrow, Badge } from '@/components/brand'

export const metadata = { title: 'Your profile · KR Intelligence' }

export default async function ProfilePage() {
  const s = await requireSession()
  const meta = DEPARTMENT_META[s.department]
  const caps = MATRIX[s.department]
  const tools = toolsFor(s.department)
  const account = USERS.find((u) => u.id === s.sub)
  const title = account?.title ?? `${meta.label} account`

  return (
    <div className="stack">
      <div>
        <Eyebrow>Your profile</Eyebrow>
        <h1 className="display display-l">{s.name}</h1>
        <p className="lede">{title} &middot; {meta.label}</p>
      </div>

      <div className="grid g2">
        <div className="card">
          <h2 className="display display-m">The account</h2>
          <div className="rule" />
          <div className="table-wrap">
          <table className="matrix">
            <tbody>
              <tr><th>Sign-in address</th><td className="mono">{s.email}</td></tr>
              <tr><th>Department</th><td>{meta.label}</td></tr>
              <tr><th>Role title</th><td>{title}</td></tr>
              <tr><th>Capabilities held</th><td>{caps.length} of 10</td></tr>
              <tr><th>Tools open to you</th><td>{tools.length} of 9</td></tr>
              <tr><th>Session length</th><td>8 hours, then sign in again</td></tr>
            </tbody>
          </table>
          </div>
        </div>

        <div className="card is-tint">
          <h2 className="display display-m">What your department is for</h2>
          <div className="rule" />
          <p>{meta.blurb}</p>
          <p className="small muted" style={{ marginTop: '.8rem' }}>
            Your department is not a label on this page. It is the value the server reads out of your signed
            session on every request, and every protected page re-checks it before rendering. Changing it is an
            administrator action, and it takes effect on your next request rather than when this session expires.
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="display display-m">Your capabilities, one by one</h2>
        <p className="small muted">Each line is a permission the server grants your department. Nothing else is granted.</p>
        <div className="rule" />
        <div className="grid g2">
          {caps.map((c: Capability) => (
            <div key={c} className="card" style={{ background: 'var(--kr-roast-700)' }}>
              <Badge tone="brand">{CAPABILITY_META[c].label}</Badge>
              <p className="small" style={{ marginTop: '.6rem' }}>{CAPABILITY_META[c].detail}</p>
              <p className="tiny mono muted" style={{ marginTop: '.5rem' }}>{c}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="notice">
        <strong>About this account.</strong> It is a demonstration account seeded in the application source so the
        departments can be walked through end to end. It represents no real member of the firm, and the figures
        behind it were invented for the walkthrough. A production deployment would hold accounts in a directory and
        sign in against the firm&#8217;s own identity provider; the authorisation model on this page would not change.
      </div>
    </div>
  )
}
