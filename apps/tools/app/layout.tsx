import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Free SEO Tools — Tyler McGrath', template: '%s — Free SEO Tools' },
  description:
    'Five free SEO tools that read your live page: a full audit, keyword placement, AI search readiness, a Google snippet preview and a structured-data check. No sign-up.',
  robots: { index: true, follow: true },
}

const NAV = [
  ['/seo-audit', 'SEO audit'],
  ['/keyword-check', 'Keyword check'],
  ['/ai-readiness', 'AI readiness'],
  ['/serp-preview', 'Snippet preview'],
  ['/schema-check', 'Schema check'],
]

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="wrap">
            <Link href="/" className="brand">Tyler McGrath <span>/ tools</span></Link>
            <nav className="nav">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer>
          <div className="wrap small">
            <span>Free SEO tools by Tyler McGrath.</span>
            <span>Every result is read from your live page — nothing is estimated.</span>
          </div>
        </footer>
      </body>
    </html>
  )
}
