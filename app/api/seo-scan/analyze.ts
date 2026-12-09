import { isSafeFetchTarget } from './url-guard'
import { assessPageValidity } from './page-validity'
import {
  getRenderProxy,
  classifyNetworkError,
  type RenderProxy,
  type ProxiedPage,
} from './render-proxy'
// Reusable on-page SEO analysis used by /api/seo-scan.
//
// Pure functions over fetched HTML so the same extractor powers both the user's
// page and (when a SERP key is configured) competitor pages. Scoring follows the
// seo-intel pipeline's methodology — same category weights and penalty model.

export type Severity = 'critical' | 'warning' | 'info'

export interface FixItem {
  severity: Severity
  category: string
  title: string
}

export interface CategoryScore {
  key: string
  label: string
  score: number
  detail?: string
}

export interface Signals {
  status: number
  finalUrl: string
  title: string
  titleLength: number
  metaDescription: string
  metaDescriptionLength: number
  canonical: string
  noindex: boolean
  hasViewport: boolean
  lang: string
  h1: string[]
  h2: string[]
  h1Count: number
  h2Count: number
  wordCount: number
  first100Words: string
  bodyText: string
  images: number
  imagesMissingAlt: number
  imagesMissingLazyLoad: number
  internalLinks: number
  externalLinks: number
  schemaTypes: string[]
  // Present only when a LocalBusiness (or subtype) JSON-LD node was found:
  // the NAP (name/address/telephone) fields it is missing. Absent entirely
  // when no LocalBusiness node exists — never a guess about intent.
  localBusinessMissingFields?: string[]
  https: boolean
  mixedContent: boolean
  hasOpenGraph: boolean
  hasFaq: boolean
  indexable: boolean
}

export interface KeywordUsage {
  keyword: string
  inTitle: boolean
  inH1: boolean
  inH2s: boolean
  inMetaDescription: boolean
  inFirst100Words: boolean
  inUrl: boolean
  density: number
}

export const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)))

// ─── Extraction ───────────────────────────────────────────────────────────────

