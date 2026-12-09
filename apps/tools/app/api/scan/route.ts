// One scan, five tools.
//
// Every tool on this site is a different reading of the SAME page fetch: the
// audit shows the fixes, the keyword tool shows placement, the snippet tool
// shows the title and description, and so on. Fetching once and slicing the
// result keeps the tools consistent with each other (they can never disagree
// about a page) and means a visitor waits for one request, not five.
//
// Nothing here needs an API key. The page is fetched directly, analysed with
// the vendored engine in ../../lib, and scored. A tool that cannot be computed
// says so rather than returning a plausible number.

import {
  buildFixes,
  extractSignals,
  fetchHtml,
  keywordUsage,
  normalizeUrl,
  overallScore,
  scoreAiReadiness,
  scoreContent,
  scoreIntent,
  scoreSchema,
  scoreTechnical,
  type FixItem,
  type KeywordUsage,
  type Signals,
} from '../../../lib/analyze'
import { isSafeFetchTarget } from '../../../lib/url-guard'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

export interface ScanResponse {
  url: string
  finalUrl: string
  fetchedAt: string
  status: number
  /** How the page was reached. 'googlebot' means the site refused a normal
   *  browser request and we retried as Googlebot — worth surfacing, because a
   *  site that blocks browsers is itself a finding. */
  via: string
  overall: number
  categories: { key: string; label: string; score: number }[]
  page: {
    title: string
    titleLength: number
    metaDescription: string
    metaDescriptionLength: number
    canonical: string
    lang: string
    h1: string[]
    h2: string[]
    wordCount: number
    images: number
    imagesMissingAlt: number
    internalLinks: number
    externalLinks: number
    schemaTypes: string[]
    localBusinessMissingFields: string[] | null
    https: boolean
    indexable: boolean
    hasViewport: boolean
    hasFaq: boolean
    hasOpenGraph: boolean
    mixedContent: boolean
  }
  fixes: FixItem[]
  keyword: { usage: KeywordUsage; intentScore: number } | null
}

function toPage(s: Signals): ScanResponse['page'] {
  return {
    title: s.title,
    titleLength: s.titleLength,
    metaDescription: s.metaDescription,
    metaDescriptionLength: s.metaDescriptionLength,
    canonical: s.canonical,
    lang: s.lang,
    h1: s.h1,
    h2: s.h2,
    wordCount: s.wordCount,
    images: s.images,
    imagesMissingAlt: s.imagesMissingAlt,
    internalLinks: s.internalLinks,
    externalLinks: s.externalLinks,
    schemaTypes: s.schemaTypes,
    // Absent (no LocalBusiness node at all) and empty (one with nothing
    // missing) are different answers; null keeps them apart.
    localBusinessMissingFields: s.localBusinessMissingFields ?? null,
    https: s.https,
    indexable: s.indexable,
    hasViewport: s.hasViewport,
    hasFaq: s.hasFaq,
    hasOpenGraph: s.hasOpenGraph,
    mixedContent: s.mixedContent,
  }
}

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status })
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>

  const raw = String(body.url ?? '').trim()
  if (!raw) return bad('Enter a URL to scan.')
  const url = normalizeUrl(raw)
  if (!url) return bad('That does not look like a valid web address.')

  // Same SSRF guard the main app uses: no private ranges, no link-local, no
  // internal names. A public tool that will fetch any URL a stranger types is
  // a server-side request forgery waiting to happen.
  const safe = await isSafeFetchTarget(url)
  if (!safe.ok) return bad(safe.reason ?? 'That URL cannot be fetched.')

  const keywordRaw = String(body.keyword ?? '').trim().slice(0, 120)

  let fetched
  try {
    fetched = await fetchHtml(url)
  } catch {
    return bad('Could not reach that page. Check the address and try again.', 502)
  }

  if (!fetched.html) {
    return bad(
      fetched.status > 0
        ? `The site returned HTTP ${fetched.status} and no page content.`
        : 'The site did not respond. It may be down, or blocking automated requests.',
      502
    )
  }

  const signals = extractSignals(fetched.html, fetched.finalUrl, fetched.status)
  const usage = keywordRaw ? keywordUsage(signals, keywordRaw) : null
  const fixes = buildFixes(signals, usage)

  const technical = scoreTechnical(fixes)
  const content = scoreContent(signals)
  const schema = scoreSchema(signals)
  const ai = scoreAiReadiness(signals)

  const payload: ScanResponse = {
    url,
    finalUrl: fetched.finalUrl,
    fetchedAt: new Date().toISOString(),
    status: fetched.status,
    via: fetched.via,
    overall: overallScore({ technical, content, schema, ai }),
    categories: [
      { key: 'technical', label: 'Technical SEO', score: technical },
      { key: 'content', label: 'Content', score: content },
      { key: 'schema', label: 'Structured data', score: schema },
      { key: 'ai', label: 'AI search readiness', score: ai },
    ],
    page: toPage(signals),
    fixes,
    keyword: usage ? { usage, intentScore: scoreIntent(usage) } : null,
  }

  return Response.json(payload)
}
