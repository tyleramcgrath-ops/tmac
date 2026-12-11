**Subject:** Some search / AI-visibility tools I've been building

Hi all,

Over the past while I've been building a set of tools around search and AI visibility — partly to solve things that kept coming up in our own work, partly to see how far I could take them. They're all running and you can click into any of them. I've put them on one page here:

**https://tmg-toolkit-showcase.vercel.app**

I'm not pitching these as finished products, and I'm not asking anyone to change how they work today. I'd just like you to see them, and I think a couple of them could genuinely be useful to us down the road.

A quick guide to what's there:

- **RankForge** — audits a WordPress site, then actually applies the approved fix to the live page and checks two weeks later whether it moved anything. The point is closing the gap between "we know what's wrong" and "it's fixed and proven."
- **Citation Gap** — scores a page against both the top-10 results and the AI Overview, and hands back a specific list of what to change. It's aimed at the question clients are starting to ask: why does the AI answer quote someone else?
- **Daily Vision** — a single-screen marketing command centre, built in our brand. This is the one I'd most like your reaction to. It's a concept build, not wired to live data — think of it as the argument for what our reporting could look like.
- **SEO Competitor Intelligence** — built for KR work. Produces a client-ready competitive report where every number is measured rather than estimated.
- **SERP Quake** — a running instrument that watches search results daily and gives a magnitude score when Google shifts. It answers the "was that us or was that Google?" question with a dated answer.
- **North Star Headquarters** — a demonstration environment with seeded fictional data. The most visual thing here, and the one built for showing rather than using.
- **Free SEO Tools** — five small tools with no signup: audit, keyword check, AI readiness, SERP preview, schema check.

Two of those (Daily Vision and North Star HQ) are labelled on the page as a concept build and a demo — I'd rather be clear about that up front than have anyone click expecting live data.

On security, since it'll come up: the production tools are HTTPS-only with a full set of browser security headers, API keys live server-side and never reach the browser, the demo environment is deliberately separated from any real customer data, and the free tools store nothing — no accounts, no emails. The showcase page itself runs no JavaScript at all and is set to noindex, so it stays internal. There's a fuller breakdown in the "How these are secured" section on the page.

Have a look when you get a minute. If anything strikes you as useful — or as missing something obvious — I'd like to hear it, and I'm happy to walk anyone through any of them.

Thanks,
Tyler
