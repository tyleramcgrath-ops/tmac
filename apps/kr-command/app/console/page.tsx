import Link from 'next/link'
import { Eyebrow, Badge, Chevrons } from '@/components/brand'
import { requireSession } from '@/lib/session'
import { DEPARTMENT_META, MATRIX, CAPABILITY_META, can } from '@/lib/rbac'
import { toolsFor, STATUS_META, STAGE_META } from '@/lib/catalog'

export const metadata = { title: 'Overview · KR Intelligence Command' }

export default async function Overview() {
  const s = await requireSession()
  const d = s.department
  const meta = DEPARTMENT_META[d]
  const tools = toolsFor(d)
  const caps = MATRIX[d]

  return (
    <>
      {/* overflow is clipped on purpose: the chevron motif bleeds past the
          right edge by design, and without this it widens the page on a phone */}
      <section style={{ position: 'relative', overflow: 'hidden' }}>
        <Eyebrow tone={meta.accent as 'brand' | 'olive' | 'signal'}>
          {meta.label} · your view of the system
        </Eyebrow>
        <h1 className="display display-l" style={{ maxWidth: '18ch' }}>
          What <span className="in-blue">{meta.label}</span> can see and do
        </h1>
        <p className="lede" style={{ marginTop: '1.1rem' }}>
          {meta.blurb}
        </p>

        <div
          aria-hidden
          style={{ position: 'absolute', right: -30, top: -20, opacity: 0.5, zIndex: -1, pointerEvents: 'none' }}
        >
          <Chevrons width={300} />
        </div>
      </section>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">Your capabilities</h2>
        <p className="muted" style={{ marginTop: '0.5rem', marginBottom: '1.3rem' }}>
          Granted to the department, never to the person. Everyone in {meta.label} holds exactly
          this, and nothing else.
        </p>
        <div className="grid g2">
          {caps.map((c) => (
            <div className="card" key={c}>
              <p style={{ margin: 0, fontWeight: 600 }}>{CAPABILITY_META[c].label}</p>
              <p className="small muted" style={{ margin: '0.35rem 0 0' }}>
                {CAPABILITY_META[c].detail}
              </p>
            </div>
          ))}
        </div>

        {!can(d, 'change.publish') ? (
          <p className="small muted" style={{ marginTop: '1.1rem', maxWidth: '72ch' }}>
            Note that no department holds <strong>publish to a live site</strong>, including this
            one. Publication is mechanical: RankForge applies what an approver already released,
            and nothing else. <Link href="/console/flow">See the flow</Link>.
          </p>
        ) : null}
      </section>

      <hr className="rule" />

      <section>
        <div className="spread" style={{ marginBottom: '1.3rem' }}>
          <div>
            <h2 className="display display-m">Open to you</h2>
            <p className="muted" style={{ margin: '0.4rem 0 0' }}>
              {tools.length} of 9 tools, in the order the work moves through them.
            </p>
          </div>
          <Link className="btn btn-ghost" href="/console/tools">
            All tools
          </Link>
        </div>

        <div className="grid g3">
          {tools.map((t) => (
            <Link
              key={t.slug}
              href={`/console/tools/${t.slug}`}
              className="card is-tint"
              style={{ textDecoration: 'none', display: 'block' }}
            >
              <div className="spread" style={{ marginBottom: '0.6rem' }}>
                <span className="mono">{STAGE_META[t.stage].label}</span>
                <Badge tone={STATUS_META[t.status].tone as 'brand' | 'olive' | 'signal'}>
                  {STATUS_META[t.status].label}
                </Badge>
              </div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '1.08rem' }}>{t.name}</p>
              <p className="small muted" style={{ margin: '0.4rem 0 0' }}>
                {t.oneLine}
              </p>
              {t.writesToLiveSite ? (
                <p className="tiny" style={{ margin: '0.7rem 0 0', color: 'var(--signal-text)' }}>
                  Writes to live sites
                </p>
              ) : null}
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
