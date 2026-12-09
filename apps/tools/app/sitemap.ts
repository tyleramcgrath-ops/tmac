import type { MetadataRoute } from 'next'
import { siteUrl } from './site'

const PATHS = ['', '/seo-audit', '/keyword-check', '/ai-readiness', '/serp-preview', '/schema-check']

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  const lastModified = new Date()
  return PATHS.map((p) => ({
    url: `${base}${p}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: p === '' ? 1 : 0.8,
  }))
}
