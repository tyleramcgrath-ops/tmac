import type { Capability, Department } from './rbac'

export type Stage = 'observe' | 'decide' | 'act' | 'measure'

export type Tool = {
  slug: string
  name: string
  owner: 'intelligence' | 'search'
  status: 'production' | 'instrument' | 'concept' | 'demo' | 'public'
  url: string | null
  stage: Stage
  integrated: boolean
  oneLine: string
  what: string[]
  reads: string[]   // slugs or external source labels this tool consumes
  writes: string[]  // what it produces, in plain words
  writesToLiveSite: boolean
  needs: Capability // capability required to open this tool's page
  seenBy: Department[]
  honest?: string
}

export const STAGE_META: Record<Stage, { label: string; blurb: string }> = {
  observe: {
    label: 'Observe',
    blurb: 'Gather what is true right now, from sources outside us.',
  },
  decide: {
    label: 'Decide',
    blurb: 'Turn observations into a ranked, specific list of work.',
  },
  act: { label: 'Act', blurb: 'Make the change, under approval, and record it.' },
  measure: {
    label: 'Measure',
    blurb: 'Come back later and report whether it actually worked.',
  },
}

/**
 * The combined catalogue.
 *
 * `owner` records which of the two original programmes a tool came from, so
 * the merge stays legible: 'intelligence' is the KR Intelligence side,
 * 'search' is the search and AI-visibility side. The point of the integration
 * is that a user should never need to know which — but an engineer picking
 * this up later does.
 */
