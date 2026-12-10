# The Toolkit

**Seven tools I built for search and AI visibility.**
Verified against the live systems 10 December 2026.

I've been building a set of tools for search and AI visibility, and this is all of them in one
place. Every link here opens the running thing — nothing on this page is a slide or a mock-up you have
to imagine working.

I think several of these could pull real weight for us. A couple were built against Kaufman Rossin
work directly. Two are deliberately demonstrations rather than live systems, and those say so on
their own card — I'd rather you trust the labels than be impressed by them.

| | |
|---|---|
| Tools, all live | 7 |
| Running on real data | 5 |
| Demonstrations, labelled | 2 |
| Security headers | 7/7 |

---

## The tools

In the order I'd walk you through them.

### 01. RankForge — *Production*
**https://tmac-nu.vercel.app**

SEO for WordPress that doesn't stop at a to-do list. It makes the change, checks it stuck, then measures whether it actually worked.

**Where I think it helps us.** Turns an audit into shipped work. The gap between “we know what's wrong” and “it's fixed and proven” is where most SEO programs die.

What it does:

- Full-site crawl and audit of any WordPress site — first one free, no card.
- Deploys the approved fix **straight to the live site** instead of emailing a spreadsheet to a developer.
- Reads every write back off the live page to confirm it took effect. “Applied” is never taken on trust.
- One-click rollback from a durable before/after record.
- Fourteen days later it pulls real Search Console numbers and reports whether the change moved anything.
- Auto-detects Yoast, Rank Math or All in One SEO and writes to the exact field that plugin renders from.

### 02. Citation Gap — *Production*
**https://citation-gap.vercel.app**

Ranking in the top 10 isn't the finish line any more — the AI Overview sits above it. This scores a page against both and hands back what to change.

**Where I think it helps us.** Answers the question every client is starting to ask: why does the AI answer quote someone else? It gives a specific, orderable list instead of a shrug.

What it does:

- Scans the live Google top 10 **and the AI Overview** for any keyword.
- Scores your page against both at once — classic ranking signals and AI-citation signals.
- Returns an ordered list of changes, each with a ready-to-paste prompt, so the rewrite is one copy away.
- Measures painted text in a real headless browser, so it scores what a reader actually sees.

### 03. Daily Vision — *Concept build*
**https://daily-vision-lake.vercel.app**

A single-screen marketing command centre, built in Kaufman Rossin's own brand: SEO, AI citation visibility, the content engine, social, automation and brand rollout on one page.

**Where I think it helps us.** This is the one I most want your reaction to. It's the argument for what our reporting could look like — eight panels, one screen, no five-tab scramble before a meeting.

What it does:

- Shows exactly what “one screen the whole function reports from” would look like — layout, metric hierarchy, panel order.
- Carries the full KR brand system, colours and typography stack, so it reads as a firm asset rather than a vendor template.
- Built as the **design decision first**, so we can agree the structure before anyone spends a sprint wiring data.

> **Straight about this.** The figures on it are illustrative placeholders — it's a static page with no live data connection yet. That's deliberate at this stage, and it also makes it the safest thing here to pass around: it holds no real data and collects nothing. Wiring the SEO and AI-citation panels up is a scoped next step, and the production tools on this page are what would feed them.

### 04. SEO Competitor Intelligence — *Production*
**https://seo-competitor-intelligence.vercel.app**

Enter a page and a keyword. It pulls the live Google top 10, crawls every competitor, and returns a side-by-side gap analysis with a prioritised action plan — in KR's brand.

**Where I think it helps us.** This is the one to put in front of a client. It produces a report that looks like it came from a firm, and every number in it is measured rather than estimated.

What it does:

