import { requireCapability } from '@/lib/session'
import { USERS, DEMO_CREDENTIALS } from '@/lib/users'
import { DEPARTMENT_META, MATRIX } from '@/lib/rbac'
import { toolsFor } from '@/lib/catalog'
import { Eyebrow, Badge } from '@/components/brand'

export const metadata = { title: 'Accounts · KR Intelligence' }

export default async function AdminPage() {
  await requireCapability('users.manage')

  return (
    <div className="stack">
      <div>
        <Eyebrow>Administration</Eyebrow>
        <h1 className="display display-l">Accounts and <span className="in-blue">departments</span></h1>
        <p className="lede">
          One account per department, so the walkthrough can be done from every seat. An account&#8217;s department is
          the only thing that decides what it can reach; there is no per-user override anywhere in the system.
        </p>
      </div>

      <div className="card">
        <h2 className="display display-m">The seeded accounts</h2>
        <div className="rule" />
        <div className="table-wrap">
          <table className="matrix">
            <thead>
              <tr><th>Sign-in address</th><th>Name</th><th>Role title</th><th>Department</th><th>Capabilities</th><th>Tools</th></tr>
            </thead>
            <tbody>
              {USERS.map((u) => {
                const d = u.department
                return (
                  <tr key={u.id}>
                    <td className="mono small">{u.email}</td>
                    <td>{u.name}</td>
                    <td className="small">{u.title}</td>
                    <td><Badge tone="brand">{DEPARTMENT_META[d].label}</Badge></td>
                    <td className="mono">{MATRIX[d].length}</td>
                    <td className="mono">{toolsFor(d).length}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card is-tint">
        <h2 className="display display-m">Walkthrough credentials</h2>
        <p className="small muted">
          Published on purpose. This is a demonstration environment holding invented records, and the point of it is
          that a reviewer can sign in as each department and see the boundary refuse them.
        </p>
        <div className="rule" />
        <div className="grid g3">
          {DEMO_CREDENTIALS.map((c) => (
            <div key={c.email} className="card" style={{ background: 'var(--kr-roast-700)' }}>
              <p className="eyebrow">{DEPARTMENT_META[c.department].label}</p>
              <p className="mono small">{c.email}</p>
              <p className="mono small">{c.password}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <h2 className="display display-m">What this seat can and cannot do</h2>
          <div className="rule" />
          <ul className="ticks">
            <li>Can: see every account, see which department each sits in, and read the audit trail.</li>
            <li>Cannot: read a competitor report, open a proposal, approve a change, or see a cost line.</li>
          </ul>
          <p className="small muted" style={{ marginTop: '.8rem' }}>
            That asymmetry is deliberate. Whoever controls who gets in should not also be a consumer of what is
            inside, and whoever reviews the record should not be able to change it.
          </p>
        </div>
        <div className="card">
          <h2 className="display display-m">How accounts would really work</h2>
          <div className="rule" />
          <p className="small">
            Here they are seeded in the application source: six accounts, each with its own salt and a
            PBKDF2-SHA256 hash, and no way to add a seventh without a deployment. In production they would live in
            a directory, sign-in would go through the firm&#8217;s identity provider, and department would be read
            from a group claim &mdash; so joining a department would grant access and leaving it would remove access,
            with no action needed on this page. The authorisation model would not change at all: it already treats
            department as the only input.
          </p>
        </div>
      </div>
    </div>
  )
}
