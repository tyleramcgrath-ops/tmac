import type { NextConfig } from 'next'

// Deliberately plain. This app vendors its analysis engine (lib/*.ts) and uses
// hand-written CSS, so there is no transpile, alias or PostCSS pipeline to
// drift out of sync with the root app.
const nextConfig: NextConfig = {
  reactStrictMode: true,
}

export default nextConfig