- The live top 10, plus featured snippets, People Also Ask and related searches.
- Full extraction on every page: titles, headings, canonical, indexability, word count, alt text, link profile, Open Graph, JSON-LD with required-property validation.
- **Content gap** — missing topics, terms and questions, a recommended word count, a 0–100 gap score.
- **Schema gap** — with ready-to-paste JSON-LD for whatever's missing.
- Core Web Vitals for your page and the top competitors, from Google PageSpeed Insights.
- Eight 0–100 scores, each with a plain-English explanation of how it was computed.
- Export as PDF, CSV or raw JSON; reopen or re-run any past report.

### 05. SERP Quake — *Live instrument*
**https://tyleramcgrath-ops.github.io/tmac/serp-quake/**

A seismograph for Google's algorithm. It reads the top 10 for a fixed network of keywords on a schedule and turns how hard they moved into an earthquake-style magnitude.

**Where I think it helps us.** It answers the question we get the morning after every drop: *was that us, or was that Google?* Having a dated, named answer changes that conversation entirely.

What it does:

- **M2 is an ordinary day.** Every +3 means the network is shaking twice as hard. Core updates land around M7–M9.
- Event detection borrowed from real seismology, so a genuine update gets flagged and named instead of lost in daily churn.
- Runs itself twice a day and publishes the dashboard automatically — nobody has to remember to check.

> **Straight about this.** It currently sweeps 4 of 48 keyword stations, because that's what the free search-API tier pays for. Breadth therefore moves in 25% steps and most of the eight fault lines stay dark. Widening back out to 8 stations costs roughly $25 per 1,000 searches — the code already supports it, so it's a budget call, not an engineering one.

### 06. North Star Headquarters — *Demo*
**https://north-star-hq.vercel.app**

A live 3D mission-control room for watching a coordinated team of AI SEO agents work a project — Compass, Agent Roster, Mission Queue, Command Bar, Executive Brief.

**Where I think it helps us.** The most visual thing I've built. It's the piece for a pitch, a boardroom or a conference stand — it makes “a team of agents on your account” something people can watch instead of imagine.

What it does:

- Walk in with **no login at all** — a first-launch wizard asks you to name your headquarters, then opens the room.
- Watch agents pick up missions, work a queue and file an executive brief.
- Nothing to provision before a demo. Open the link and it's running.

> **Straight about this.** The project inside it is fictional (“Aurora Outdoor Co.”) and the activity is seeded demo content. That was a deliberate security decision: it was forked out of RankForge precisely because it had been sharing RankForge's real login and real project data, which meant a demo link could have shown a real customer's account. It now has its own accounts, its own cookies, and no connection to RankForge's database, customers or deployments.

### 07. The Free SEO Tools — *Production*
**https://tmg-seo-tools.vercel.app**

Five single-purpose tools that fetch the page you give them and report what is genuinely in the HTML. No account, no email wall, nothing stored.

**Where I think it helps us.** The zero-friction front door. Nothing to sign up for, so there's no reason for a prospect not to try one — and they're the clearest proof of the standard everything else here is held to.

The five:

- **SEO audit** — scores technical, content, schema and AI readiness, issues in priority order — https://tmg-seo-tools.vercel.app/seo-audit
- **Keyword placement** — where a keyword appears, and where it doesn't — https://tmg-seo-tools.vercel.app/keyword-check
- **AI search readiness** — can ChatGPT, Perplexity and AI Overviews parse and quote this page — https://tmg-seo-tools.vercel.app/ai-readiness
- **Google snippet preview** — the real title and description, with the truncation point marked — https://tmg-seo-tools.vercel.app/serp-preview
- **Structured data check** — schema emitted, schema missing, details incomplete — https://tmg-seo-tools.vercel.app/schema-check

---

## How these are secured

Checked against the live sites on 10 December 2026, not copied out of documentation. Where a posture is weaker than it should be, I've said so rather than left it out.

**Every response is hardened.** All five production tools return a complete set of browser security headers on every response — checked live against the running sites, not read off a config file. Headers returned: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, `CSP frame-ancestors`, `X-DNS-Prefetch-Control`.

