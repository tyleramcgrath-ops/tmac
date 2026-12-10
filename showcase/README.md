# The Toolkit — capability showcase

A personal, first-person catalogue of the seven live tools in this repo: what each does, where it
helps a marketing team, its live link, how it's secured, and which are live versus demonstrations.

Three layouts, same content. The reader can switch between them from the row at the top of any page.

| File | Served at | Look |
|---|---|---|
| `index.html` | `/` | **Control Room** — dark, instrument panel, numbered full-width rows |
| `v2.html` | `/v2` | **Editorial** — warm paper, Fraunces display serif, magazine columns |
| `v3.html` | `/v3` | **Bento** — dark bento grid, varied tile spans, neon accents |

Also here:

- `TOOLS.md` — the same content as a plain document, for email or a deck. Generated, not hand-written.
- `vercel.json` — security headers, `script-src 'none'`, and `noindex` (internal document).

## Voice

First person singular. These are tools one person built and is showing to colleagues — "here's what
I've been working on and where I think it helps us." Not a vendor pitch and not a team announcement.
Don't rewrite it into "we".

## Rules for editing this

Everything here is a verified claim, not a pitch. If you change a fact, re-verify it first:

- **Live status** — `curl -s -o /dev/null -w '%{http_code}' <url>`
- **Security headers** — `curl -sI <url>` and count what's actually returned
- **Demo labelling** — a tool whose data is seeded, fictional or placeholder must say so on its own
  card, in the at-a-glance table, and in its own repo README. Those three must never disagree.

Demos are deliberately **not** quarantined into a separate section — they sit in the main sequence
with their own badge and a "Straight about this" note. Keep it that way; isolating them reads as
apologising for them.

Do not add a number the tools can't measure, and do not soften a stated limit. The page's value to a
reader is that its caveats are real.

## Regenerating

All four content files are emitted by one script so the three layouts can never drift apart:

```
python3 -I /path/to/build.py        # writes index.html, v2.html, v3.html, TOOLS.md
```

The script and its content table live alongside this repo's working notes. If it's gone, edit the
HTML directly — but change all three layouts together, and re-run the render check below.

## Render check

```
node -e "require('playwright')"     # resolves from the repo root
```

Then load each file at 1440px and 390px and confirm: no console errors, no horizontal overflow.
