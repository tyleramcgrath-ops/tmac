import Link from 'next/link'

const TOOLS: [string, string, string][] = [
  ['/seo-audit', 'SEO audit', 'Scores the page on technical, content, structured data and AI readiness, then lists every issue worth fixing in priority order.'],
  ['/keyword-check', 'Keyword placement check', 'Enter a page and a target keyword. Shows exactly where the keyword appears — title, H1, H2s, description, opening copy, URL — and where it does not.'],
  ['/ai-readiness', 'AI search readiness', 'Whether ChatGPT, Perplexity and AI Overviews can actually parse and quote this page: structured data, headings, FAQ markup, answerable copy.'],
  ['/serp-preview', 'Google snippet preview', 'Your real title and meta description rendered the way Google shows them, with the truncation point marked.'],
  ['/schema-check', 'Structured data check', 'Which schema types the page emits, which ones it is missing for its type, and any incomplete business details.'],
]

export default function Home() {
  return (
    <>
      <h1>Five free SEO tools that read your actual page</h1>
      <p className="lede">
        Most free SEO tools either ask for your email or guess. These fetch the page you give them,
        parse what is really in the HTML, and show you the result. No account, no credit card,
        nothing saved.
      </p>

      <div className="tools">
        {TOOLS.map(([href, name, desc]) => (
          <Link key={href} href={href} className="tool">
            <b>{name}</b>
            <span>{desc}</span>
          </Link>
        ))}
      </div>

      <h2>What these will not do</h2>
      <p className="lede">
        They read one page at a time and report what is on it. They do not estimate search volume,
        invent a traffic forecast, or tell you a change will move you up three positions — those
        numbers require data no on-page scan has, and a tool that prints them anyway is guessing.
        Everything here is something the page itself says.
      </p>
    </>
  )
}
