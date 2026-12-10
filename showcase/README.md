# The Toolkit — capability showcase

A single static page cataloguing every live tool in this repo: what each does, what you can do
with it, its live link, how it's secured, and which are production versus demo.

- `index.html` — the whole page. One file, no build step, no JavaScript.
- `vercel.json` — security headers plus `noindex` (this is an internal document, not a marketing page).
- `TOOLS.md` — the same content as a plain document, for pasting into email or a deck.

## Rules for editing this

Everything on the page is a verified claim, not a pitch. If you change a fact, re-verify it first:

- **Live status** — `curl -s -o /dev/null -w '%{http_code}' <url>`
- **Security headers** — `curl -sI <url>` and count what's actually returned
- **Demo labelling** — a tool whose data is seeded, fictional or placeholder must say so on its own
  card, in the at-a-glance table, and in its own repo README. Those three must never disagree.

Do not add a number the tools can't measure, and do not soften a stated limit. The page's value to a
reader is that its caveats are real.
