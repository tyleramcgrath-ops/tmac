import { redirect } from 'next/navigation'
import { KRLogo, Chevrons, Eyebrow } from '@/components/brand'
import { getSession } from '@/lib/session'
import { DEMO_CREDENTIALS } from '@/lib/users'
import { DEPARTMENT_META } from '@/lib/rbac'
import { LoginForm } from './form'

export const metadata = { title: 'Sign in · KR Intelligence Command' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  if (await getSession()) redirect('/console')
  const { next } = await searchParams
  const target = next && next.startsWith('/') && !next.startsWith('//') ? next : '/console'

  return (
    <main id="main" className="shell" style={{ paddingTop: 42, paddingBottom: 72 }}>
      <KRLogo />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 0.9fr)',
          gap: 48,
          alignItems: 'center',
          marginTop: 56,
        }}
        className="login-split"
      >
        <div className="fade-up">
          <Eyebrow>Kaufman Rossin · Intelligence Command</Eyebrow>
          <h1 className="display display-xl">
            One console,
            <br />
            <span className="in-blue">one flow</span>
          </h1>
          <p className="lede" style={{ marginTop: '1.3rem' }}>
            Competitor intelligence and search visibility, joined into a single system — with
            the approvals, the write boundary and the access rules written down rather than
            assumed.
          </p>

          <div style={{ marginTop: '2.2rem' }}>
            <LoginForm next={target} />
          </div>
        </div>

        <div aria-hidden style={{ justifySelf: 'end' }}>
          <Chevrons width={460} />
        </div>
      </div>

      <hr className="rule" />

      <section>
        <Eyebrow tone="olive">Demonstration accounts</Eyebrow>
        <p className="lede" style={{ marginBottom: '1.4rem' }}>
          This is a walkthrough environment holding invented records. Sign in as any department
          to see exactly what that department sees — and what it does not. The credentials are
          published here on purpose, because everyone reviewing this needs to get in.
        </p>

        <div className="grid g3">
          {DEMO_CREDENTIALS.map((c) => (
            <div className="card" key={c.email}>
              <p className="mono" style={{ margin: 0 }}>
                {DEPARTMENT_META[c.department].label}
              </p>
              <p style={{ margin: '0.5rem 0 0.1rem', fontWeight: 600, wordBreak: 'break-all' }}>
                {c.email}
              </p>
              <p className="small muted" style={{ margin: 0, wordBreak: 'break-all' }}>
                {c.password}
              </p>
            </div>
          ))}
        </div>

        <p className="small muted" style={{ marginTop: '1.4rem', maxWidth: '68ch' }}>
          No real client data is present and no account here belongs to a real person. Published
          credentials are a property of this demonstration, not a pattern for a system holding
          client records.
        </p>
      </section>
    </main>
  )
}
