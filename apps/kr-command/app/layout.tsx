import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'KR Intelligence · Command',
  description:
    'One console for competitor intelligence, search visibility and AI citation — with the flow, the approvals and the access boundaries made explicit.',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="grid-bg" />
        <div className="glow" />
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
