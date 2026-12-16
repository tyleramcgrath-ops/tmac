import Link from 'next/link'
import { KRLogo } from '@/components/brand'
import { requireSession } from '@/lib/session'
import { can, DEPARTMENT_META } from '@/lib/rbac'
import { signOut } from '../login/actions'
import { Nav, type NavItem } from './nav'

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const s = await requireSession()
  const d = s.department
  const meta = DEPARTMENT_META[d]

  const work: NavItem[] = [{ href: '/console', label: 'Overview' }]
  if (can(d, 'intel.read') || can(d, 'search.read') || can(d, 'rollup.read')) {
    work.push({ href: '/console/tools', label: 'The tools' })
  }
  if (can(d, 'intel.read')) work.push({ href: '/console/proposals', label: 'The proposal queue' })

  const understand: NavItem[] = [
    { href: '/console/flow', label: 'How it flows' },
    { href: '/console/access', label: 'Who sees what' },
  ]

  const oversight: NavItem[] = []
  if (can(d, 'posture.read')) oversight.push({ href: '/console/posture', label: 'Security posture' })
  if (can(d, 'audit.read')) oversight.push({ href: '/console/audit', label: 'Audit trail' })
  if (can(d, 'cost.read')) oversight.push({ href: '/console/cost', label: 'Cost and return' })
  if (can(d, 'users.manage')) oversight.push({ href: '/console/admin', label: 'Accounts' })

  const groups = [
    { items: work },
    { title: 'Understand the system', items: understand },
    ...(oversight.length ? [{ title: 'Oversight', items: oversight }] : []),
    { title: 'You', items: [{ href: '/console/profile', label: 'Your profile' }] },
  ]

  return (
    <div className="app">
      <aside className="side">
        <Link href="/console" style={{ textDecoration: 'none' }}>
          <KRLogo size={30} />
        </Link>

        <div
          className="card"
          style={{ padding: '14px 16px', background: '#f5e8d60a', borderColor: 'var(--border)' }}
        >
          <p className="mono" style={{ margin: 0 }}>
            Signed in as
          </p>
          <p style={{ margin: '0.3rem 0 0', fontWeight: 600 }}>{meta.label}</p>
          <p className="tiny muted" style={{ margin: '0.15rem 0 0', wordBreak: 'break-all' }}>
            {s.email}
          </p>
        </div>

        <Nav groups={groups} />

        <form action={signOut} style={{ marginTop: 'auto' }}>
          <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>
            Sign out
          </button>
        </form>
      </aside>

      <div className="main">
        <div className="shell" id="main">
          {children}
        </div>
      </div>
    </div>
  )
}
