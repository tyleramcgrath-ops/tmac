'use client'

// "Let's get started" — what a project shows before its first audit.
//
// A project created from nothing but a URL used to fire a whole-site crawl the
// moment the dashboard mounted. That is the wrong default twice over: on a
// large site the first thing a new user saw was a progress bar with no end in
// sight, and nobody was ever asked how much of their site they wanted read.
// The crawl is the expensive, slow, outbound-traffic-generating part of the
// product, so the person paying for it picks its size.
//
// Two choices, deliberately only two:
//
//   Quick scan  up to QUICK_SCAN_MAX_PAGES pages. Sitemap-aware, so on a site
//               with a sitemap these are the pages the site itself considers
//               most important rather than an arbitrary slice.
//   Full scan   every page the crawler can reach, bounded only by the engine's
//               own safety ceiling.
//
// Both run the same crawler and populate the same sections; the only
// difference is the page budget.

import { Radar, Rocket, Check, Loader2 } from 'lucide-react'

export interface ScanChoice {
  id: 'quick' | 'full'
  label: string
  budget: number
  blurb: string
  points: string[]
}

export function scanChoices(quickMax: number, fullMax: number): ScanChoice[] {
  return [
    {
      id: 'quick',
      label: 'Quick scan',
      budget: quickMax,
      blurb: `Up to ${quickMax.toLocaleString()} pages`,
      points: [
        'Usually finishes in a couple of minutes',
        'Sitemap-aware — covers your most important pages first',
        'Enough to score the site and rank the fixes',
      ],
    },
    {
      id: 'full',
      label: 'Full scan',
      budget: fullMax,
      blurb: 'Every page on the site',
      points: [
        'Crawls until there are no more pages to find',
        'Needed for site-wide issues like orphan pages and duplicate titles',
        'Takes longer on a large site — you can stop it at any time',
      ],
    },
  ]
}

export function GetStarted({
  domain,
  quickMax,
  fullMax,
  running,
  progress,
  onRun,
}: {
  domain: string
  quickMax: number
  fullMax: number
  running: boolean
  progress: string
  onRun: (budget: number) => void
}) {
  const choices = scanChoices(quickMax, fullMax)

  return (
    <div className="rf-card rf-topline relative overflow-hidden p-5 sm:p-7">
      <div className="rf-glow pointer-events-none absolute -right-24 -top-24 h-64 w-64 opacity-40" />

      <div className="flex items-start gap-3">
        <span className="rf-pulse grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--rf-blue)]/15 text-[var(--rf-blue-bright)]">
          <Radar className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-white sm:text-xl">Let&apos;s get started</h2>
          <p className="mt-1 max-w-xl text-sm text-[var(--rf-muted)]">
            Nothing here is filled in until {domain || 'your site'} has been read. Choose how much of it to
            crawl — every section of the Command Center is built from this one audit.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {choices.map((c) => (
          <div key={c.id} className="rf-card flex flex-col p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[15px] font-semibold text-white">{c.label}</p>
              <span className="rf-mono text-[11px] uppercase tracking-wider text-[var(--rf-blue-bright)]">
                {c.blurb}
              </span>
            </div>
            <ul className="mt-3 flex-1 space-y-1.5">
              {c.points.map((p) => (
                <li key={p} className="flex gap-2 text-xs text-[var(--rf-muted)]">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--rf-green)]" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => onRun(c.budget)}
              disabled={running}
              className={
                c.id === 'quick'
                  ? 'rf-btn-primary mt-4 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60'
                  : 'rf-btn-ghost mt-4 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60'
              }
            >
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Scanning…
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" /> {c.id === 'quick' ? 'Start quick scan' : 'Start full scan'}
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      {running && (
        <p className="mt-4 flex items-center gap-2 text-xs text-[var(--rf-muted)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--rf-blue-bright)]" />
          {progress || 'Crawling…'} — you can leave this page running, or press Stop in the top bar.
        </p>
      )}
    </div>
  )
}