**No credentials ever reach the browser.** Every paid API key — search data, AI, page speed — is held server-side as an encrypted secret and used only from server code. No key is readable by a visitor or by anything running client-side.

**HTTPS everywhere, with no opt-out.** Every tool is TLS-only, with HSTS telling browsers never to attempt an insecure connection to these hostnames again. There is no plain-HTTP path to fall back to.

**Writes to a live site are fenced.** RankForge is the only tool that writes anywhere. Changes are scoped to titles, meta descriptions, schema and internal links — never arbitrary code. The old value is captured first, the new one is read back to confirm it, and every change reverses in one click. Nothing is one-way.

**Demos can't touch production data.** The demo app was split out of the production codebase specifically so a shareable URL could never serve a real customer's account. Separate accounts, separate cookies, separate seeded data, no shared database.

**Deploys are integrity-checked.** One tool ships with a sealed cryptographic manifest of every file a working deployment needs. The build refuses to publish if anything a release depends on changed unexpectedly — a tampered deploy fails loudly instead of going live quietly.

**There's no data collected to lose.** The five free tools keep no account, ask for no email and store nothing. Smaller surface, smaller risk: there is no user database behind them to breach.

**This page runs no JavaScript at all.** It's one static file served with a Content Security Policy of `script-src 'none'`, and it's set to noindex so it stays an internal document. Even the thing I'm using to show you the work is locked down.

**The one caveat.** Daily Vision is the single page not yet behind that full header set in its current deployment — it predates the pass that hardened the others, and the configuration is committed and applies on its next publish. Its real exposure is the lowest of anything here: a static page with no forms, no inputs, no live data connection and no outbound requests, served with indexing blocked.

---

## Everything on one line

| Tool | In one line | Status | Link |
|---|---|---|---|
| RankForge | Audits WordPress, deploys the fix, verifies it, measures the outcome | Production | https://tmac-nu.vercel.app |
| Citation Gap | Scores a page against the top 10 *and* the AI Overview, with paste-ready fixes | Production | https://citation-gap.vercel.app |
| Daily Vision | Single-screen marketing command centre in KR's brand | Concept build | https://daily-vision-lake.vercel.app |
| SEO Competitor Intelligence | Live top 10 + competitor crawl + prioritised gap analysis | Production | https://seo-competitor-intelligence.vercel.app |
| SERP Quake | Seismograph for Google updates — magnitude, breadth, named events | Live instrument | https://tyleramcgrath-ops.github.io/tmac/serp-quake/ |
| North Star Headquarters | 3D mission control for a team of AI SEO agents | Demo | https://north-star-hq.vercel.app |
| The Free SEO Tools | Five no-login page scanners: audit, keyword, AI readiness, snippet, schema | Production | https://tmg-seo-tools.vercel.app |

---

## The standard I hold them to

**Never a number I didn't measure.** No tool here estimates search volume it can't see, forecasts a position change, or prints a confident figure over missing data. Where a source isn't connected, the tool says so in plain language instead of filling the gap. The AI features are constrained to data that was actually extracted and are forbidden from inventing any of it.

**No promises about rankings.** These say a page follows Google's guidelines and keeps up with them. They don't say it will rank. Every scoring system is built so the honest action is the one that earns the points — if a feature could be gamed, I treat that as a bug in the scoring.

**Verify, don't assume.** The pattern runs through all of it: read the change back off the live site rather than trusting the write; check live headers rather than citing the config. Every claim on this page was re-verified against the running systems before I wrote it.

**Built to be handed over.** Automated test suites gate every change, builds verify their own integrity before publishing, and the scheduled jobs carry guards so an outage can't be mistaken for a real signal. None of this depends on me being in the room.

---

Prepared 10 December 2026. Every link opens the running tool; status, security posture and limits were verified against the live systems on that date.

Happy to walk any of these through live, or wire Daily Vision up to real data first if that's the more useful conversation.
