# KR Content Builder (live site)

The Kaufman Rossin Content Builder v6, running as a live site with the competitor tools built in.

- `index.html` is the v6 page, unchanged in look and flow, plus:
  - a small bridge so drafting works outside a Claude artifact: Claude calls go to `/api/sample`, downloads use the browser.
  - **Competitor research** now searches the live web through Claude, instead of linking out to Google, Perplexity and KR Intelligence.
  - **Built-in tool 1, SEO Competitor Intelligence:** `/api/crawl` reads each competitor page on its own site and measures it (headings, length, lists, tables, figures, schema, shared concepts).
  - **Built-in tool 2, Citation Gap:** scores the draft against those pages for ranking signals and AI-citation signals, shows the fixes on the Brief and Check screens, and feeds them to Improve with Claude.
- `api/sample.js` calls Claude through Vercel AI Gateway using the deployment's own OIDC token. No API key is stored.
- `api/crawl.js` fetches only public http(s) pages, refuses private addresses, caps size and time.
- Saved work uses the same browser storage keys as the artifact (`kr-content-builder-v4`, `kr-content-builder-v4-lib`). Storage is per website, so drafts saved inside the Claude artifact do not appear here automatically; use the artifact's export or paste to carry one over.

## Rebuilding from a new v6 file

`python3 build/build.py path/to/v6.html index.html` (run from `build/`, it reads the snippets next to it).

## Sign-in (front door)

The live site opens on a login page with a guest option. Sign-in is switched on by setting
`KR_PASSWORD` on the Vercel project (Sensitive). Allowed emails: any `@kaufmanrossin.com`
address, or set `KR_EMAILS` to a comma list (or `KR_EMAIL_DOMAIN` to another domain).
When sign-in is on, `/api/sample` (AI) and `/api/crawl` (page reader) need a signed-in session;
guest view can still paste a draft, run every check and export. While `KR_PASSWORD` is unset,
the site stays open and guest view has everything.
