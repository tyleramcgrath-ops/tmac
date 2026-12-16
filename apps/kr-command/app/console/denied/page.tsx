import Link from 'next/link'
import { Eyebrow } from '@/components/brand'
import { requireSession } from '@/lib/session'
import { CAPABILITY_META, DEPARTMENT_META, departmentsWith, type Capability } from '@/lib/rbac'

export const metadata = { title: 'Not open to you · KR Intelligence Command' }

export default async function Denied({
  searchParams,
}: {
  searchParams: Promise<{ need?: string; tool?: string }>
}) {
  const s = await requireSession()
  const { need } = await searchParams
  const cap = need as Capability | undefined
  const meta = cap && CAPABILITY_META[cap] ? CAPABILITY_META[cap] : null

  return (
    <>
      <Eyebrow tone="signal">Access</Eyebrow>
      <h1 className="display display-l">
        That one isn&rsquo;t <span className="in-blue">yours to open</span>
      </h1>
      <p className="lede" style={{ marginTop: '1rem' }}>
        You are signed in as {DEPARTMENT_META[s.department].label}, which does not hold
        {meta ? ` “${meta.label}”` : ' the capability that page requires'}.
      </p>

      {meta ? (
        <div className="card" style={{ marginTop: '1.6rem', maxWidth: '68ch' }}>
          <p className="mono" style={{ margin: 0 }}>
            {cap}
          </p>
          <p style={{ margin: '0.5rem 0 0', fontWeight: 600 }}>{meta.label}</p>
          <p className="small muted" style={{ margin: '0.3rem 0 0.9rem' }}>
            {meta.detail}
          </p>
          <p className="small" style={{ margin: 0 }}>
            Held by:{' '}
            {cap
              ? departmentsWith(cap).map((x) => DEPARTMENT_META[x].label).join(', ') || 'no department'
              : null}
          </p>
        </div>
      ) : null}

      <p className="small muted" style={{ marginTop: '1.5rem', maxWidth: '70ch' }}>
        This refusal came from the server, not from a hidden link. The page was never rendered
        and its data was never read.
      </p>

      <p style={{ marginTop: '1.6rem' }}>
        <Link className="btn btn-ghost" href="/console">
          Back to your overview
        </Link>
      </p>
    </>
  )
}
