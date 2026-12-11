import Link from 'next/link'
import { Eyebrow, Badge } from '@/components/brand'
import { requireSession } from '@/lib/session'
import {
  DEPARTMENTS,
  DEPARTMENT_META,
  CAPABILITY_META,
  MATRIX,
  can,
  departmentsWith,
  type Capability,
} from '@/lib/rbac'
import { TOOLS } from '@/lib/catalog'

export const metadata = { title: 'Who sees what · KR Intelligence Command' }

const ALL_CAPS = Object.keys(CAPABILITY_META) as Capability[]

export default async function AccessPage() {
  const s = await requireSession('/console/access')
  const me = s.department

  return (
    <>
      <Eyebrow tone="olive">Access control</Eyebrow>
      <h1 className="display display-l">
        Who sees what,
        <br />
        <span className="in-blue">in one table</span>
      </h1>
      <p className="lede" style={{ marginTop: '1rem' }}>
        This table is not a description of the policy. It is rendered directly from the constant
        the server checks on every request, so it cannot drift away from what is actually
        enforced. Your department is highlighted.
      </p>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">Capabilities by department</h2>
        <div className="table-wrap" style={{ marginTop: '1.2rem' }}>
          <table className="matrix">
            <thead>
              <tr>
                <th>Capability</th>
                {DEPARTMENTS.map((d) => (
                  <th key={d} className="center" style={d === me ? { color: 'var(--brand-text)' } : undefined}>
                    {DEPARTMENT_META[d].label}
                    {d === me ? ' ·' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ALL_CAPS.map((c) => (
                <tr key={c}>
                  <td>
                    <strong>{CAPABILITY_META[c].label}</strong>
                    <br />
                    <span className="small muted">{CAPABILITY_META[c].detail}</span>
                  </td>
                  {DEPARTMENTS.map((d) => (
                    <td
                      key={d}
                      className="center"
                      style={d === me ? { background: 'var(--brand-soft)' } : undefined}
                    >
                      {can(d, c) ? (
                        <span className="yes" aria-label="granted">
                          ●
                        </span>
                      ) : (
                        <span className="no" aria-label="not granted">
                          ·
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid g2" style={{ marginTop: '1.4rem' }}>
          <div className="card">
            <p className="mono" style={{ margin: '0 0 0.6rem' }}>
              Read the empty row
            </p>
            <p className="small" style={{ margin: 0, color: 'var(--kr-limestone-200)' }}>
              <strong>Publish to a live site</strong> is granted to no department at all. It is held
              only by the RankForge service account, which acts on an approval and cannot be
              invoked by a person signing in here. A human can start a change and a human can
              release it; no human pushes it.
            </p>
          </div>
          <div className="card">
            <p className="mono" style={{ margin: '0 0 0.6rem' }}>
              Read the two asymmetries
            </p>
            <p className="small" style={{ margin: 0, color: 'var(--kr-limestone-200)' }}>
              Security reads everything and changes nothing. Administration grants access and reads
              no intelligence. Neither can quietly act on what it can reach, which is the property
              that makes both roles safe to hand out.
            </p>
          </div>
        </div>
      </section>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">Tool visibility</h2>
        <p className="muted" style={{ marginTop: '0.5rem', marginBottom: '1.2rem' }}>
          Which departments can open each tool, and which capability the server demands.
        </p>
        <div className="table-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th>Tool</th>
                <th>Requires</th>
                {DEPARTMENTS.map((d) => (
                  <th key={d} className="center" style={d === me ? { color: 'var(--brand-text)' } : undefined}>
                    {DEPARTMENT_META[d].label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TOOLS.map((t) => (
                <tr key={t.slug}>
                  <td>
                    <strong>{t.name}</strong>
                    {t.writesToLiveSite ? (
                      <>
                        <br />
                        <span className="tiny" style={{ color: 'var(--signal-text)' }}>
                          writes to live sites
                        </span>
                      </>
                    ) : null}
                  </td>
                  <td>
                    <span className="mono">{t.needs}</span>
                  </td>
                  {DEPARTMENTS.map((d) => (
                    <td
                      key={d}
                      className="center"
                      style={d === me ? { background: 'var(--brand-soft)' } : undefined}
                    >
                      {t.seenBy.includes(d) && can(d, t.needs) ? (
                        <span className="yes">●</span>
                      ) : (
                        <span className="no">·</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">Your department</h2>
        <div className="card is-tint" style={{ marginTop: '1.1rem' }}>
          <div className="spread">
            <strong style={{ fontSize: '1.1rem' }}>{DEPARTMENT_META[me].label}</strong>
            <Badge tone="brand">{MATRIX[me].length} capabilities</Badge>
          </div>
          <p className="small" style={{ margin: '0.6rem 0 1rem', color: 'var(--kr-limestone-200)' }}>
            {DEPARTMENT_META[me].blurb}
          </p>
          <div className="row">
            {MATRIX[me].map((c) => (
              <Badge key={c} tone="quiet">
                {CAPABILITY_META[c].label}
              </Badge>
            ))}
          </div>
        </div>

        <p className="small muted" style={{ marginTop: '1.2rem', maxWidth: '74ch' }}>
          To try the boundary: open a tool another department holds and you will get a refusal
          page served by the server, not a hidden link.{' '}
          <Link href="/console/tools">Back to the tools</Link>.
        </p>
      </section>
    </>
  )
}
