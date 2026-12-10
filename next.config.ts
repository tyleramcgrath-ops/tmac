import type { NextConfig } from "next";
import path from "node:path";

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
  // Photo uploads are resized in the browser first, so a few MB is plenty.
  // Builds run on shared hosting (SiteGround), so they use one CPU and no
  // worker threads to stay within its memory limit. They also use webpack
  // (package.json): Turbopack starts helper processes that open a local
  // port, which shared hosting doesn't allow.
  experimental: { serverActions: { bodySizeLimit: '4mb' }, cpus: 1, workerThreads: false },
  // Types are checked before every change ships (npx tsc --noEmit), so the
  // build skips that step and its memory.
  typescript: { ignoreBuildErrors: true },
  // Native renderer Sofie uses to look at the logos she designs.
  serverExternalPackages: ['@resvg/resvg-js'],
  turbopack: {
    root: path.join(__dirname),
  },
  // The birthday launch became early access (September 2026). Old links
  // in posts and texts still land somewhere useful.
  async redirects() {
    return [{ source: '/birthday', destination: '/early', permanent: false }]
  },
  images: {
    // Photos in the marketing pages' example sites. Unsplash resizes them and
    // serves AVIF/WebP itself (lib/image-loader.ts), so Vercel's metered image
    // optimization isn't needed.
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
  },
};

export default nextConfig;