export function extractSignals(
  html: string,
  finalUrl: string,
  status: number
): Signals {
  const head = sliceTag(html, 'head') ?? html

  const title = decode(matchTag(head, 'title'))
  const metaDescription = metaContent(head, 'name', 'description')
  const canonical = linkHref(head, 'canonical')
  const robots = metaContent(head, 'name', 'robots').toLowerCase()
  const noindex = /noindex/.test(robots)
  const hasViewport = !!metaContent(head, 'name', 'viewport')
  const lang = attrOf(html, 'html', 'lang')

  const h1 = collectTagTexts(html, 'h1')
  const h2 = collectTagTexts(html, 'h2')

  const hasOpenGraph = /property=["']og:/i.test(head)
  const schemaTypes = extractSchemaTypes(html)
  const localBusinessMissingFields = extractLocalBusinessMissingFields(html)
  const { internal, external } = countLinks(html, finalUrl)

  const imgTags = html.match(/<img\b[^>]*>/gi) || []
  const images = imgTags.length
  const imagesMissingAlt = imgTags.filter(
    (t) => !/\balt\s*=\s*["'][^"']*\S[^"']*["']/i.test(t)
  ).length
  // A missing `loading` attribute means the browser eagerly fetches every
  // image on the page regardless of viewport position — a real, common
  // contributor to poor LCP/CLS. Below-the-fold images should be
  // `loading="lazy"`; the FIRST image (likely the LCP candidate) is
  // deliberately excluded from this count, matching the safe auto-fix
  // (content-fix.ts) which never lazy-loads it.
  const imagesMissingLazyLoad = imgTags
    .slice(1)
    .filter((t) => !/\bloading\s*=\s*["']lazy["']/i.test(t)).length

  const bodyText = textOf(sliceTag(html, 'body') ?? html)
  const words = bodyText ? bodyText.split(/\s+/).filter(Boolean) : []
  const wordCount = words.length
  const first100Words = words.slice(0, 100).join(' ')

  const hasFaq =
    schemaTypes.includes('FAQPage') ||
    /frequently asked questions/i.test(bodyText)

  const https = finalUrl.startsWith('https://')
  // Mixed content is an INSECURE SUB-RESOURCE loaded into an HTTPS page —
  // img/script/iframe/audio/video `src`, or a stylesheet `<link rel=stylesheet
  // href>`. A navigational <a href="http://…"> is a link to an http page, NOT
  // mixed content. Matching bare `href` (the Phase B FP-1 bug) flagged ordinary
  // outbound links as a critical issue, so it is excluded here.
  const mixedContent =
    https &&
    (/<(?:img|script|iframe|audio|video|source|embed|track)\b[^>]*\bsrc=["']http:\/\//i.test(html) ||
      /<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']http:\/\//i.test(html) ||
      /<link\b[^>]*\bhref=["']http:\/\/[^"']*["'][^>]*\brel=["']stylesheet["']/i.test(html))
  const indexable = status === 200 && !noindex

  return {
    status,
    finalUrl,
    title,
    titleLength: title.length,
    metaDescription,
    metaDescriptionLength: metaDescription.length,
    canonical,
    noindex,
    hasViewport,
    lang,
    h1,
    h2,
    h1Count: h1.length,
    h2Count: h2.length,
    wordCount,
    first100Words,
    bodyText,
    images,
    imagesMissingAlt,
    imagesMissingLazyLoad,
    internalLinks: internal,
    externalLinks: external,
    schemaTypes,
    localBusinessMissingFields,
    https,
    mixedContent,
    hasOpenGraph,
    hasFaq,
    indexable,
  }
}

// ─── Keyword intent (keyless, from the page) ───────────────────────────────────

export function keywordUsage(s: Signals, keyword: string): KeywordUsage {
  const kw = keyword.trim().toLowerCase()
  const has = (t: string) => !!kw && t.toLowerCase().includes(kw)
  let path = ''
  try {
    path = new URL(s.finalUrl).pathname.replace(/[-_/]+/g, ' ').toLowerCase()
  } catch {
    /* noop */
  }
  // density: occurrences of the phrase relative to total words
  let occurrences = 0
  if (kw) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    occurrences = (s.bodyText.toLowerCase().match(new RegExp(escaped, 'g')) || [])
      .length
  }
  const density = s.wordCount ? (occurrences * kw.split(/\s+/).length * 100) / s.wordCount : 0

  return {
    keyword,
    inTitle: has(s.title),
    inH1: s.h1.some(has),
    inH2s: s.h2.some(has),
    inMetaDescription: has(s.metaDescription),
    inFirst100Words: has(s.first100Words),
    inUrl: !!kw && path.includes(kw),
    density: Math.round(density * 100) / 100,
  }
}

// ─── Fix list ───────────────────────────────────────────────────────────────

export function buildFixes(s: Signals, usage: KeywordUsage | null): FixItem[] {
  const fixes: FixItem[] = []
  const add = (severity: Severity, category: string, title: string) =>
    fixes.push({ severity, category, title })

  if (!s.https) add('critical', 'Critical technical fixes', 'Serve the site over HTTPS')
  if (s.mixedContent)
    add('critical', 'Critical technical fixes', 'Fix mixed (http://) content on an HTTPS page')
  if (s.noindex)
    add('critical', 'Critical technical fixes', 'Page is set to noindex — remove it to allow ranking')
  if (!s.hasViewport)
    add('warning', 'Critical technical fixes', 'Add a responsive viewport meta tag for mobile')
  if (!s.canonical)
    add('warning', 'Critical technical fixes', 'Add a canonical URL to prevent duplicates')
  if (!s.lang) add('info', 'Critical technical fixes', 'Add a lang attribute to the <html> tag')

  if (!s.title) add('critical', 'Content gaps', 'Add a <title> tag')
  else if (s.titleLength < 30 || s.titleLength > 60)
    add('warning', 'Content gaps', `Title is ${s.titleLength} chars — aim for 30–60`)
  if (!s.metaDescription) add('warning', 'Content gaps', 'Add a meta description')
  else if (s.metaDescriptionLength < 70 || s.metaDescriptionLength > 160)
    add('info', 'Content gaps', `Meta description is ${s.metaDescriptionLength} chars — aim for 70–160`)
  if (s.h1Count === 0) add('critical', 'Content gaps', 'Add an H1 heading')
  else if (s.h1Count > 1) add('warning', 'Content gaps', `Page has ${s.h1Count} H1s — use exactly one`)
  if (s.wordCount < 300)
    add('warning', 'Content gaps', `Thin content (${s.wordCount} words) — expand to 600+`)
  if (!s.hasOpenGraph) add('info', 'Content gaps', 'Add Open Graph tags for social sharing')

  if (s.schemaTypes.length === 0)
    add('warning', 'Schema opportunities', 'Add structured data (JSON-LD) — none found')
  if (!s.schemaTypes.includes('BreadcrumbList'))
    add('info', 'Schema opportunities', 'Add BreadcrumbList schema')
  if (!s.hasFaq)
    add('info', 'Schema opportunities', 'Add an FAQ section + FAQPage schema for AI visibility')

  if (s.internalLinks < 5)
    add('warning', 'Internal link targets', `Only ${s.internalLinks} internal links — add contextual links`)
  if (s.imagesMissingAlt > 0)
    add('info', 'Internal link targets', `${s.imagesMissingAlt} image(s) missing alt text`)

  // Keyword-intent driven fixes
  if (usage && usage.keyword) {
    if (!usage.inTitle) add('warning', 'Keyword targeting', `Add "${usage.keyword}" to the title tag`)
    if (!usage.inH1) add('warning', 'Keyword targeting', `Add "${usage.keyword}" to the H1`)
    if (!usage.inFirst100Words)
      add('info', 'Keyword targeting', `Mention "${usage.keyword}" in the opening 100 words`)
    if (!usage.inMetaDescription)
      add('info', 'Keyword targeting', `Add "${usage.keyword}" to the meta description`)
  }

  const rank: Record<Severity, number> = { critical: 0, warning: 1, info: 2 }
  fixes.sort((a, b) => rank[a.severity] - rank[b.severity])
  return fixes
}

// ─── Scoring (seo-intel methodology) ──────────────────────────────────────────

export function scoreTechnical(fixes: FixItem[]): number {
  const tech = fixes.filter((f) => f.category === 'Critical technical fixes')
  const critical = tech.filter((f) => f.severity === 'critical').length
  const warning = tech.filter((f) => f.severity === 'warning').length
  const info = tech.filter((f) => f.severity === 'info').length
  return clamp(100 - critical * 25 - warning * 8 - info * 3)
}

export function scoreContent(s: Signals): number {
  let score = 100
  if (!s.title) score -= 25
  else if (s.titleLength < 30 || s.titleLength > 60) score -= 8
  if (!s.metaDescription) score -= 12
  if (s.h1Count === 0) score -= 20
  else if (s.h1Count > 1) score -= 8
  if (s.wordCount < 300) score -= 25
  else if (s.wordCount < 600) score -= 10
  return clamp(score)
}

export function scoreSchema(s: Signals): number {
  let score = s.schemaTypes.length === 0 ? 20 : 70 + Math.min(s.schemaTypes.length * 5, 20)
  if (!s.schemaTypes.includes('BreadcrumbList')) score -= 8
  if (!s.hasFaq) score -= 8
  return clamp(score)
}

export function scoreAiReadiness(s: Signals): number {
  let score = 0
  if (s.hasFaq) score += 20
  if (s.schemaTypes.length > 0) score += 20
  if (s.hasOpenGraph) score += 10
  if (s.externalLinks > 0) score += 10
  if (s.wordCount >= 600) score += 20
  if (s.h2Count >= 2) score += 10
  if (s.indexable) score += 10
  return clamp(score)
}

// Single source of truth for the blended page/site score (Phase D.6 P3). The
// crawler and the single-page scan both call this instead of re-inlining the
// weighted formula, so the number can never drift between the two surfaces.
export interface CategoryScores {
  technical: number
  content: number
  schema: number
  ai: number
}
export function overallScore(s: CategoryScores): number {
  return clamp((s.technical * 30 + s.content * 30 + s.schema * 12 + s.ai * 16) / 88)
}

export function scoreIntent(usage: KeywordUsage): number {
  let score = 0
  if (usage.inTitle) score += 25
  if (usage.inH1) score += 20
  if (usage.inFirst100Words) score += 15
  if (usage.inMetaDescription) score += 10
  if (usage.inH2s) score += 10
  if (usage.inUrl) score += 10
  if (usage.density >= 0.3 && usage.density <= 3) score += 10
  return clamp(score)
}

// ─── Tiny HTML helpers (regex-based) ──────────────────────────────────────────

function sliceTag(html: string, tag: string): string | null {
  const m = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i').exec(html)
  return m ? m[1] : null
}
function matchTag(html: string, tag: string): string {
  const m = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i').exec(html)
  return m ? m[1].trim() : ''
}
function collectTagTexts(html: string, tag: string): string[] {
  const out: string[] = []
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'gi')
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const t = decode(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
    if (t) out.push(t)
  }
  return out
}
function metaContent(html: string, attr: string, value: string): string {
  const re = new RegExp(`<meta\\b[^>]*\\b${attr}\\s*=\\s*["']${value}["'][^>]*>`, 'i')
  const tag = re.exec(html)?.[0]
  if (!tag) return ''
  const c = /\bcontent\s*=\s*["']([^"']*)["']/i.exec(tag)
  return decode((c?.[1] ?? '').trim())
}
function linkHref(html: string, rel: string): string {
  const re = new RegExp(`<link\\b[^>]*\\brel\\s*=\\s*["']${rel}["'][^>]*>`, 'i')
  const tag = re.exec(html)?.[0]
  if (!tag) return ''
  const h = /\bhref\s*=\s*["']([^"']*)["']/i.exec(tag)
  return (h?.[1] ?? '').trim()
}
function attrOf(html: string, tag: string, attr: string): string {
  const re = new RegExp(`<${tag}\\b[^>]*\\b${attr}\\s*=\\s*["']([^"']*)["']`, 'i')
  return (re.exec(html)?.[1] ?? '').trim()
}
function extractSchemaTypes(html: string): string[] {
  const types = new Set<string>()
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    try {
      collectTypes(JSON.parse(m[1].trim()), types)
    } catch {
      /* ignore malformed JSON-LD */
    }
  }
  return [...types]
}
function collectTypes(node: unknown, out: Set<string>): void {
  if (Array.isArray(node)) return node.forEach((n) => collectTypes(n, out))
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>
    const t = obj['@type']
    if (typeof t === 'string') out.add(t)
    else if (Array.isArray(t)) t.forEach((x) => typeof x === 'string' && out.add(x))
    if (Array.isArray(obj['@graph'])) collectTypes(obj['@graph'], out)
  }
}

// NAP (name/address/telephone) completeness for a LocalBusiness node — the
// fields Google actually uses for local-pack eligibility. Scoped to the exact
// 'LocalBusiness' @type (matching PREFERRED_SCHEMA's mapping) rather than
// every schema.org subtype, so this only fires where we're sure the page
// intends to be a local-business listing. Returns undefined when no such
// node exists (nothing to say); an empty array means one was found and complete.
function extractLocalBusinessMissingFields(html: string): string[] | undefined {
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let m: RegExpExecArray | null
  let node: Record<string, unknown> | undefined
  while ((m = re.exec(html))) {
    let parsed: unknown
    try {
      parsed = JSON.parse(m[1].trim())
    } catch {
      continue
    }
    node = findLocalBusinessNode(parsed)
    if (node) break
  }
  if (!node) return undefined

  const missing: string[] = []
  const hasNonEmptyString = (v: unknown) => typeof v === 'string' && v.trim().length > 0
  if (!hasNonEmptyString(node.name)) missing.push('name')
  const addr = node.address
  const hasAddress =
    hasNonEmptyString(addr) ||
    (addr && typeof addr === 'object' && hasNonEmptyString((addr as Record<string, unknown>).streetAddress))
  if (!hasAddress) missing.push('address')
  if (!hasNonEmptyString(node.telephone)) missing.push('telephone')
  return missing
}

function findLocalBusinessNode(node: unknown): Record<string, unknown> | undefined {
  if (Array.isArray(node)) {
    for (const n of node) {
      const found = findLocalBusinessNode(n)
      if (found) return found
    }
    return undefined
  }
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>
    const t = obj['@type']
    const isLocalBusiness = t === 'LocalBusiness' || (Array.isArray(t) && t.includes('LocalBusiness'))
    if (isLocalBusiness) return obj
    if (Array.isArray(obj['@graph'])) return findLocalBusinessNode(obj['@graph'])
  }
  return undefined
}
// Distinct, same-host internal page URLs (for the multi-page crawler). Skips
// assets, anchors, and non-http(s) links; strips hashes; caps the result.
export function extractInternalLinks(html: string, baseUrl: string, cap = 80): string[] {
  let host = ''
  try {
    host = new URL(baseUrl).hostname.replace(/^www\./, '')
  } catch {
    return []
  }
  const seen = new Set<string>()
  const out: string[] = []
  const re = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) && out.length < cap) {
    const href = m[1]
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue
    try {
      const abs = new URL(href, baseUrl)
      if (abs.protocol !== 'http:' && abs.protocol !== 'https:') continue
      if (abs.hostname.replace(/^www\./, '') !== host) continue
      if (/\.(jpg|jpeg|png|gif|svg|webp|avif|css|js|pdf|zip|mp4|mp3|xml|json|ico|woff2?|ttf)(\?|$)/i.test(abs.pathname)) continue
      abs.hash = ''
      const key = abs.toString()
      if (!seen.has(key)) {
        seen.add(key)
        out.push(key)
      }
    } catch {
      /* unparsable */
    }
  }
  return out
}

