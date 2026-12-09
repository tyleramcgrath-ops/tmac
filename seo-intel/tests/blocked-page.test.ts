import { describe, expect, it } from 'vitest'
import { assessPageValidity } from '@/lib/page-validity'
import { extractPage } from '@/lib/extract'
import { buildRecommendations } from '@/lib/recommendations'
import type { ContentGap, CrawlResult, PageAnalysis, SchemaGap } from '@/lib/types'

// A report for mcgrathmarketinggroup.com came back "Fetch failed: fetch failed"
// with a score of 8/100 and a checklist telling the owner to expand a page to
// 600-1,600 words. The page was never read: SiteGround's Anti-Bot AI answers
// automated requests with HTTP 202 and a ~170-byte CAPTCHA stub over http, and
// drops the connection outright over https. Every number in that report
// described the firewall, not the site.

// Captured from http://mcgrathmarketinggroup.com/ with the crawler's own
// desktop user agent: 168 bytes, HTTP 202, content-type text/html. The `y=`
// parameter echoes the requesting IP and a timestamp; both are redacted here
// because nothing in the gate reads them - it matches on "sgcaptcha" alone.
const SG_CAPTCHA_STUB =
  '<html><head><link rel="icon" href="data:;"><meta http-equiv="refresh" ' +
  'content="0;/.well-known/sgcaptcha/?r=%2F&y=ipr:0.0.0.0:0"></meta></head></html>'

describe('a bot-protection stub is not a page', () => {
  it('is recognised as a challenge, not as thin content', () => {
    const v = assessPageValidity(SG_CAPTCHA_STUB, 202)
    expect(v.ok).toBe(false)
    expect(v.reason).toBe('waf_challenge')
  })

  it('names SiteGround and the remedy rather than blaming the page', () => {
    const { detail } = assessPageValidity(SG_CAPTCHA_STUB, 202)
    expect(detail).toMatch(/SiteGround/i)
    expect(detail).toMatch(/Anti-Bot AI/i)
    expect(detail).not.toMatch(/too small/i)
  })

  it('is caught on a success status, which is how it actually arrives', () => {
    // 202 is a 2xx. A status-based check would wave this straight through.
    for (const status of [200, 202, 403, 503]) {
      expect(assessPageValidity(SG_CAPTCHA_STUB, status).reason).toBe('waf_challenge')
    }
  })
})

function blockedCrawl(error: string): CrawlResult {
  return {
    url: 'http://mcgrathmarketinggroup.com/',
    finalUrl: 'http://mcgrathmarketinggroup.com/',
    status: 202,
    redirectChain: [],
    html: null, // the crawler drops a challenge body so nothing can score it
    contentType: 'text/html',
    fetchMs: 120,
    error,
    ...{},
  }
}

const CONTENT_GAP: ContentGap = {
  missingTerms: [{ term: 'seo audit', count: 5 }] as ContentGap['missingTerms'],
  missingPhrases: [],
  missingQuestions: ['What does an SEO company actually do?', 'Is SEO dead or evolving in 2026?'],
  missingHeadingTopics: ['About us'],
  recommendedWordCountMin: 600,
  recommendedWordCountMax: 1600,
  competitorMedianWordCount: 587,
  contentGapScore: 92,
}

const SCHEMA_GAP: SchemaGap = {
  userTypes: [],
  competitorTypeCounts: [{ type: 'Organization', count: 4 }],
  missingTypes: ['Organization', 'LocalBusiness'],
  invalidSchemas: [],
  suggestedJsonLd: [],
} as SchemaGap

describe('a page that could not be read is never turned into advice', () => {
  const user: PageAnalysis = {
    isUser: true,
    position: null,
    serp: null,
    page: extractPage(blockedCrawl("SiteGround's bot protection (Anti-Bot AI) served a CAPTCHA redirect instead of the page.")),
    keywords: null,
    pageSpeed: null,
  }

  const recs = buildRecommendations({
    user,
    competitors: [],
    contentGap: CONTENT_GAP,
    schemaGap: SCHEMA_GAP,
    technicalIssues: [],
    backlinks: null,
    keyword: 'jupiter seo company',
  })

  const text = recs.map((r) => `${r.issue} ${r.fix}`).join(' | ')

  it('does not claim the page is thin', () => {
    // The old report said "Content is thinner than competitors (0 vs median 587 words)".
    expect(text).not.toMatch(/thinner than competitors/i)
    expect(text).not.toMatch(/0 vs median/i)
  })

  it('does not tell the owner to expand a page nobody has read', () => {
    expect(text).not.toMatch(/Expand the page/i)
  })

  it('does not report missing sections, questions or schema as findings', () => {
    expect(text).not.toMatch(/topic section\(s\) competitors cover/i)
    expect(text).not.toMatch(/search question\(s\) your page does not answer/i)
    expect(text).not.toMatch(/Missing schema types/i)
  })

  it('does not fire the AI / GEO findings that read as absent on an empty extraction', () => {
    expect(text).not.toMatch(/No FAQ content/i)
    expect(text).not.toMatch(/No visible author/i)
    expect(text).not.toMatch(/cites no external sources/i)
  })

  it('still reports everything when the page WAS read', () => {
    const read: PageAnalysis = {
      ...user,
      page: extractPage({
        ...blockedCrawl(''),
        status: 200,
        error: null,
        html: '<!DOCTYPE html><html><head><title>SEO</title></head><body><p>Short page.</p></body></html>',
      }),
    }
    const ok = buildRecommendations({
      user: read,
      competitors: [],
      contentGap: CONTENT_GAP,
      schemaGap: SCHEMA_GAP,
      technicalIssues: [],
      backlinks: null,
      keyword: 'jupiter seo company',
    })
    const okText = ok.map((r) => `${r.issue} ${r.fix}`).join(' | ')
    expect(okText).toMatch(/thinner than competitors/i)
    expect(okText).toMatch(/Missing schema types/i)
  })
})
