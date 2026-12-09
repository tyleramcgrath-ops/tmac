// The canonical origin for robots.txt and the sitemap.
//
// Vercel sets VERCEL_PROJECT_PRODUCTION_URL to the project's production
// domain, which stays correct after a custom domain is attached. Falling back
// to the per-deployment VERCEL_URL would put a preview hostname in the
// sitemap, so the literal default is used instead when neither is set.
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL
  if (explicit) return explicit.replace(/\/$/, '')
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (prod) return `https://${prod}`
  return 'http://localhost:3000'
}
