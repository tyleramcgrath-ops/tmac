import Link from 'next/link'
import { Eyebrow, Badge } from '@/components/brand'
import { requireSession } from '@/lib/session'
import { DEPARTMENT_META } from '@/lib/rbac'
import { TOOLS, STAGE_META, toolBySlug, type Stage } from '@/lib/catalog'

export const metadata = { title: 'How it flows · KR Intelligence Command' }

const ORDER: Stage[] = ['observe', 'decide', 'act', 'measure']

const HANDOFFS = [
  {
    n: '01',
    from: 'KR Intelligence',
    to: 'Search Competitor Intelligence',
    what: 'The competitor list',
    why:
      'One system of record for who a competitor is. Before the merge, each side kept its own list and they disagreed. Now the search side asks the intelligence side and never guesses.',
  },
  {
    n: '02',
    from: 'Citation Gap and Competitor Intelligence',
    to: 'The proposal queue',
    what: 'Ranked, page-level change lists',
    why:
      'Both tools already produced a list of what to change. Neither had anywhere to send it. The queue is the piece that did not exist in either programme.',
  },
  {
    n: '03',
    from: 'SERP Quake',
    to: 'The proposal queue',
    what: 'A hold signal while a quake is active',
    why:
      'If the algorithm moved under us, a drop is not evidence our page got worse. Proposals that would chase that movement are held until the event ends, which stops the programme reacting to something that was never ours.',
  },
  {
    n: '04',
    from: 'An approver',
    to: 'RankForge',
    what: 'A released proposal',
    why:
      'This is the gate. Marketing drafts; a service line owner releases. Nothing crosses into a live site without a second person.',
  },
  {
    n: '05',
    from: 'RankForge',
    to: 'The live client site',
    what: 'The approved change, and only that change',
    why:
      'Title, meta description, schema and internal links — never arbitrary code. The old value is captured first and the new one read back off the live page, so “applied” is measured, not assumed.',
  },
  {
    n: '06',
    from: 'RankForge',
    to: 'Daily Vision, Finance, the audit trail',
    what: 'The fourteen-day outcome and the audit entry',
    why:
      'The loop closes. The same event becomes a result for leadership, a cost line for finance, and a record for security — written once, read three ways.',
  },
]

export default async function FlowPage() {
  const s = await requireSession('/console/flow')

  return (
    <>
      <Eyebrow>The integration</Eyebrow>
      <h1 className="display display-l">
        Who writes to whom,
        <br />
        <span className="in-blue">and who may say yes</span>
      </h1>
      <p className="lede" style={{ marginTop: '1rem' }}>
        Two programmes became one pipeline: observe, decide, act, measure. The value of joining
        them is not that there are more tools in one place — it is that the handoffs between them
        are now explicit, and exactly one component is allowed to touch a live site.
      </p>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">The pipeline</h2>
        <p className="muted" style={{ marginTop: '0.5rem', marginBottom: '1.6rem' }}>
          Every tool, in the order work moves through it. The one bordered in coral is the only
          writer.
        </p>

        {ORDER.map((stage) => {
          const inStage = TOOLS.filter((t) => t.stage === stage && t.integrated)
          if (!inStage.length) return null
          return (
            <div className="flowstage" key={stage}>
              <p className="mono" style={{ margin: '0 0 0.7rem' }}>
                {STAGE_META[stage].label} — {STAGE_META[stage].blurb}
              </p>
              <div className="stack">
                {inStage.map((t) => (
                  <div
                    key={t.slug}
                    className={t.writesToLiveSite ? 'flownode is-writer' : 'flownode'}
                  >
                    <div className="spread">
                      <strong>{t.name}</strong>
                      {t.writesToLiveSite ? (
                        <Badge tone="signal">The only writer</Badge>
                      ) : (
                        <span className="tiny muted">reads only</span>
                      )}
                    </div>
                    <p className="small muted" style={{ margin: '0.35rem 0 0.6rem' }}>
                      {t.oneLine}
                    </p>
                    {t.reads.map((r) => {
                      const src = toolBySlug(r)
                      return (
                        <p key={r} className="arrowline" style={{ margin: 0 }}>
                          <span className="tag">reads</span>
                          {src ? <Link href={`/console/tools/${src.slug}`}>{src.name}</Link> : r}
                        </p>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </section>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">The six handoffs</h2>
        <p className="muted" style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          Each one is a place where the two programmes now touch. These are the joins that did not
          exist when they were separate.
        </p>

        <div className="stack">
          {HANDOFFS.map((h) => (
            <div className="card" key={h.n}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '64px minmax(0, 1fr)',
                  gap: '1.2rem',
                  alignItems: 'start',
                }}
              >
                <span className="display display-m in-blue" style={{ opacity: 0.6 }}>
                  {h.n}
                </span>
                <div>
                  <p className="arrowline" style={{ margin: '0 0 0.5rem', flexWrap: 'wrap' }}>
                    <strong style={{ color: 'var(--fg)' }}>{h.from}</strong>
                    <span aria-hidden>→</span>
                    <strong style={{ color: 'var(--fg)' }}>{h.to}</strong>
                  </p>
                  <p className="mono" style={{ margin: '0 0 0.5rem' }}>
                    {h.what}
                  </p>
                  <p className="small" style={{ margin: 0, color: 'var(--kr-limestone-200)' }}>
                    {h.why}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">The approval chain, in one line</h2>
        <div
          className="card is-tint"
          style={{ marginTop: '1.1rem', display: 'flex', flexWrap: 'wrap', gap: '0.8rem', alignItems: 'center' }}
        >
          {[
            [DEPARTMENT_META.marketing.label, 'drafts'],
            [DEPARTMENT_META.slm.label, 'approves'],
            ['RankForge', 'publishes'],
            ['RankForge', 'measures at 14 days'],
          ].map(([who, verb], i, arr) => (
            <span key={`${who}-${verb}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.8rem' }}>
              <span>
                <strong>{who}</strong>{' '}
                <span className="muted small">{verb}</span>
              </span>
              {i < arr.length - 1 ? <span aria-hidden className="muted">→</span> : null}
            </span>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: '1rem', maxWidth: '74ch' }}>
          You are signed in as {DEPARTMENT_META[s.department].label}
          {s.department === 'marketing'
            ? ', so you occupy the first step: you can draft, and you cannot release.'
            : s.department === 'slm'
              ? ', so you occupy the gate: you can draft and you can release what others drafted.'
              : s.department === 'security'
                ? '. You sit outside this chain entirely and can read every step of it after the fact.'
                : s.department === 'finance'
                  ? '. You see what the chain cost, not what it said.'
                  : s.department === 'leadership'
                    ? ', so you can release across service lines when an owner is unavailable.'
                    : '. Administration grants access to this chain without standing inside it.'}
        </p>
      </section>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">What was deliberately left out</h2>
        <div className="grid g2" style={{ marginTop: '1.1rem' }}>
          {TOOLS.filter((t) => !t.integrated).map((t) => (
            <div className="card" key={t.slug}>
              <p style={{ margin: 0, fontWeight: 600 }}>{t.name}</p>
              <p className="small muted" style={{ margin: '0.4rem 0 0' }}>
                {t.honest}
              </p>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: '1.1rem', maxWidth: '74ch' }}>
          Integrating everything would have been the easier story to tell. Both of these are more
          useful, and safer, standing where they are: one must never reach real data, the other
          must never ask for a login.
        </p>
      </section>
    </>
  )
}
