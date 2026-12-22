# Topics for review (prototype)

A clickable prototype of the one screen a Service Line Marketer (SLM) would use to review suggested topics. They approve a topic, reject it with a reason, or add an angle before writing starts.

**Everything in it is made up.** There are no real clients, competitors, people or scores, and every topic link goes to example.com. There is no sign-in and no AI call. Decisions are saved only in your own browser.

## Open it

Open `index.html` in a browser. There is nothing to install or build. To serve it instead: `npx serve topic-review`.

Things to try:

1. Type an angle on the first topic and choose **Approve with this angle**. The next topic opens, with **Undo** at the top.
2. Choose **Reject** and try to finish without a reason.
3. Open **Approved** to see where each topic stands.
4. Choose **See the record behind this** to see your decision saved in the shared record.
5. Switch **View as** to Business Consulting to see the screen with nothing to review.

The green strip at the top is for the prototype only. In the real screen, sign-in would decide which service line an SLM sees.

## Files

| File | What it is |
|---|---|
| `index.html`, `review.js` | The SLM screen |
| `record.html`, `record.js` | A viewer for the shared record, for the people building the tools |
| `store.js` | Saved records and the approve, reject and reopen steps. Swap `load` and `save` for a real database |
| `sample-topics.js` | 17 made-up records |
| `topic-record.schema.json` | The record format |
| `TOPIC-RECORD.md` | The record in plain words: statuses, sections, owners, rules |
| `styles.css`, `assets/` | The Kaufman Rossin look, matched to `daily-vision` |
| `screenshots/` | How it looks on a computer and a phone |

## Moving it

The folder uses nothing outside itself. Copy it to another repo and it works as is. `vercel.json` only sets headers, including one that keeps the page out of search engines.

## Not in the prototype

- The second SLM step, signing off a finished draft. The record has a place for it.
- Service line names are a sample list, not the final one.
