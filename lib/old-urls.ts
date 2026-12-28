// Old addresses Search Console reported as 404 after the rebuild (December
// 2026), each pointed at its closest live page. Attorney profiles that 404
// are left alone on purpose: they were placeholder listings, not real people.
// No '@/' imports here: next.config.ts loads this file.

/** Cities the old site had that aren't hubs here. State is null when the name alone doesn't say which state it was. */
const DROPPED_CITIES: Record<string, string | null> = {
  'jersey-city': 'new-jersey', newark: 'new-jersey', spokane: 'washington', anchorage: 'alaska',
  'des-moines': 'iowa', madison: 'wisconsin', hartford: 'connecticut', buffalo: 'new-york',
  boise: 'idaho', 'virginia-beach': 'virginia', providence: 'rhode-island',
  charleston: null, wilmington: null, rochester: null, burlington: null, manchester: null,
}

/** The state law guide that answers the same question as a city + practice page. */
const STATE_GUIDE: Record<string, string> = {
  'personal-injury': 'personal-injury-laws', 'dui-dwi': 'dui-laws', 'employment-law': 'employment-laws',
  'family-law': 'divorce-laws', 'estate-planning': 'wills-and-probate',
}

// State guides that don't exist (no verified data), so these fall back to the practice page.
const NO_GUIDE = new Set(['alaska/divorce-laws'])

const PRACTICES = [
  'personal-injury', 'dui-dwi', 'employment-law', 'family-law', 'estate-planning', 'criminal-defense',
  'immigration', 'bankruptcy', 'business-law', 'real-estate', 'medical-malpractice', 'workers-compensation',
]

const OTHER: [string, string][] = [
  ['/practice-area/asylum', '/practice-area/immigration'],
  ['/practice-area/divorce', '/practice-area/family-law'],
  ['/practice-area/civil-litigation', '/practice-areas'],
  ['/state/ohio/workers-compensation-laws', '/practice-area/workers-compensation'],
  ['/state/west-virginia/workers-compensation-laws', '/practice-area/workers-compensation'],
  ['/calculators/security-deposit-calculator/hawaii', '/calculators/security-deposit-calculator'],
  ['/calculators/security-deposit-calculator/pennsylvania', '/calculators/security-deposit-calculator'],
  ['/calculators/security-deposit-calculator/mississippi', '/calculators/security-deposit-calculator'],
  ['/calculators/small-claims-checker/new-york', '/calculators/small-claims-checker'],
  ['/blog/how-to-choose-the-right-lawyer-complete-guide', '/blog/when-do-you-need-a-lawyer'],
  ['/blog/denver-cannabis-employment-law-colorado-2026', '/blog/medical-marijuana-employment-can-you-be-fired-2026'],
  ['/blog/phoenix-personal-injury-arizona-dog-bite-dram-shop', '/state/arizona/personal-injury-laws'],
  ['/blog/phoenix-dui-defense-arizona-extreme-dui-laws', '/state/arizona/dui-laws'],
  ['/blog/san-diego-immigration-law-asylum-daca-border-2026', '/practice-area/immigration'],
  ['/blog/miami-immigration-cuban-adjustment-act-florida-guide', '/practice-area/immigration'],
  ['/blog/houston-criminal-defense-harris-county-courts-guide', '/practice-area/criminal-defense'],
  ['/blog/atlanta-car-accident-georgia-comparative-fault-guide', '/state/georgia/car-accident-laws'],
  ['/blog/florida-car-accident-law-hb837-tort-reform-2023', '/state/florida/car-accident-laws'],
  ['/blog/washington-dc-employment-law-dchra-federal-employees', '/state/district-of-columbia/employment-laws'],
  ['/blog/new-york-slip-fall-nyc-transit-property-liability', '/state/new-york/personal-injury-laws'],
  ['/blog/chicago-personal-injury-cook-county-courts-jury-verdicts', '/state/illinois/personal-injury-laws'],
  ['/blog/chicago-bipa-illinois-biometric-privacy-employee-rights', '/state/illinois/employment-laws'],
  ['/blog/san-francisco-tech-employment-law-non-competes-equity-2026', '/state/california/employment-laws'],
  ['/blog/california-paga-employee-rights-wage-claims', '/state/california/employment-laws'],
  ['/blog/austin-tech-startup-employment-law-non-solicitation-equity-texas', '/state/texas/employment-laws'],
  ['/blog/charlotte-employment-discrimination-north-carolina-federal-state', '/state/north-carolina/employment-laws'],
  ['/blog/dallas-divorce-texas-community-property-asset-division', '/state/texas/divorce-laws'],
  ['/blog/los-angeles-entertainment-contracts-actors-musicians-guide', '/practice-area/entertainment-law'],
]

export const OLD_URLS: [string, string][] = [
  ...OTHER,
  ...Object.entries(DROPPED_CITIES).flatMap(([city, state]): [string, string][] => [
    [`/${city}`, state ? `/state/${state}` : '/cities'],
    ...PRACTICES.map((p): [string, string] => [
      `/${city}/${p}`,
      state && STATE_GUIDE[p] && !NO_GUIDE.has(`${state}/${STATE_GUIDE[p]}`) ? `/state/${state}/${STATE_GUIDE[p]}` : `/practice-area/${p}`,
    ]),
  ]),
]