export const TOOLS: Tool[] = [
  {
    slug: 'kr-intelligence',
    name: 'KR Intelligence',
    owner: 'intelligence',
    status: 'production',
    url: 'https://kr-intelligence.vercel.app',
    stage: 'observe',
    integrated: true,
    oneLine:
      'Competitor and market intelligence: who is moving, where, and what they are saying.',
    what: [
      'Tracks named competitors and the markets the firm competes in.',
      'Holds the research record behind a claim, so an assertion can be traced to its source.',
      'Is the system of record for who a competitor is — every other tool refers to that record rather than keeping its own list.',
    ],
    reads: ['External market and competitor sources'],
    writes: ['Competitor records', 'Market movement notes'],
    writesToLiveSite: false,
    needs: 'intel.read',
    seenBy: ['marketing', 'slm', 'leadership'],
  },
  {
    slug: 'competitor-intelligence',
    name: 'Search Competitor Intelligence',
    owner: 'search',
    status: 'production',
    url: 'https://seo-competitor-intelligence.vercel.app',
    stage: 'observe',
    integrated: true,
    oneLine:
      'Measured competitive position in search: where we actually stand against the named competitors.',
    what: [
      'Takes the competitor list from KR Intelligence rather than asking for one.',
      'Produces a client-ready report in which every figure is measured, not estimated.',
      'Says plainly where a source is missing instead of filling the gap.',
    ],
    reads: ['kr-intelligence'],
    writes: ['Competitive position report', 'Gap list by page'],
    writesToLiveSite: false,
    needs: 'search.read',
    seenBy: ['marketing', 'slm', 'leadership'],
  },
  {
    slug: 'citation-gap',
    name: 'Citation Gap',
    owner: 'search',
    status: 'production',
    url: 'https://citation-gap.vercel.app',
    stage: 'observe',
    integrated: true,
    oneLine:
      'Scores a page against both the top ten results and the AI Overview above them.',
    what: [
      'Answers the question clients now ask first: why does the AI answer quote somebody else?',
      'Returns a specific, orderable list of changes rather than a score.',
      'Feeds those changes straight into the proposal queue.',
    ],
    reads: ['kr-intelligence', 'Live search results'],
    writes: ['Per-page citation score', 'Ranked change list'],
    writesToLiveSite: false,
    needs: 'search.read',
    seenBy: ['marketing', 'slm', 'leadership'],
  },
  {
    slug: 'serp-quake',
    name: 'SERP Quake',
    owner: 'search',
    status: 'instrument',
    url: 'https://tyleramcgrath-ops.github.io/tmac/serp-quake/',
    stage: 'observe',
    integrated: true,
    oneLine:
      'A seismograph for search: a magnitude score when the algorithm moves under us.',
    what: [
      'Sweeps tracked search results on a schedule and scores the shift.',
      'Answers the morning-after question with a date and a number: was that us, or was that Google?',
      'Suppresses proposals while a quake is active, so the programme does not chase a movement that was never ours.',
    ],
    reads: ['Live search results'],
    writes: ['Volatility magnitude', 'Named algorithm events'],
    writesToLiveSite: false,
    needs: 'search.read',
    seenBy: ['marketing', 'slm', 'leadership'],
  },
  {
    slug: 'proposals',
    name: 'The Proposal Queue',
    owner: 'search',
    status: 'production',
    url: null,
    stage: 'decide',
    integrated: true,
    oneLine:
      'Where every observation becomes a specific, owned, approvable piece of work.',
    what: [
      'Collects change lists from Citation Gap and Search Competitor Intelligence into one queue.',
      'Each item names the page, the change, the service line and the expected effect.',
      'Nothing reaches a live site that did not pass through here and collect an approval.',
    ],
    reads: ['citation-gap', 'competitor-intelligence', 'serp-quake'],
    writes: ['Proposals awaiting approval'],
    writesToLiveSite: false,
    needs: 'change.propose',
    seenBy: ['marketing', 'slm'],
  },
  {
    slug: 'rankforge',
    name: 'RankForge',
    owner: 'search',
    status: 'production',
    url: 'https://tmac-nu.vercel.app',
    stage: 'act',
    integrated: true,
    oneLine:
      'The only thing in this system that writes to a live site, and only what was approved.',
    what: [
      'Applies an approved change to the live page — title, meta description, schema, internal links. Never arbitrary code.',
      'Captures the old value first, then reads the new one back off the live page to confirm it took effect.',
      'Every change reverses in one click from a durable before-and-after record.',
      'Comes back fourteen days later with real Search Console numbers and reports whether it moved anything.',
    ],
    reads: ['proposals'],
    writes: ['Live page changes', 'Before/after records', 'Fourteen-day outcome'],
    writesToLiveSite: true,
    needs: 'change.propose',
    seenBy: ['marketing', 'slm'],
  },
  {
    slug: 'rollup',
    name: 'Daily Vision',
    owner: 'search',
    status: 'concept',
    url: 'https://daily-vision-lake.vercel.app',
    stage: 'measure',
    integrated: true,
    oneLine:
      'One screen, the whole programme: the five-tab scramble before a meeting, removed.',
    what: [
      'Reads from every tool above and writes to none of them.',
      'Built in the Kaufman Rossin brand, designed to be the screen that is already open.',
      'The argument for what the reporting could look like once the pieces are joined.',
    ],
    reads: [
      'kr-intelligence',
      'competitor-intelligence',
      'citation-gap',
      'serp-quake',
      'rankforge',
    ],
    writes: ['Nothing. It is strictly a reader.'],
    writesToLiveSite: false,
    needs: 'rollup.read',
    seenBy: ['marketing', 'slm', 'security', 'finance', 'leadership'],
    honest:
      'A concept build. The panels are real and the design is settled, but it is not yet wired to live data.',
  },
  {
    slug: 'north-star',
    name: 'North Star HQ',
    owner: 'search',
    status: 'demo',
    url: 'https://north-star-hq.vercel.app',
    stage: 'observe',
    integrated: false,
    oneLine: 'The showing environment: seeded, fictional, and deliberately outside the perimeter.',
    what: [
      'Built for a pitch, a boardroom or a conference stand.',
      'Separate accounts, separate cookies, seeded fictional data, no shared database.',
      'Kept out of the integrated flow on purpose, so a shareable URL can never serve a real record.',
    ],
    reads: ['Seeded fictional data only'],
    writes: ['Nothing outside its own demo environment'],
    writesToLiveSite: false,
    needs: 'rollup.read',
    seenBy: ['marketing', 'slm', 'leadership'],
    honest:
      'Not integrated, and that is the design. It was split out of the production codebase precisely so it could never reach real data.',
  },
  {
    slug: 'free-tools',
    name: 'The Free Tools',
    owner: 'search',
    status: 'public',
    url: 'https://tmg-seo-tools.vercel.app',
    stage: 'observe',
    integrated: false,
    oneLine: 'Five public tools with no sign-up: the zero-friction front door.',
    what: [
      'Audit, keyword check, AI readiness, SERP preview, schema check.',
      'No account, no email, nothing stored — so there is no user database behind them to breach.',
      'Sits outside the login perimeter by design: it is the thing a prospect tries before they are anyone.',
    ],
    reads: ['Whatever the visitor types'],
    writes: ['Nothing. Nothing is stored.'],
    writesToLiveSite: false,
    needs: 'rollup.read',
    seenBy: ['marketing', 'slm', 'finance', 'leadership'],
    honest:
      'Outside the perimeter on purpose. It holds no account and stores nothing, so it has nothing to protect.',
  },
]

export function toolBySlug(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug)
}

export function integratedTools(): Tool[] {
  return TOOLS.filter((t) => t.integrated)
}

/** Tools a department may open, in flow order. */
export function toolsFor(department: Department): Tool[] {
  const order: Stage[] = ['observe', 'decide', 'act', 'measure']
  return TOOLS.filter((t) => t.seenBy.includes(department)).sort(
    (a, b) => order.indexOf(a.stage) - order.indexOf(b.stage),
  )
}

export const STATUS_META: Record<Tool['status'], { label: string; tone: string }> = {
  production: { label: 'Production', tone: 'brand' },
  instrument: { label: 'Live instrument', tone: 'brand' },
  concept: { label: 'Concept build', tone: 'olive' },
  demo: { label: 'Demonstration', tone: 'signal' },
  public: { label: 'Public, no login', tone: 'olive' },
}
