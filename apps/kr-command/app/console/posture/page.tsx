import { requireCapability } from '@/lib/session'
import { POSTURE } from '@/lib/demo-data'
import { TOOLS } from '@/lib/catalog'
import { Eyebrow, Badge } from '@/components/brand'

export const metadata = { title: 'Security posture · KR Intelligence' }

export default async function PosturePage() {
  await requireCapability('posture.read')
  const writers = TOOLS.filter((t) => t.writesToLiveSite)

  return (
    <div className="stack">
      <div>
        <Eyebrow tone="signal">Oversight</Eyebrow>
        <h1 className="display display-l">Security <span className="in-blue">posture</span></h1>
        <p className="lede">
          Written for the person whose job is to ask what could go wrong. Each claim below says what the control is
          and where it sits, and the last one says what this build does not have yet.
        </p>
      </div>

      <div className="card is-tint">
        <h2 className="display display-m">The one sentence that matters</h2>
        <div className="rule" />
        <p className="lede">
          Exactly {writers.length === 1 ? 'one component' : `${writers.length} components`} in this system can write
          to a live client site &mdash; {writers.map((w) => w.name).join(', ')} &mdash; and no human department holds
          the capability to make it do so unprompted.
        </p>
      </div>

      <div className="grid g2">
        {POSTURE.map((p) => (
          <div key={p.claim} className="card">
            <Badge tone={p.tone}>{p.tone === 'signal' ? 'known gap' : p.tone === 'olive' ? 'boundary' : 'control'}</Badge>
            <h2 className="display display-m" style={{ marginTop: '.7rem' }}>{p.claim}</h2>
            <div className="rule" />
            <p className="small">{p.detail}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="display display-m">Where each control lives</h2>
        <p className="small muted">So a reviewer can go and read it rather than take this page&#8217;s word.</p>
        <div className="rule" />
        <div className="table-wrap">
          <table className="matrix">
            <thead><tr><th>Control</th><th>Enforced in</th></tr></thead>
            <tbody>
              <tr><td>Password hashing (PBKDF2-SHA256, 210,000 iterations)</td><td className="mono small">lib/crypto.ts</td></tr>
              <tr><td>Session signing and verification (HMAC-SHA256)</td><td className="mono small">lib/crypto.ts, lib/session.ts</td></tr>
              <tr><td>Refusal to run without a session secret</td><td className="mono small">lib/session.ts</td></tr>
              <tr><td>Department &rarr; capability map</td><td className="mono small">lib/rbac.ts</td></tr>
              <tr><td>Per-page capability check</td><td className="mono small">requireCapability() in each page</td></tr>
              <tr><td>Account-enumeration defence, open-redirect defence</td><td className="mono small">app/login/actions.ts</td></tr>
              <tr><td>Response headers and content policy</td><td className="mono small">vercel.json</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="notice">
        <strong>How to test the boundary yourself.</strong> Sign in as Finance and type the address of this page.
        You will be refused by the server, with the missing capability named, and the page will never render or read
        its data. The sidebar hiding the link is a convenience; the refusal is the control.
      </div>
    </div>
  )
}
