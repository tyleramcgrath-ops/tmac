import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Eyebrow, Badge } from '@/components/brand'
import { requireSession } from '@/lib/session'
import { can } from '@/lib/rbac'
import { TOOLS, STAGE_META, STATUS_META, type Stage } from '@/lib/catalog'

export const metadata = { title: 'The tools · KR Intelligence Command' }

const ORDER: Stage[] = ['observe', 'decide', 'act', 'measure']

export default async function ToolsPage() {
  const s = await requireSession('/console/tools')
  const d = s.department

  // The catalogue itself is intelligence about the estate, so a department that
  // reads none of it does not get the index either. Administration lands here:
  // it manages accounts and reads the audit trail, and nothing else.
  if (!can(d, 'intel.read') && !can(d, 'search.read') && !can(d, 'rollup.read')) {
    redirect('/console/denied?need=rollup.read')
  }

  return (
    <>
      <Eyebrow>The combined toolkit</Eyebrow>
      <h1 className="display display-l">Nine tools, <span className="in-blue">one pipeline</span></h1>
      <p className="lede" style={{ marginTop: '1rem' }}>
        Seven came from the search and AI-visibility programme, one from KR Intelligence, and one —
        the proposal queue — exists only because the two were joined. Greyed entries are open to
        other departments, not to yours.
      </p>

      {ORDER.map((stage) => {
        const inStage = TOOLS.filter((t) => t.stage === stage)
        if (!inStage.length) return null
        return (
          <section key={stage} style={{ marginTop: '2.6rem' }}>
            <div className="spread" style={{ alignItems: 'baseline' }}>
              <h2 className="display display-m">{STAGE_META[stage].label}</h2>
              <p className="small muted" style={{ margin: 0, maxWidth: '44ch', textAlign: 'right' }}>
                {STAGE_META[stage].blurb}
              </p>
            </div>
            <hr className="rule" style={{ margin: '0.9rem 0 1.3rem' }} />

            <div className="grid g3">
              {inStage.map((t) => {
                const open = t.seenBy.includes(d) && can(d, t.needs)
                const body = (
                  <>
                    <div className="spread" style={{ marginBottom: '0.6rem' }}>
                      <span className="mono">{t.owner === 'intelligence' ? 'Intelligence' : 'Search'}</span>
                      <Badge tone={STATUS_META[t.status].tone as 'brand' | 'olive' | 'signal'}>
                        {STATUS_META[t.status].label}
                      </Badge>
                    </div>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: '1.08rem' }}>{t.name}</p>
                    <p className="small muted" style={{ margin: '0.4rem 0 0' }}>
                      {t.oneLine}
                    </p>
                    {!t.integrated ? (
                      <p className="tiny" style={{ margin: '0.7rem 0 0', color: 'var(--olive-text)' }}>
                        Outside the integrated flow — by design
                      </p>
                    ) : null}
                    {!open ? (
                      <p className="tiny muted" style={{ margin: '0.7rem 0 0' }}>
                        Not open to your department
                      </p>
                    ) : null}
                  </>
                )
                return open ? (
                  <Link
                    key={t.slug}
                    href={`/console/tools/${t.slug}`}
                    className="card is-tint"
                    style={{ textDecoration: 'none', display: 'block' }}
                  >
                    {body}
                  </Link>
                ) : (
                  <div key={t.slug} className="card" style={{ opacity: 0.45 }}>
                    {body}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </>
  )
}
