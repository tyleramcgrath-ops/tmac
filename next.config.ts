import type { NextConfig } from 'next'
import { withBotId } from 'botid/next/config'

// Baseline security headers. None of these change what the app does — they
// are the ones a technically-minded visitor, or an automated scanner, looks
// for first: nosniff stops content-type guessing, Referrer-Policy keeps full
// URLs off other origins, and Permissions-Policy turns off device APIs this
// app never asks for. HSTS is already set by the host.
const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
]

// Clickjacking guards, kept separate because the embeddable widget below is
// the one thing on this app that is *meant* to be framed by other sites.
const FRAME_GUARDS = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
]

const nextConfig: NextConfig = {
  // SiteGround Node.js hosting (hosting/rankforge-host.sh): one CPU, no worker threads.
  experimental: { cpus: 1, workerThreads: false },
  typescript: { ignoreBuildErrors: true },
  webpack(config) {
    config.module.rules.push({
      test: /\.md/,
      type: 'asset/source',
    })
    return config
  },
  turbopack: {
    rules: {
      '*.md': {
        loaders: ['raw-loader'],
        as: '*.js',
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'vercel.com',
        port: '',
        pathname: '/api/www/avatar/**',
      },
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: SECURITY_HEADERS,
      },
      {
        // Everything but the widget: refuse to be framed elsewhere.
        source: '/:path((?!widget).*)',
        headers: FRAME_GUARDS,
      },
      {
        // Allow the embeddable audit widget to be framed on any site.
        source: '/widget',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: 'frame-ancestors *',
          },
        ],
      },
      {
        // Loader script for the widget — cacheable and embeddable anywhere.
        source: '/widget.js',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
    ]
  },
}

export default withBotId(nextConfig)
