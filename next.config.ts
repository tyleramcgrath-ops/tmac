import type { NextConfig } from 'next'

// Baseline security headers. None of these change what the app does — they
// are the ones a technically-minded visitor, or an automated scanner, looks
// for first: nosniff stops content-type guessing, Referrer-Policy keeps full
// URLs off other origins, Permissions-Policy turns off device APIs this app
// never asks for, and the two framing headers stop the site being embedded in
// someone else's page. HSTS is already set by the host.
const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
]


const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }]
  },
  serverExternalPackages: ['pdfkit', 'pg'],
  // Hosted on SiteGround's Node.js hosting, like LawMatchNow: builds use one
  // CPU and no worker threads to stay inside shared hosting's memory and
  // process limits. Types are checked in CI (type-check), so the build skips
  // that step.
  experimental: { cpus: 1, workerThreads: false },
  typescript: { ignoreBuildErrors: true },
}

export default nextConfig
