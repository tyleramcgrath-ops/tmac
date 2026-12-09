// Page validity gate shared by /api/seo-scan and /api/crawl.
//
// A fetched response must pass this gate before it enters any analysis
// pipeline. Error pages, WAF/bot-challenge pages, proxy denial pages, and
// empty responses must never be scored — scoring them fabricates audits
// (fix recommendations derived from a firewall's denial message). Blocked
// pages are reported as blocked/unknown, never as findings about the site.

import type { PageBlockReason } from './types'

export interface PageValidity {
  ok: boolean
  // Machine-readable reason a page was rejected. Undefined when ok.
  reason?: PageBlockReason
  // Human-readable detail safe to surface in the UI.
  detail?: string
}

// Statuses that may carry an HTML body which must still never be analyzed.
const ERROR_STATUS = (status: number) => status >= 400 || status === 0

// Signatures of WAF / bot-challenge interstitials that can arrive with any
// status code. Cloudflare sometimes serves challenges with 200/503; SiteGround
// serves its CAPTCHA stub with 202, a *success* code, so a challenge can never
// be recognised by status alone — only by body signature.
//
// `detail` names the specific vendor and the operator-side remedy where we can
// identify it. A challenge misreported as "document too small" sends the user
// hunting through their SEO settings for a hosting firewall problem.
const GENERIC_CHALLENGE_DETAIL =
  'The site served a bot-protection challenge instead of content. The real page could not be read.'

const CHALLENGE_PATTERNS: { re: RegExp; detail?: string }[] = [
  {
    // SiteGround Anti-Bot AI. Served as HTTP 202 with a ~170-byte meta-refresh
    // stub pointing at /.well-known/sgcaptcha/.
    re: /sgcaptcha/i,
    detail:
      "SiteGround's bot protection (Anti-Bot AI) served a CAPTCHA redirect instead of the page. " +
      'The site itself is fine — the host is blocking automated requests. ' +
      'Turn off Anti-Bot AI for this site in SiteGround Site Tools → Security, or configure a render ' +
      'proxy (SCRAPE_API_TEMPLATE or FIRECRAWL_API_KEY in the environment) so blocked pages are ' +
      'retried through an egress the site accepts.',
  },
  { re: /just a moment\.\.\./i }, // Cloudflare JS challenge title
  { re: /attention required!?\s*\|\s*cloudflare/i },
  { re: /cf-browser-verification|cf_chl_|challenge-platform/i },
  { re: /checking your browser before accessing/i },
  { re: /ddos protection by/i },
  { re: /verify you are a human|are you a robot/i },
  { re: /<title>[^<]*access denied[^<]*<\/title>/i },
  { re: /pardon our interruption/i }, // Distil/Imperva
  { re: /request unsuccessful\. incapsula/i },
  { re: /captcha-delivery\.com|geo\.captcha/i }, // DataDome
  { re: /px-captcha|_px_/i }, // PerimeterX
]

// Signatures of egress/proxy denial bodies (e.g. corporate gateways).
const PROXY_DENIAL_PATTERNS: RegExp[] = [
  /host not in allowlist/i,
  /blocked by (your )?(network|proxy|firewall) polic/i,
  /access to this site is restricted by your administrator/i,
]

const MIN_MEANINGFUL_CHARS = 200 // an HTML doc smaller than this has no analyzable content

export function assessPageValidity(html: string, status: number): PageValidity {
  if (!html || html.trim().length === 0) {
    // status 0 means the request threw before any response arrived — the
    // connection was refused, reset or timed out. By far the most common cause
    // is a host-level firewall dropping datacenter traffic, so say so rather
    // than reporting a bare status the user cannot act on.
    const detail = status
      ? `The server returned an empty body with HTTP ${status}.`
      : 'The server closed the connection without replying. This is usually host-level bot protection or a firewall dropping automated requests; a page that loads in your browser can still be unreachable from a datacenter IP.'
    return { ok: false, reason: 'empty_response', detail }
  }

  const head = html.slice(0, 40_000)

  for (const re of PROXY_DENIAL_PATTERNS) {
    if (re.test(head)) {
      return {
        ok: false,
        reason: 'proxy_denial',
        detail: 'The response is a network/proxy denial page, not the website. Nothing about this page is known.',
      }
    }
  }

  for (const { re, detail } of CHALLENGE_PATTERNS) {
    if (re.test(head)) {
      return { ok: false, reason: 'waf_challenge', detail: detail ?? GENERIC_CHALLENGE_DETAIL }
    }
  }

  if (ERROR_STATUS(status)) {
    return {
      ok: false,
      reason: 'http_error',
      detail: `The server responded with HTTP ${status || 'no status'}. Error pages are never analyzed.`,
    }
  }

  // A response that isn't an HTML document (e.g. JSON, XML sitemap, binary
  // served with a wrong URL) has nothing our extractor can honestly score.
  if (!/<(!doctype\s+html|html|head|body|title|h1|p|div)\b/i.test(head)) {
    return { ok: false, reason: 'not_html', detail: 'The response is not an HTML document.' }
  }

  if (html.length < MIN_MEANINGFUL_CHARS) {
    return {
      ok: false,
      reason: 'no_content',
      detail: 'The document is too small to contain meaningful content.',
    }
  }

  return { ok: true }
}
