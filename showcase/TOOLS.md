# The Toolkit

**Nine working tools for search and AI visibility.**
Internal capability review · verified against the live systems 10 December 2026.

Every tool below is live right now. Each link opens the running tool — there is nothing here you
have to imagine working. Where something is a demo or a concept, it says so. Nothing is dressed up
as more than it is.

| | |
|---|---|
| Tools live | 9 |
| Production apps | 6 |
| Security headers returned by each production app | 7 of 7 |
| API keys reachable from a browser | 0 |

---

## Production tools

Running, open and usable today. No logins to hand out, no sandbox to provision.

### RankForge
**https://tmac-nu.vercel.app**

SEO for WordPress that doesn't stop at a to-do list — it makes the change, checks it stuck, then
measures whether it worked.

What you can do with it:

- Run a full-site crawl and audit of a WordPress site. The first one is free, with no card.
- Get evidence-backed fixes and deploy the approved ones straight to the live site, instead of
  emailing a spreadsheet to a developer.
- Every write is read back off the live page to confirm it actually took effect — "applied" is never
  taken on trust.
- One-click rollback from a durable before/after record of every change.
- Fourteen days later it pulls real Search Console numbers and reports whether the change moved
  anything.
- Auto-detects Yoast, Rank Math or All in One SEO and writes to the exact field that plugin renders
  from.

### The Free SEO Tools
**https://tmg-seo-tools.vercel.app**

Five single-purpose tools that fetch the page you give them and report what is genuinely in the
HTML. No account, no email wall, nothing stored.

- **SEO audit** — https://tmg-seo-tools.vercel.app/seo-audit — scores technical, content, schema and
  AI readiness, then lists every issue in priority order.
- **Keyword placement check** — https://tmg-seo-tools.vercel.app/keyword-check — where a keyword
  appears (title, H1, H2s, description, opening copy, URL) and where it doesn't.
- **AI search readiness** — https://tmg-seo-tools.vercel.app/ai-readiness — whether ChatGPT,
  Perplexity and AI Overviews can parse and quote the page.
- **Google snippet preview** — https://tmg-seo-tools.vercel.app/serp-preview — the real title and
  meta description as Google renders them, with the truncation point marked.
- **Structured data check** — https://tmg-seo-tools.vercel.app/schema-check — which schema types the
  page emits, which it's missing for its type, and any incomplete business details.

Why they're worth showing: they're the cleanest proof of our standard. They won't estimate search
volume or forecast a position change, because no on-page scan can know those. And they're a
zero-friction entry point for a prospect — there is nothing to sign up for.

### SEO Competitor Intelligence
**https://seo-competitor-intelligence.vercel.app**

Enter a page and a keyword. It pulls the live Google top 10, crawls every competitor page, and
returns a side-by-side gap analysis with a prioritised action plan — in Kaufman Rossin's brand.

What you can do with it:

- See the live top 10, plus featured snippets, People Also Ask and related searches.
- Full extraction on every page: titles, headings, canonical, indexability, word count, images and
  alt text, internal/external links, Open Graph and Twitter cards, JSON-LD and microdata schema with
  required-property validation.
- **Content gap** — missing topics, terms and questions, with a recommended word count and a 0–100
  gap score.
- **Schema gap** — with ready-to-paste JSON-LD for whatever's missing.
- Core Web Vitals (LCP, CLS, INP, FCP) for your page and the top competitors, from Google PageSpeed
  Insights.
- Eight 0–100 scores — overall, content, technical, schema, authority, speed, intent match, AI
  readiness — each with a plain-English explanation of how it was computed.
- An AI-written executive summary, improved titles and metas, a recommended heading outline, content
  sections and FAQ suggestions — generated only from the data that was actually extracted.
- Export as PDF, CSV or raw JSON. Reopen, re-run or delete any past report.

### Citation Gap
**https://citation-gap.vercel.app**

Ranking in the top 10 is no longer the finish line — the AI Overview sits above it. This scores a
page against both and hands back exactly what to change.

What you can do with it:

- Scan the live Google top 10 *and* the AI Overview for any keyword.
- Score your page against both at once: classic ranking signals and AI-citation signals.
- Get an ordered list of changes, each with a ready-to-paste prompt, so the rewrite is one copy away.
- It measures painted text in a real headless browser, so what it scores is what a reader actually
  sees — not just what's in the source.

### SaySites
**https://saysites.vercel.app**

Tell it about the business; it builds a clean, fast website built to compete on merit in organic
search rather than on ad spend.

