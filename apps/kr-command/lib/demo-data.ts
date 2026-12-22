/**
 * Seeded demonstration records.
 *
 * Invented. No real client, engagement, page or person appears here, and no
 * figure below was measured. It exists so the flow can be walked end to end
 * with something on the screen; every page that renders it says so.
 */

export type Proposal = {
  id: string
  page: string
  serviceLine: string
  change: string
  source: 'citation-gap' | 'competitor-intelligence'
  state: 'held' | 'awaiting approval' | 'approved' | 'published' | 'measured'
  raised: string
  effect?: string
}

export const PROPOSALS: Proposal[] = [
  {
    id: 'P-2041',
    page: '/services/assurance',
    serviceLine: 'Assurance',
    change: 'Add a direct answer paragraph above the fold; mark up the FAQ block.',
    source: 'citation-gap',
    state: 'awaiting approval',
    raised: '2 days ago',
  },
  {
    id: 'P-2038',
    page: '/services/tax/international',
    serviceLine: 'Tax',
    change: 'Rewrite the meta description to carry the jurisdiction terms.',
    source: 'competitor-intelligence',
    state: 'approved',
    raised: '4 days ago',
  },
  {
    id: 'P-2034',
    page: '/insights/transfer-pricing',
    serviceLine: 'Tax',
    change: 'Internal links from three related insight pages.',
    source: 'competitor-intelligence',
    state: 'published',
    raised: '9 days ago',
  },
  {
    id: 'P-2027',
    page: '/services/advisory/valuation',
    serviceLine: 'Advisory',
    change: 'Schema: add Service and FAQPage; correct the breadcrumb.',
    source: 'citation-gap',
    state: 'measured',
    raised: '21 days ago',
    effect: '+18% impressions, position 11.4 → 8.2',
  },
  {
    id: 'P-2044',
    page: '/services/risk-advisory',
    serviceLine: 'Risk',
    change: 'Title rewrite to lead with the practice term.',
    source: 'citation-gap',
    state: 'held',
    raised: 'today',
    effect: 'Held: algorithm event in progress',
  },
]

export type AuditEntry = {
  at: string
  actor: string
  action: string
  target: string
  detail: string
}

export const AUDIT: AuditEntry[] = [
  {
    at: '2026-12-11 09:14',
    actor: 'serp-quake (service)',
    action: 'event.opened',
    target: 'evt-2026121015',
    detail: 'Magnitude 5.0 over 24h. Proposal publication paused automatically.',
  },
  {
    at: '2026-12-10 16:48',
    actor: 'slm@ (Service Line Marketing)',
    action: 'proposal.approved',
    target: 'P-2038',
    detail: 'Released for publication. Approver is not the author.',
  },
  {
    at: '2026-12-10 16:02',
    actor: 'marketing@ (Marketing)',
    action: 'proposal.raised',
    target: 'P-2038',
    detail: 'Drafted from a Competitor Intelligence gap list.',
  },
  {
    at: '2026-12-08 11:20',
    actor: 'rankforge (service)',
    action: 'change.published',
    target: 'P-2034',
    detail: 'Applied to live page; new value read back and confirmed. Rollback point stored.',
  },
  {
    at: '2026-11-20 10:05',
    actor: 'rankforge (service)',
    action: 'change.measured',
    target: 'P-2027',
    detail: 'Fourteen-day Search Console comparison attached to the record.',
  },
  {
    at: '2026-11-19 15:41',
    actor: 'admin@ (Administration)',
    action: 'account.department_changed',
    target: 'u_finance',
    detail: 'Moved into Finance. Capabilities recalculated on next request.',
  },
]

export const COSTS = [
  { tool: 'KR Intelligence', basis: 'Platform subscription', monthly: 0, note: 'Existing commitment' },
  { tool: 'Search Competitor Intelligence', basis: 'Search API, per report', monthly: 18, note: 'Scales with report volume' },
  { tool: 'Citation Gap', basis: 'Search + AI API, per page scored', monthly: 24, note: 'Scales with pages scored' },
  { tool: 'SERP Quake', basis: 'Search API, 4 stations × 2 sweeps/day', monthly: 0, note: 'Inside a free tier at this station count' },
  { tool: 'RankForge', basis: 'Hosting + Search Console', monthly: 0, note: 'No per-change cost' },
  { tool: 'Daily Vision', basis: 'Static hosting', monthly: 0, note: 'Concept build' },
  { tool: 'The Free Tools', basis: 'Static hosting + per-audit API', monthly: 6, note: 'Public front door' },
]

export const POSTURE = [
  {
    claim: 'One writer, and it is not a person',
    detail:
      'RankForge is the only component that writes to a live client site. No department holds the publish capability; it acts on an approval recorded by somebody other than the author.',
    tone: 'brand' as const,
  },
  {
    claim: 'Every write is reversible and read back',
    detail:
      'The previous value is captured before the change, the new value is read off the live page after it, and a one-click rollback point is stored. “Applied” is measured, never assumed.',
    tone: 'brand' as const,
  },
  {
    claim: 'Sessions are signed, not guessable',
    detail:
      'HMAC-SHA256 over the session payload with a secret held only as an environment variable. Editing the department in your own cookie invalidates the signature. There is no default secret in the source: the app refuses to sign sessions without one.',
    tone: 'brand' as const,
  },
  {
    claim: 'Passwords are PBKDF2-SHA256, 210,000 iterations',
    detail:
      'Per-account salt. A sign-in attempt against an address that does not exist performs the same work as one that does, so response timing does not reveal which accounts are real.',
    tone: 'brand' as const,
  },
  {
    claim: 'Authorisation is enforced server-side, per page',
    detail:
      'Hiding a navigation link is presentation. Each protected page re-checks the capability on the server before rendering, so typing a URL for another department returns a refusal and never reads the data.',
    tone: 'brand' as const,
  },
  {
    claim: 'The demo environment cannot reach real data',
    detail:
      'North Star HQ was split out of the production codebase specifically so a shareable URL could never serve a real record. Separate accounts, separate cookies, seeded data, no shared database.',
    tone: 'olive' as const,
  },
  {
    claim: 'The public tools hold nothing to breach',
    detail:
      'The five free tools keep no account, ask for no email and store nothing. They sit outside the login perimeter deliberately: a smaller surface with nothing behind it.',
    tone: 'olive' as const,
  },
  {
    claim: 'What this demonstration does not yet have',
    detail:
      'Accounts are seeded in source rather than held in a database, there is no SSO against the firm directory, and the audit trail below is illustrative. Each is a known gap, not an oversight, and none of them is hard to close.',
    tone: 'signal' as const,
  },
]