function countLinks(html: string, baseUrl: string): { internal: number; external: number } {
  let host = ''
  try {
    host = new URL(baseUrl).hostname.replace(/^www\./, '')
  } catch {
    /* noop */
  }
  let internal = 0
  let external = 0
  const re = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const href = m[1]
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('javascript:') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    )
      continue
    try {
      const abs = new URL(href, baseUrl)
      if (abs.protocol !== 'http:' && abs.protocol !== 'https:') continue
      if (abs.hostname.replace(/^www\./, '') === host) internal++
      else external++
    } catch {
      /* unparsable */
    }
  }
  return { internal, external }
}
function textOf(html: string): string {
  return decode(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim()
}
export function decode(s: string): string {
  return s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
}

// ─── Shared fetch helper ──────────────────────────────────────────────────────

export function normalizeUrl(raw: string): string | null {
  let s = raw.trim()
  if (!s) return null
  s = s.replace(/\s+/g, '')
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s
  try {
    const u = new URL(s)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    if (!u.hostname.includes('.')) return null
    return u.toString()
  } catch {
    return null
  }
}

// A current desktop Chrome UA. Many sites / CDNs (Cloudflare, Akamai) return 403
// to unknown bot user-agents, so we present as a real browser. If that is still
// blocked we retry once as Googlebot, which a lot of sites allow-list.
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
const GOOGLEBOT_UA =
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'

function browserHeaders(ua: string): Record<string, string> {
  return {
    'User-Agent': ua,
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Cache-Control': 'no-cache',
    'Upgrade-Insecure-Requests': '1',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
  }
}

export type FetchVia = 'browser' | 'googlebot' | 'proxy' | 'failed'

export type NetworkErrorKind = 'dns' | 'timeout' | 'refused' | 'unknown'

export interface FetchResult {
  html: string
  finalUrl: string
  status: number
  via: FetchVia
  proxyConfigured: boolean
  /**
   * Set only when the request never produced a response at all.
   *
   * A domain with no DNS record and a host that drops the connection both
   * arrive as a bare "fetch failed" with the cause buried on `err.cause`.
   * Reporting the first as bot protection sends someone to their hosting panel
   * to fix a spelling mistake, so the cause is carried through to the caller
   * and the message is chosen from it.
   */
  netError?: NetworkErrorKind
}

export async function fetchHtml(
  url: string,
  timeoutMs = 12_000,
  maxBytes = 3_000_000
): Promise<FetchResult> {
  const proxy = getRenderProxy()
  const proxyConfigured = proxy !== null
  let via: FetchVia = 'browser'

  // A target the SSRF guard refuses must not reach the proxy either: handing
  // it to an external fetcher would launder the very request just refused.
  // Checked here, once, before anything is spent on it.
  const safe = await isSafeFetchTarget(url)
  if (!safe.ok) {
    // The guard resolves the host itself, so a domain with no DNS record is
    // refused HERE, by returning dns_failed — it never reaches fetch and never
    // throws. Without this mapping a typo'd domain fell through to the generic
    // "connection closed" wording and was reported as bot protection, which is
    // the whole bug. A private address is a different refusal and stays silent
    // about the cause.
    const netError = safe.reason === 'dns_failed' ? ('dns' as const) : undefined
    return { html: '', finalUrl: url, status: 0, via: 'failed', proxyConfigured, netError }
  }

  // A throw here means nothing was fetched at all. Catch it rather than let it
  // escape (which discarded the cause) so the reason can be reported honestly.
  let result: { html: string; finalUrl: string; status: number }
  let netError: NetworkErrorKind | undefined
  try {
    result = await fetchOnce(url, BROWSER_UA, timeoutMs, maxBytes)
  } catch (err) {
    netError = classifyNetworkError(err)
    result = { html: '', finalUrl: url, status: 0 }
  }

  // A domain that does not resolve cannot be rescued by another user agent or
  // by a proxy — there is no host to reach. Stop here instead of spending a
  // billable proxy call on a typo.
  if (netError === 'dns') {
    return { ...result, via: 'failed', proxyConfigured, netError }
  }

  // Retry as Googlebot if the browser request did not yield a usable page.
  //
  // This triggers on the SAME validity check the caller applies afterward, not
  // on BLOCK_STATUSES alone. A status list can never catch every block: SiteGround
  // serves its CAPTCHA stub with HTTP 202 — a *success* code — so the old
  // `BLOCK_STATUSES.has(status)` test skipped the retry entirely and the caller
  // then reported the 170-byte stub as "document too small".
  if (!assessPageValidity(result.html, result.status).ok) {
    try {
      const retry = await fetchOnce(url, GOOGLEBOT_UA, timeoutMs, maxBytes)
      // Only take the retry if it is actually usable; otherwise keep the first
      // result so the reported reason describes the site's real response.
      if (assessPageValidity(retry.html, retry.status).ok) {
        result = retry
        via = 'googlebot'
        netError = undefined
      }
    } catch {
      /* keep the first result */
    }
  }

  // Final fallback: route through a scraping/render proxy (residential IPs +
  // JS rendering) for sites behind Cloudflare/WAF/SiteGround bot protection
  // that a direct datacenter fetch cannot pass. Set SCRAPE_API_TEMPLATE (a GET
  // URL carrying a {{url}} placeholder) or FIRECRAWL_API_KEY; see render-proxy.
  //
  // Triggers on the SAME validity check the caller applies afterward — not
  // just a status list or an empty body — so a WAF challenge served with HTTP 200,
  // or a JS-rendered SPA's near-empty shell HTML (real content, just too
  // small to analyze), also gets a real retry through the render proxy
  // instead of silently skipping the fallback the error message promises.
  if (proxy && !assessPageValidity(result.html, result.status).ok) {
    try {
      const { url: proxyUrl, init } = proxy.request(url)
      const page = await fetchThroughProxy(
        proxy,
        proxyUrl,
        init,
        Math.max(timeoutMs, 25_000),
        maxBytes
      )
      if (page) {
        // A proxy's own 200 says only that the PROXY answered; it resolves
        // redirects and error pages itself. Where it discloses the origin's
        // status (Firecrawl does), judge the page on THAT, so a 404 relayed
        // inside a successful proxy reply is still rejected. Where it cannot
        // be known, 200 stands only because the body passed the same validity
        // gate that rejects challenge pages and error documents.
        const originStatus = page.originStatus ?? 200
        if (assessPageValidity(page.html, originStatus).ok) {
          // Keep the original target as finalUrl so link analysis stays correct.
          return {
            html: page.html,
            finalUrl: url,
            status: originStatus,
            via: 'proxy',
            proxyConfigured,
          }
        }
      }
    } catch {
      /* keep the direct result */
    }
  }

  if (!result.html || result.status >= 400) via = 'failed'
  return { ...result, via, proxyConfigured, netError }
}

/** Run one request through the configured proxy, under its own timeout. */
async function fetchThroughProxy(
  proxy: RenderProxy,
  url: string,
  init: RequestInit,
  timeoutMs: number,
  maxBytes: number
): Promise<ProxiedPage | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { ...init, signal: controller.signal })
    if (!res.ok) return null
    return await proxy.readPage(res, maxBytes)
  } finally {
    clearTimeout(timer)
  }
}

