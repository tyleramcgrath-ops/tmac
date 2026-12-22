# The topic record (draft 1)

One record follows a topic from the first competitor post to the published URL. Each tool adds its own section and reads the rest. The exact format is in [`topic-record.schema.json`](topic-record.schema.json); every sample topic in the prototype follows it. Open `record.html` to see one filled in.

This is a proposal. Neither existing tool's code or data format was available when it was written, so field names and score names may change once they are compared.

## The path

| Status | Meaning | Who moves it here | Section that must exist |
|---|---|---|---|
| `suggested` | Waiting for the SLM | Monitoring tool, site check, or a person | `source`, `signals`, `coverage` |
| `approved` | The SLM wants it written | SLM (first touch) | `review` |
| `rejected` | The SLM said no, with a reason | SLM (first touch) | `review` with `reason` |
| `briefed` | The brief is ready | Content builder | `brief` |
| `drafted` | A draft exists | Content builder | `draft` |
| `ready_for_sign_off` | Checks have run and the SLM can read it | Content builder | `draft.checks` |
| `signed_off` | The SLM approved the draft | SLM (second touch) | `signOff` |
| `published` | The page is live | Marketing | `publication` with `url` |

A topic can move back in two cases:

- **To `suggested`:** the SLM changes their mind before a brief exists. `review` is removed, and `history` keeps the change.
- **To `drafted`:** the SLM asks for changes at sign-off. `signOff.decision` is `changes_requested` until the next draft is ready.

## Sections and who writes them

| Section | Written by | What it holds |
|---|---|---|
| Top level | The hub | `id`, `status`, `serviceLine`, `title`, `whyNow`, `audience`, `searchPhrase`, dates |
| `externalIds` | Each tool, its own id only | The same topic's id in the monitoring tool, site check, builder, task tracker and CMS |
| `source` | Whichever tool found it | Type of suggestion, which tool, when |
| `signals` | Whichever tool found it | Each competitor post or site finding: title, URL, date, one-line takeaway |
| `coverage` | Monitoring tool | What other firms cover, what they leave out, and pages we already have |
| `review` | SLM | Decision, reviewer, date, angle, reason, note |
| `brief` | Content builder | Final phrase, questions to answer, sources, internal links, points to cover |
| `draft` | Content builder | Version, link to the draft, scores, risk flags |
| `signOff` | SLM, plus risk review | Decision, reviewer, date, note, risk clearance |
| `publication` | Marketing | Published URL, date, schema types, when it went to the site check |
| `history` | Every tool | One line per status change |

## Rules

1. **One owner per section.** A tool never edits a section it does not own.
2. **The SLM's angle stays in their own words.** It is saved in `review.angle` and copied unchanged to `brief.angle`.
3. **A rejection needs a reason**, so the monitoring tool can suggest better topics. "Something else" also needs a note.
4. **Each tool keeps its own ids.** They are matched through `externalIds`.
5. **The article text is not in the record.** `draft.url` points to it.
6. **History is only added to**, never edited.
