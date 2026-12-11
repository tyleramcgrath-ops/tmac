import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Eyebrow, Badge } from '@/components/brand'
import { requireSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { can, DEPARTMENT_META } from '@/lib/rbac'
import { TOOLS, toolBySlug, STAGE_META, STATUS_META } from '@/lib/catalog'

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }))
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const tool = toolBySlug(slug)
  if (!tool) notFound()

  const s = await requireSession(`/console/tools/${slug}`)
  const d = s.department

  // The server check. Hiding the card on the index page is presentation;
  // this is the control that actually holds when somebody types the URL.
  if (!tool.seenBy.includes(d) || !can(d, tool.needs)) {
    redirect(`/console/denied?need=${tool.needs}&tool=${slug}`)
  }

  const feeds = TOOLS.filter((t) => t.reads.includes(tool.slug))
  const readsTools = tool.reads
    .map((r) => toolBySlug(r))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
  const readsExternal = tool.reads.filter((r) => !toolBySlug(r))

  return (
    <>
      <p className="small" style={{ marginBottom: '1.2rem' }}>
        <Link href="/console/tools" className="muted">
          ← All tools
        </Link>
      </p>

      <div className="spread" style={{ alignItems: 'flex-start' }}>
        <div>
          <Eyebrow>
            {STAGE_META[tool.stage].label} · {tool.owner === 'intelligence' ? 'KR Intelligence' : 'Search programme'}
          </Eyebrow>
          <h1 className="display display-l">{tool.name}</h1>
        </div>
        <Badge tone={STATUS_META[tool.status].tone as 'brand' | 'olive' | 'signal'}>
          {STATUS_META[tool.status].label}
        </Badge>
      </div>

      <p className="lede" style={{ marginTop: '1rem' }}>
        {tool.oneLine}
      </p>

      {tool.honest ? (
        <p className="notice" style={{ marginTop: '1.2rem', maxWidth: '72ch' }}>
          {tool.honest}
        </p>
      ) : null}

      {tool.url ? (
        <p style={{ marginTop: '1.6rem' }}>
          <a className="btn btn-primary" href={tool.url} target="_blank" rel="noreferrer">
            Open {tool.name} <span aria-hidden>↗</span>
          </a>
        </p>
      ) : (
        <p className="small muted" style={{ marginTop: '1.6rem' }}>
          Lives inside this console rather than at its own address.
        </p>
      )}

      <hr className="rule" />

      <section>
        <h2 className="display display-m">What it does</h2>
        <ul className="ticks" style={{ marginTop: '1rem', maxWidth: '76ch' }}>
          {tool.what.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </section>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">What it reads and writes</h2>
        <div className="grid g2" style={{ marginTop: '1.1rem' }}>
          <div className="card">
            <p className="mono" style={{ margin: '0 0 0.7rem' }}>
              Reads from
            </p>
            {readsTools.map((t) => (
              <p key={t.slug} className="arrowline" style={{ margin: 0 }}>
                <span className="tag">in</span>
                <Link href={`/console/tools/${t.slug}`}>{t.name}</Link>
              </p>
            ))}
            {readsExternal.map((r) => (
              <p key={r} className="arrowline" style={{ margin: 0 }}>
                <span className="tag">ext</span>
                {r}
              </p>
            ))}
          </div>

          <div className={tool.writesToLiveSite ? 'card flownode is-writer' : 'card'}>
            <p className="mono" style={{ margin: '0 0 0.7rem' }}>
              Writes
            </p>
            {tool.writes.map((w) => (
              <p key={w} className="arrowline" style={{ margin: 0 }}>
                <span className="tag">out</span>
                {w}
              </p>
            ))}
            {tool.writesToLiveSite ? (
              <p className="small" style={{ margin: '0.9rem 0 0', color: 'var(--signal-text)' }}>
                This is the one tool in the system that writes to a live client site. Every write
                is captured before and read back after, and reverses in one click.
              </p>
            ) : null}
          </div>
        </div>

        {feeds.length ? (
          <p className="small muted" style={{ marginTop: '1.1rem' }}>
            Downstream, this feeds{' '}
            {feeds.map((f, i) => (
              <span key={f.slug}>
                {i > 0 ? (i === feeds.length - 1 ? ' and ' : ', ') : ''}
                <Link href={`/console/tools/${f.slug}`}>{f.name}</Link>
              </span>
            ))}
            .
          </p>
        ) : null}
      </section>

      <hr className="rule" />

      <section>
        <h2 className="display display-m">Who can open this</h2>
        <div className="row" style={{ marginTop: '1rem' }}>
          {tool.seenBy.map((dep) => (
            <Badge key={dep} tone={dep === d ? 'brand' : 'quiet'}>
              {DEPARTMENT_META[dep].label}
              {dep === d ? ' · you' : ''}
            </Badge>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: '1rem', maxWidth: '72ch' }}>
          Opening it also requires the <strong>{tool.needs}</strong> capability.{' '}
          <Link href="/console/access">See the full matrix</Link>.
        </p>
      </section>
    </>
  )
}