async function fetchOnce(
  url: string,
  ua: string,
  timeoutMs: number,
  maxBytes: number
): Promise<{ html: string; finalUrl: string; status: number }> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  // SSRF guard (Phase D.6 P4): follow redirects MANUALLY, validating the
  // resolved address of every hop, so a public URL cannot redirect (or
  // DNS-rebind) into an internal address. Every target reaching here is a
  // caller-supplied site; proxy requests go through fetchThroughProxy, so
  // there is no bypass to carve out and the guard always applies.
  let current = url
  let status = 0
  let finalUrl = url
  let res: Response
  try {
    for (let hop = 0; hop < 6; hop++) {
      const safe = await isSafeFetchTarget(current)
      if (!safe.ok) {
        // Surface as a network failure (status 0) — never fetched.
        return { html: '', finalUrl: current, status: 0 }
      }
      res = await fetch(current, { redirect: 'manual', signal: controller.signal, headers: browserHeaders(ua) })
      status = res.status
      finalUrl = res.url || current
      if (status >= 300 && status < 400 && res.headers.get('location')) {
        current = new URL(res.headers.get('location')!, current).toString()
        continue
      }
      break
    }
  } finally {
    clearTimeout(timer)
  }
  res = res!

  if (!res.body) return { html: await res.text(), finalUrl, status }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let html = ''
  let received = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    received += value.byteLength
    html += decoder.decode(value, { stream: true })
    if (received >= maxBytes) {
      await reader.cancel()
      break
    }
  }
  return { html, finalUrl, status }
}
