import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: 'SEO Competitor Intelligence — Kaufman Rossin',
  description: 'Compare your page against the top 10 Google organic results for any keyword.',
}

const NAV_LINKS = [
  { href: '/', label: 'New Analysis' },
  { href: '/reports', label: 'Report History' },
  { href: '/settings', label: 'Settings' },
]

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Museo is licensed; these are the same web fallbacks Daily Vision
            loads, so the two screens read as one brand. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@400;600;700;800&family=Source+Sans+3:wght@300;400;600;700&display=swap"
        />
      </head>
      <body>
        {/* Midnight Blue bar under an Apple Green rule — the Daily Vision topbar. */}
        <header className="sticky top-0 z-20 border-b-[3px] border-kr-green bg-kr-navy">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-white/10 font-display text-sm font-bold text-white">
                KR
              </span>
              <span className="hidden h-7 w-px bg-white/20 sm:block" />
              <span className="font-display text-base font-bold tracking-tight text-white">
                SEO Competitor <span className="text-kr-green">Intelligence</span>
              </span>
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="border-b-2 border-transparent px-3 py-2 text-xs font-bold tracking-widest text-white/70 uppercase transition hover:border-kr-green hover:text-kr-green"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-8 text-center text-xs text-kr-slate sm:px-6">
          Kaufman Rossin · SEO Competitor Intelligence — SERP data via SerpAPI · Speed via Google
          PageSpeed Insights · Backlinks via DataForSEO
        </footer>
      </body>
    </html>
  )
}
