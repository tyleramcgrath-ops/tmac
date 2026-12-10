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


// Deliberately plain. This app vendors its analysis engine (lib/*.ts) and uses
// hand-written CSS, so there is no transpile, alias or PostCSS pipeline to
// drift out of sync with the root app.
const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }]
  },
  reactStrictMode: true,
}

export default nextConfig