What you can do with it:

- Describe a business in plain language and get a working site, then keep editing it by asking.
- Import and move an existing site, with redirects handled.
- A Visibility Score and guided quests that only ever reward the honest action — the scoring is
  deliberately built so keyword stuffing, doorway pages and fake reviews cannot earn points.
- Every site is rendered live by one platform, so a Google-policy change reaches every site at once.
- The redesign preview, the site move, redirects and the review tools are free by design, because
  they cost nothing to run.

### SERP Quake
**https://tyleramcgrath-ops.github.io/tmac/serp-quake/**

A seismograph for Google's algorithm. It reads the top 10 for a fixed network of keywords on a
schedule and turns how hard those results moved into an earthquake-style magnitude.

How to read it:

- **M2 is an ordinary day.** Every +3 means the whole network is shaking twice as hard. Big core
  updates land around M7–M9.
- It answers the question every client asks the morning after a drop: *was that us, or was that
  Google?*
- Event detection is borrowed from real seismology (an STA/LTA picker), so a genuine update gets
  flagged and named rather than lost in daily churn.
- It runs itself twice a day on a schedule and publishes the dashboard automatically.

Honest limits:

- It currently sweeps **4 keyword stations, not the full 48** — that is what the free search-API tier
  pays for. Breadth therefore moves in 25% steps, and most of the eight "fault lines" stay dark.
- Widening back out to 8 stations needs a paid search-API tier (roughly $25 per 1,000 searches). The
  code already supports it; it is a budget decision, not an engineering one.

---

## Demonstrations and concepts

These two are built to be *shown*, not run against a live client account. They are labelled that way
here for the same reason they're labelled that way in their own code: a demo URL that quietly serves
real customer data is a liability, and we designed against it deliberately.

### Daily Vision — concept dashboard
**https://daily-vision-lake.vercel.app**

A single-screen marketing command centre for Kaufman Rossin: SEO performance, AI citation
visibility, the content engine, social media, marketing automation, brand rollout and model
performance, all in the firm's own brand system.

What it's for:

- It shows what "one screen the whole marketing function reports from" would actually look like — the
  layout, the metric hierarchy, the brand treatment, the eight panels.
- It exists so the design and information architecture can be agreed before anyone spends a sprint
  wiring data sources.
- It carries the full Kaufman Rossin brand system — colours, and the Museo Slab / Museo Sans
  typography stack with its web fallbacks — so it reads as a firm asset, not a vendor template.

Be precise about this:

- The figures on it are **illustrative placeholders**. It is a static page that makes zero network
  requests and connects to no live data source yet.
- That is by design at this stage — and it is also why it is the safest thing on this list to hand
  round: it holds no real data, collects nothing, and is served with search engines explicitly
  blocked.
- Wiring the SEO and AI-citation panels to real data is a known, scoped next step. The tools that
  would feed them are the production ones above.

### North Star Headquarters — demo
**https://north-star-hq.vercel.app**

A live 3D mission-control room for watching a coordinated team of AI SEO agents work a project:
Compass, Agent Roster, Mission Queue, Command Bar and Executive Brief.

What you can do with it:

- Walk in with no login at all. A first-launch wizard asks you to name your headquarters and the
  site you'd manage, then opens the room.
- Watch agents pick up missions, work a queue and file an executive brief. It is the clearest way to
  show a client what "a team of agents on your account" actually means.
- It is the most visual thing we own, which makes it the right piece for a boardroom or a trade show.

Be precise about this:

- The project inside it is **fictional** ("Aurora Outdoor Co."), and the recommendations and activity
  are seeded demo content.
- This was a deliberate security decision. It was forked out of RankForge precisely because it had
  been sharing RankForge's real login and real project data — which meant a demo link could have
  shown a real customer's account. It now has its own accounts, its own session cookies, and no
  connection to RankForge's database, customers or deployments.

---

## How these are secured

Everything in this section was verified against the live sites on 10 December 2026, not taken from
documentation. Where a posture is weaker than it should be, it is stated plainly rather than omitted.

**Every response is hardened.** All six production apps return a complete set of browser security
headers on every response, checked live: `Strict-Transport-Security`, `X-Content-Type-Options:
nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN`, a Content Security
Policy restricting `frame-ancestors` to `'self'`, and `X-DNS-Prefetch-Control`. Before a recent pass
they returned only transport security; they now return all seven.

**No credentials ever reach the browser.** Every paid API key — search data, AI, page speed — is held
server-side as an encrypted environment secret and used only from server code. Nothing sensitive is
compiled into a page, and no key is readable by a visitor or by anything running client-side.

**HTTPS everywhere, with no opt-out.** Every tool is served over TLS only, with HSTS instructing
browsers never to attempt an insecure connection to these hostnames again. There is no plain-HTTP
path to switch to.

**Clickjacking and embedding are handled deliberately.** Pages refuse to be framed by third-party
sites. The one exception is a purpose-built embeddable widget, which is intentionally frameable and
scoped to exactly that job — so the exception is a design decision with a boundary, not an oversight.

**Writes to a client's live site are fenced.** RankForge is the only tool that writes anywhere.
Changes are scoped to specific fields — titles, meta descriptions, schema, internal links; never
arbitrary code. The previous value is captured first, the new value is read back off the live site to
confirm it, and every change is reversible in one click from a durable record. Nothing is one-way.

**Demos cannot touch production data.** The demo app was split out of the production codebase
specifically so a shareable URL could never serve a real customer's account: separate accounts,
separate cookies, separate seeded data, no shared database.

**Deploys are integrity-checked.** One tool ships with a sealed cryptographic manifest of every file
a working deployment needs; the build refuses to publish if anything a release depends on has changed
unexpectedly. A broken or tampered deploy fails loudly instead of going live quietly.

**There is no data collected to lose.** The five free tools keep no account, ask for no email and
store nothing. Smaller surface, smaller risk: there is no user database behind them to breach.

**One switch controls billing.** Payment and metering across the whole estate sit behind a single,
reversible configuration switch, currently off. That is why every tool here is fully open to click
through right now, and why turning commercial terms on later is a one-line change rather than a
rebuild.

**Stated plainly:** the Daily Vision concept dashboard is the one page not behind the full header set
in its current deployment — it predates that pass, and the configuration for it is now committed and
applies on its next publish. In practice its exposure is the lowest of anything here: it is a static
page with no forms, no inputs, no live data connection and no outbound requests, and it is served
with search-engine indexing explicitly blocked.

---

## At a glance

| Tool | In one line | Status | Live link |
|---|---|---|---|
| RankForge | Audits a WordPress site, deploys the fix, verifies it, measures the outcome | Production | https://tmac-nu.vercel.app |
| Free SEO Tools | Five no-login page scanners: audit, keyword, AI readiness, snippet, schema | Production | https://tmg-seo-tools.vercel.app |
| SEO Competitor Intelligence | Live top 10 + full competitor crawl + prioritised gap analysis, KR-branded | Production | https://seo-competitor-intelligence.vercel.app |
| Citation Gap | Scores a page against the top 10 *and* the AI Overview, with paste-ready fixes | Production | https://citation-gap.vercel.app |
| SaySites | Describe a business, get a fast site built to compete in organic search on merit | Production | https://saysites.vercel.app |
| SERP Quake | Seismograph for Google updates — magnitude, breadth and named events | Live instrument | https://tyleramcgrath-ops.github.io/tmac/serp-quake/ |
| Daily Vision | Single-screen marketing command centre for Kaufman Rossin | Concept · placeholder figures | https://daily-vision-lake.vercel.app |
| North Star HQ | 3D mission control for a team of AI SEO agents | Demo · fictional data | https://north-star-hq.vercel.app |

---

## The standard we hold these to

This is the part that is harder to build than the interfaces, and it is the reason these tools can go
in front of a client without a caveat.

**Never a number we didn't measure.** No tool here estimates search volume it cannot see, forecasts a
position change, or prints a confident figure over missing data. Where a data source is not
connected, the tool says so in plain language instead of filling the gap. The AI features are
explicitly constrained to the data that was actually extracted and are forbidden from inventing any
of it.

**No promises about rankings.** We say a site follows Google's guidelines and keeps up with them. We
do not say it will rank. Every scoring system is built so the honest action is the one that earns the
points — if a feature could be gamed, that is treated as a bug in the scoring.

**Verify, don't assume.** The pattern runs through everything: read the change back off the live site
rather than trusting the write; check the live headers rather than citing the config; run the test
suite and report the real count. Every claim in this document was re-verified against the running
systems before it was written.

**Shipping discipline.** Automated test suites gate every change, builds verify their own integrity
before publishing, and the scheduled data-collection jobs carry explicit guards so an outage or a
mistimed run cannot be mistaken for a real signal. Operating cost is tracked per run and sized to the
budget on purpose.
