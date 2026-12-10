import sys, html, io, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _content import TOOLS

OUT = os.path.dirname(os.path.abspath(__file__))

LEDE = """I've been building a set of tools for search and AI visibility, and this is all of them in one
place. Every link here opens the running thing — nothing on this page is a slide or a mock-up you have
to imagine working."""

LEDE2 = """I think several of these could pull real weight for us. A couple were built against Kaufman Rossin
work directly. Two are deliberately demonstrations rather than live systems, and those say so on
their own card — I'd rather you trust the labels than be impressed by them."""

SEC = [
 ("Every response is hardened",
  "All five production tools return a complete set of browser security headers on every response — checked live against the running sites, not read off a config file.",
  ["Strict-Transport-Security","X-Content-Type-Options: nosniff","Referrer-Policy","Permissions-Policy","X-Frame-Options","CSP frame-ancestors","X-DNS-Prefetch-Control"]),
 ("No credentials ever reach the browser", "Every paid API key — search data, AI, page speed — is held server-side as an encrypted secret and used only from server code. No key is readable by a visitor or by anything running client-side.", None),
 ("HTTPS everywhere, with no opt-out", "Every tool is TLS-only, with HSTS telling browsers never to attempt an insecure connection to these hostnames again. There is no plain-HTTP path to fall back to.", None),
 ("Writes to a live site are fenced", "RankForge is the only tool that writes anywhere. Changes are scoped to titles, meta descriptions, schema and internal links — never arbitrary code. The old value is captured first, the new one is read back to confirm it, and every change reverses in one click. Nothing is one-way.", None),
 ("Demos can't touch production data", "The demo app was split out of the production codebase specifically so a shareable URL could never serve a real customer's account. Separate accounts, separate cookies, separate seeded data, no shared database.", None),
 ("Deploys are integrity-checked", "One tool ships with a sealed cryptographic manifest of every file a working deployment needs. The build refuses to publish if anything a release depends on changed unexpectedly — a tampered deploy fails loudly instead of going live quietly.", None),
 ("There's no data collected to lose", "The five free tools keep no account, ask for no email and store nothing. Smaller surface, smaller risk: there is no user database behind them to breach.", None),
 ("This page runs no JavaScript at all", "It's one static file served with a Content Security Policy of <code>script-src 'none'</code>, and it's set to noindex so it stays an internal document. Even the thing I'm using to show you the work is locked down.", None),
]

STD = [
 ("Never a number I didn't measure",
  "No tool here estimates search volume it can't see, forecasts a position change, or prints a confident figure over missing data. Where a source isn't connected, the tool says so in plain language instead of filling the gap. The AI features are constrained to data that was actually extracted and are forbidden from inventing any of it."),
 ("No promises about rankings",
  "These say a page follows Google's guidelines and keeps up with them. They don't say it will rank. Every scoring system is built so the honest action is the one that earns the points — if a feature could be gamed, I treat that as a bug in the scoring."),
 ("Verify, don't assume",
  "The pattern runs through all of it: read the change back off the live site rather than trusting the write; check live headers rather than citing the config. Every claim on this page was re-verified against the running systems before I wrote it."),
 ("Built to be handed over",
  "Automated test suites gate every change, builds verify their own integrity before publishing, and the scheduled jobs carry guards so an outage can't be mistaken for a real signal. None of this depends on me being in the room."),
]

VARIANTS = [("index","Control Room"),("v2","Editorial"),("v3","Bento")]

def switcher(cur):
    out = ['<nav class="sw" aria-label="Layout options"><span class="sw-l">Same content, three looks:</span>']
    for slug, name in VARIANTS:
        href = "/" if slug == "index" else "/" + slug
        cls = "on" if slug == cur else ""
        out.append(f'<a class="{cls}" href="{href}">{name}</a>')
    out.append('</nav>')
    return "".join(out)

def head(title, desc, css, cur, fonts=""):
    return f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex, nofollow">
{fonts}<style>{css}</style>
</head><body>"""

def subs(t, cls="sub"):
    if not t.get('sub'): return ""
    rows = "".join(
      f'<a href="{t["url"]}{p}" target="_blank" rel="noopener"><b>{n}</b><span>{d}</span></a>'
      for p, n, d in t['sub'])
    return f'<div class="{cls}">{rows}</div>'

def bullets(t):
    if not t['bullets']: return ""
    return "<ul>" + "".join(f"<li>{b}</li>" for b in t['bullets']) + "</ul>"

def honest(t, label="Straight about this"):
    if not t['honest']: return ""
    return f'<div class="hon"><b>{label}</b><p>{t["honest"]}</p></div>'

STATS = [("7","Tools, all live"),("5","Running on real data"),("2","Demonstrations, labelled"),("7/7","Security headers")]

# ============================== A — CONTROL ROOM ==============================
CSS_A = """
:root{--bg:#070b12;--pan:#0d141f;--pan2:#111a27;--ln:#1b2838;--ln2:#2b3d53;
--ink:#eaf1f9;--i2:#9bb0c7;--i3:#64798f;--a:#63e6a0;--b:#5ac8fa;--w:#ffc857;--v:#b69cff;
--m:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;--s:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--s);font-size:16px;line-height:1.65;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;
background:radial-gradient(1100px 620px at 8% -8%,rgba(99,230,160,.13),transparent 62%),
radial-gradient(900px 560px at 92% 2%,rgba(90,200,250,.11),transparent 62%),
radial-gradient(700px 500px at 50% 108%,rgba(182,156,255,.08),transparent 62%)}
.w{max-width:1180px;margin:0 auto;padding:0 20px;position:relative;z-index:1}
a{color:var(--b);text-decoration:none}a:hover{text-decoration:underline}
.sw{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:18px 0 0;font-family:var(--m);font-size:11px}
.sw-l{color:var(--i3);letter-spacing:.1em;text-transform:uppercase;margin-right:4px}
.sw a{color:var(--i2);border:1px solid var(--ln);border-radius:999px;padding:5px 12px;letter-spacing:.06em}
.sw a:hover{border-color:var(--ln2);color:var(--ink);text-decoration:none}
.sw a.on{color:#07140d;background:var(--a);border-color:var(--a);font-weight:600}
header{padding:62px 0 40px}
.eye{font-family:var(--m);font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--a);display:flex;align-items:center;gap:10px;margin:0 0 22px}
.eye i{width:7px;height:7px;border-radius:50%;background:var(--a);box-shadow:0 0 0 4px rgba(99,230,160,.15);animation:p 2.6s ease-in-out infinite}
@keyframes p{0%,100%{box-shadow:0 0 0 4px rgba(99,230,160,.15)}50%{box-shadow:0 0 0 9px rgba(99,230,160,0)}}
h1{font-size:clamp(36px,6.6vw,74px);line-height:.98;letter-spacing:-.035em;margin:0 0 26px;font-weight:800;
background:linear-gradient(165deg,#fff 18%,#8fa6bd 112%);-webkit-background-clip:text;background-clip:text;color:transparent}
h1 em{font-style:normal;background:linear-gradient(100deg,var(--a),var(--b));-webkit-background-clip:text;background-clip:text;color:transparent}
.lede{font-size:clamp(17px,2vw,20px);color:var(--i2);max-width:68ch;margin:0 0 20px}
.lede b{color:var(--ink);font-weight:600}.lede i{color:var(--ink);font-style:italic}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:1px;background:var(--ln);
border:1px solid var(--ln);border-radius:16px;overflow:hidden;margin:36px 0 0}
.st{background:var(--pan);padding:20px}
.st b{display:block;font-size:32px;line-height:1;letter-spacing:-.03em}
.st span{display:block;font-family:var(--m);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--i3);margin-top:9px}
section{padding:54px 0;border-top:1px solid var(--ln);margin-top:54px}
h2{font-size:clamp(24px,3.4vw,36px);letter-spacing:-.025em;margin:0 0 12px;font-weight:750}
.sub2{color:var(--i2);max-width:74ch;margin:0 0 38px}
/* rows */
.row{display:grid;grid-template-columns:86px 1fr 1fr;gap:28px;padding:34px 0;border-top:1px solid var(--ln);position:relative}
.row:first-of-type{border-top:none}
.row:hover .num{color:var(--a);border-color:var(--a)}
.num{font-family:var(--m);font-size:13px;color:var(--i3);border-left:2px solid var(--ln);padding-left:14px;transition:.2s;align-self:start;padding-top:6px}
.rl h3{font-size:clamp(22px,2.6vw,30px);margin:0 0 4px;letter-spacing:-.02em;font-weight:720;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.tag{font-family:var(--m);font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;padding:5px 10px;border-radius:999px;
border:1px solid rgba(99,230,160,.34);color:var(--a);background:rgba(99,230,160,.08);font-weight:500}
.tag.demo{border-color:rgba(255,200,87,.36);color:var(--w);background:rgba(255,200,87,.08)}
.tag.concept{border-color:rgba(182,156,255,.38);color:var(--v);background:rgba(182,156,255,.09)}
.tag.live{border-color:rgba(90,200,250,.36);color:var(--b);background:rgba(90,200,250,.08)}
.one{color:var(--ink);font-size:16.5px;margin:12px 0 18px}
.helps{border-left:2px solid var(--a);padding:2px 0 2px 16px;color:var(--i2);font-size:15px;margin:0 0 20px}
.helps b{display:block;font-family:var(--m);font-size:9.5px;letter-spacing:.15em;text-transform:uppercase;color:var(--a);margin-bottom:6px;font-weight:600}
.row.demo .helps,.row.concept .helps{border-left-color:var(--w)}
.row.concept .helps{border-left-color:var(--v)}
.row.demo .helps b{color:var(--w)}.row.concept .helps b{color:var(--v)}
.go{display:inline-flex;align-items:center;gap:9px;font-family:var(--m);font-size:12.5px;font-weight:600;color:var(--ink);
border:1px solid var(--ln2);border-radius:10px;padding:10px 15px;background:rgba(255,255,255,.03);transition:.16s}
.go:hover{background:rgba(99,230,160,.12);border-color:rgba(99,230,160,.45);text-decoration:none;transform:translateX(3px)}
.host{font-family:var(--m);font-size:11px;color:var(--i3);margin-left:12px}
.rr{padding-top:4px}
.cap{font-family:var(--m);font-size:9.5px;letter-spacing:.15em;text-transform:uppercase;color:var(--i3);margin:0 0 10px}
ul{margin:0 0 20px;padding-left:19px;color:var(--i2);font-size:15px}li{margin-bottom:8px}
li::marker{color:var(--a)}.row.demo li::marker{color:var(--w)}.row.concept li::marker{color:var(--v)}
.sub{border:1px dashed var(--ln2);border-radius:12px;padding:6px 16px;margin:0 0 20px;background:rgba(255,255,255,.015)}
.sub a{display:block;padding:11px 0;border-bottom:1px solid var(--ln);font-size:14px;color:var(--i2)}
.sub a:last-child{border-bottom:none}.sub a:hover{color:var(--b);text-decoration:none}
.sub b{color:var(--ink);font-weight:650;margin-right:7px}
.hon{background:rgba(255,200,87,.055);border:1px solid rgba(255,200,87,.2);border-radius:12px;padding:16px 18px;margin:0 0 4px}
.hon b{display:block;font-family:var(--m);font-size:9.5px;letter-spacing:.15em;text-transform:uppercase;color:var(--w);margin-bottom:7px}
.hon p{margin:0;color:var(--i2);font-size:14.5px}
/* security */
.sec{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px}
.sb{background:var(--pan);border:1px solid var(--ln);border-radius:16px;padding:24px;transition:border-color .18s}
.sb:hover{border-color:var(--ln2)}
.sb h3{margin:0 0 10px;font-size:17px;font-weight:680;display:flex;gap:10px;align-items:flex-start}
.sb h3 i{width:6px;height:6px;border-radius:50%;background:var(--a);flex-shrink:0;margin-top:.62em}
.sb p{margin:0;color:var(--i2);font-size:14.5px}
.sb code{font-family:var(--m);font-size:12.5px;color:var(--a)}
.hd{display:flex;flex-wrap:wrap;gap:7px;margin-top:15px}
.hd span{font-family:var(--m);font-size:11px;background:rgba(99,230,160,.08);border:1px solid rgba(99,230,160,.22);color:var(--a);padding:4px 9px;border-radius:7px}
.note{background:rgba(90,200,250,.055);border:1px solid rgba(90,200,250,.2);border-left:3px solid var(--b);border-radius:12px;padding:20px 22px;margin-top:26px}
.note p{margin:0;color:var(--i2);font-size:14.5px}.note b{color:var(--ink)}
/* table */
.ts{overflow-x:auto;border:1px solid var(--ln);border-radius:16px}
table{width:100%;border-collapse:collapse;font-size:14px;min-width:640px}
th,td{text-align:left;padding:14px 18px;border-bottom:1px solid var(--ln)}
th{font-family:var(--m);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--i3);background:var(--pan);font-weight:500}
tr:last-child td{border-bottom:none}td{color:var(--i2)}td:first-child{color:var(--ink);font-weight:650}
.ok{color:var(--a);font-family:var(--m);font-size:12px}.dm{color:var(--w);font-family:var(--m);font-size:12px}
.cn{color:var(--v);font-family:var(--m);font-size:12px}.lv{color:var(--b);font-family:var(--m);font-size:12px}
footer{padding:46px 0 72px;border-top:1px solid var(--ln);margin-top:54px;color:var(--i3);font-size:13.5px}
footer p{margin:0 0 7px;max-width:70ch}
@media(max-width:860px){.row{grid-template-columns:1fr;gap:0}.num{border-left:none;padding-left:0;margin-bottom:10px}
.rr{padding-top:22px}}
@media(max-width:560px){header{padding:36px 0 22px}section{padding:38px 0;margin-top:38px}}
"""

def build_a():
    o = io.StringIO(); W = o.write
    W(head("The Toolkit — tools I built for search &amp; AI visibility",
           "Seven working tools for search and AI visibility: what each does, where it helps us, and which are live versus demonstrations.",
           CSS_A, "index"))
    W('<div class="w">')
    W(switcher("index"))
    W('<header><p class="eye"><i></i>What I&#8217;ve been building &middot; verified live 10 Dec 2026</p>')
    W('<h1>Seven tools I built<br>for <em>search &amp; AI visibility</em>.</h1>')
    W(f'<p class="lede">{LEDE}</p><p class="lede">{LEDE2}</p>')
    W('<div class="stats">' + "".join(f'<div class="st"><b>{a}</b><span>{b}</span></div>' for a,b in STATS) + '</div></header>')

    W('<section><h2>The tools</h2><p class="sub2">In the order I&#8217;d walk you through them. Each one links straight to the running thing — open them while you read.</p>')
    for i,t in enumerate(TOOLS,1):
        k = t['kind']
        W(f'<article class="row {k}">')
        W(f'<div class="num">{i:02d}</div>')
        W('<div class="rl">')
        W(f'<h3>{t["n"]}<span class="tag {k}">{t["tag"]}</span></h3>')
        W(f'<p class="one">{t["one"]}</p>')
        W(f'<div class="helps"><b>Where I think it helps us</b>{t["helps"]}</div>')
        W(f'<a class="go" href="{t["url"]}" target="_blank" rel="noopener">Open {t["n"]} &rarr;</a><span class="host">{t["host"]}</span>')
        W('</div><div class="rr">')
        if t['bullets']: W('<p class="cap">What it does</p>')
        W(bullets(t))
        if t.get('sub'): W('<p class="cap">The five</p>' + subs(t))
        W(honest(t))
        W('</div></article>')
    W('</section>')

    W('<section><h2>How these are secured</h2><p class="sub2">Checked against the live sites on 10 December 2026, not copied out of documentation. Where a posture is weaker than it should be, I&#8217;ve said so rather than left it out.</p><div class="sec">')
    for h,p,hdrs in SEC:
        W(f'<div class="sb"><h3><i></i>{h}</h3><p>{p}</p>')
        if hdrs: W('<div class="hd">' + "".join(f'<span>{x}</span>' for x in hdrs) + '</div>')
        W('</div>')
    W('</div><div class="note"><p><b>The one caveat:</b> Daily Vision is the single page not yet behind that full header set in its current deployment — it predates the pass that hardened the others, and the configuration for it is committed and applies on its next publish. Its real exposure is the lowest of anything here: a static page with no forms, no inputs, no live data connection and no outbound requests, served with indexing blocked.</p></div></section>')

    W('<section><h2>Everything on one line</h2><p class="sub2">For forwarding on.</p><div class="ts"><table><thead><tr><th>Tool</th><th>In one line</th><th>Status</th><th>Link</th></tr></thead><tbody>')
    cls = {"prod":"ok","demo":"dm","concept":"cn","live":"lv"}
    short = {"RankForge":"Audits WordPress, deploys the fix, verifies it, measures the outcome",
     "Citation Gap":"Scores a page against the top 10 <em>and</em> the AI Overview, with paste-ready fixes",
     "Daily Vision":"Single-screen marketing command centre in KR&#8217;s brand",
     "SEO Competitor Intelligence":"Live top 10 + competitor crawl + prioritised gap analysis",
     "SERP Quake":"Seismograph for Google updates — magnitude, breadth, named events",
     "North Star Headquarters":"3D mission control for a team of AI SEO agents",
     "The Free SEO Tools":"Five no-login page scanners: audit, keyword, AI readiness, snippet, schema"}
    for t in TOOLS:
        W(f'<tr><td>{t["n"]}</td><td>{short[t["n"]]}</td><td class="{cls[t["kind"]]}">{t["tag"]}</td>'
          f'<td><a href="{t["url"]}" target="_blank" rel="noopener">{t["host"]}</a></td></tr>')
    W('</tbody></table></div></section>')

    W('<section><h2>The standard I hold them to</h2><p class="sub2">Harder to build than the interfaces, and the reason I&#8217;m comfortable putting any of these in front of a client.</p><div class="sec">')
    for h,p in STD: W(f'<div class="sb"><h3><i></i>{h}</h3><p>{p}</p></div>')
    W('</div></section>')

    W('<footer><p>Prepared 10 December 2026. Every link opens the running tool; status, security posture and limits were verified against the live systems on that date.</p>'
      '<p>Happy to walk any of these through live, or wire Daily Vision up to real data first if that&#8217;s the more useful conversation.</p></footer>')
    W('</div></body></html>')
    return o.getvalue()

open(os.path.join(OUT,'index.html'),'w').write(build_a())
print('A written', os.path.getsize(os.path.join(OUT,'index.html')), 'bytes')

# ============================== B — EDITORIAL ==============================
FONTS_B = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
 '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
 '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&'
 'family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">')

CSS_B = """
:root{--pg:#f7f4ed;--pg2:#fffdf8;--ln:#e0d9cb;--ln2:#c9bfab;
--ink:#1b1a17;--i2:#55514a;--i3:#8b8579;--a:#1d6b4f;--a2:#0f4a35;--w:#9a6314;--v:#5b3fa8;--b:#1d4c7e;
--d:'Fraunces',Georgia,serif;--s:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;--m:'JetBrains Mono',ui-monospace,monospace}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--pg);color:var(--ink);font-family:var(--s);font-size:16.5px;line-height:1.7;-webkit-font-smoothing:antialiased;
background-image:radial-gradient(1200px 600px at 85% -10%,rgba(29,107,79,.06),transparent 60%)}
.w{max-width:1120px;margin:0 auto;padding:0 22px}
a{color:var(--a2)}a:hover{text-decoration:underline}
.sw{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:20px 0 0;font-family:var(--m);font-size:11px}
.sw-l{color:var(--i3);letter-spacing:.08em;text-transform:uppercase;margin-right:4px}
.sw a{color:var(--i2);border:1px solid var(--ln2);border-radius:999px;padding:5px 13px;text-decoration:none}
.sw a:hover{border-color:var(--ink);color:var(--ink)}
.sw a.on{color:var(--pg2);background:var(--a);border-color:var(--a);font-weight:600}
header{padding:70px 0 46px;border-bottom:3px double var(--ln2)}
.eye{font-family:var(--m);font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--a);margin:0 0 26px;
display:flex;align-items:center;gap:11px}
.eye i{display:block;width:34px;height:1px;background:var(--a)}
h1{font-family:var(--d);font-size:clamp(40px,7.4vw,86px);line-height:.94;letter-spacing:-.03em;margin:0 0 30px;font-weight:600}
h1 em{font-style:italic;color:var(--a)}
.two{display:grid;grid-template-columns:1.35fr 1fr;gap:50px;align-items:start}
.lede{font-size:clamp(17px,1.9vw,20.5px);color:var(--i2);margin:0 0 20px}
.lede:first-letter{}
.lede b{color:var(--ink);font-weight:600}.lede i{color:var(--ink)}
.side{border-left:2px solid var(--ln2);padding-left:26px}
.side dl{margin:0}
.side dt{font-family:var(--d);font-size:40px;line-height:1;font-weight:700;letter-spacing:-.03em;color:var(--a)}
.side dd{margin:5px 0 22px;font-family:var(--m);font-size:10.5px;letter-spacing:.13em;text-transform:uppercase;color:var(--i3)}
.side dd:last-child{margin-bottom:0}
section{padding:62px 0;border-bottom:1px solid var(--ln)}
h2{font-family:var(--d);font-size:clamp(28px,4vw,44px);letter-spacing:-.025em;margin:0 0 14px;font-weight:600}
.sub2{color:var(--i2);max-width:70ch;margin:0 0 44px;font-size:17px}
/* entries */
.e{display:grid;grid-template-columns:1fr 1.15fr;gap:46px;padding:46px 0;border-top:1px solid var(--ln);align-items:start}
.e:first-of-type{border-top:none;padding-top:0}
.kick{font-family:var(--m);font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:var(--i3);margin:0 0 14px;
display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.kick s{text-decoration:none;color:var(--ln2)}
.tag{font-family:var(--m);font-size:9.5px;letter-spacing:.13em;padding:4px 10px;border-radius:3px;font-weight:500;
border:1px solid var(--a);color:var(--a);background:rgba(29,107,79,.07)}
.tag.demo{border-color:var(--w);color:var(--w);background:rgba(154,99,20,.07)}
.tag.concept{border-color:var(--v);color:var(--v);background:rgba(91,63,168,.07)}
.tag.live{border-color:var(--b);color:var(--b);background:rgba(29,76,126,.07)}
.e h3{font-family:var(--d);font-size:clamp(27px,3.4vw,40px);line-height:1.04;margin:0 0 16px;letter-spacing:-.025em;font-weight:600}
.one{font-size:17.5px;color:var(--i2);margin:0 0 22px}
.helps{background:var(--pg2);border:1px solid var(--ln);border-radius:4px;padding:18px 20px;margin:0 0 22px}
.helps b{display:block;font-family:var(--m);font-size:9.5px;letter-spacing:.15em;text-transform:uppercase;color:var(--a);margin-bottom:8px}
.e.demo .helps b{color:var(--w)}.e.concept .helps b{color:var(--v)}.e.live .helps b{color:var(--b)}
.helps{color:var(--ink);font-size:15.5px}
.go{display:inline-block;font-family:var(--m);font-size:12.5px;font-weight:500;color:var(--pg2);background:var(--ink);
border-radius:4px;padding:11px 17px;text-decoration:none;transition:.16s}
.go:hover{background:var(--a);text-decoration:none}
.host{font-family:var(--m);font-size:11px;color:var(--i3);margin-left:13px}
.cap{font-family:var(--m);font-size:9.5px;letter-spacing:.15em;text-transform:uppercase;color:var(--i3);margin:0 0 12px;
padding-bottom:8px;border-bottom:1px solid var(--ln)}
ul{margin:0 0 22px;padding-left:0;list-style:none;color:var(--i2);font-size:15.5px}
li{margin-bottom:11px;padding-left:22px;position:relative}
li::before{content:"";position:absolute;left:0;top:.68em;width:9px;height:1px;background:var(--a)}
.e.demo li::before{background:var(--w)}.e.concept li::before{background:var(--v)}.e.live li::before{background:var(--b)}
li b{color:var(--ink)}
.sub{margin:0 0 22px}
.sub a{display:block;padding:12px 0;border-bottom:1px solid var(--ln);font-size:14.5px;color:var(--i2);text-decoration:none}
.sub a:last-child{border-bottom:none}.sub a:hover{color:var(--a)}
.sub b{display:inline-block;min-width:170px;color:var(--ink);font-weight:600;font-family:var(--s)}
.hon{border-left:3px solid var(--w);padding:4px 0 4px 20px;margin:0}
.hon b{display:block;font-family:var(--m);font-size:9.5px;letter-spacing:.15em;text-transform:uppercase;color:var(--w);margin-bottom:8px}
.hon p{margin:0;color:var(--i2);font-size:15px}
/* security */
.sec{columns:2;column-gap:40px}
.sb{break-inside:avoid;margin:0 0 30px;padding-bottom:26px;border-bottom:1px solid var(--ln)}
.sb h3{font-family:var(--d);font-size:20px;margin:0 0 9px;font-weight:600;letter-spacing:-.015em}
.sb p{margin:0;color:var(--i2);font-size:15.5px}
.sb code{font-family:var(--m);font-size:13px;color:var(--a2);background:rgba(29,107,79,.08);padding:1px 5px;border-radius:3px}
.hd{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
.hd span{font-family:var(--m);font-size:10.5px;background:var(--pg2);border:1px solid var(--ln2);color:var(--i2);padding:4px 8px;border-radius:3px}
.note{background:var(--pg2);border:1px solid var(--ln2);border-left:3px solid var(--b);border-radius:4px;padding:22px;margin-top:10px}
.note p{margin:0;color:var(--i2);font-size:15.5px}.note b{color:var(--ink)}
.ts{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:14.5px;min-width:640px}
th,td{text-align:left;padding:15px 16px 15px 0;border-bottom:1px solid var(--ln);vertical-align:top}
th{font-family:var(--m);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--i3);font-weight:500;border-bottom:2px solid var(--ln2)}
td{color:var(--i2)}td:first-child{color:var(--ink);font-weight:600;font-family:var(--d);font-size:17px}
.ok{color:var(--a);font-family:var(--m);font-size:12px}.dm{color:var(--w);font-family:var(--m);font-size:12px}
.cn{color:var(--v);font-family:var(--m);font-size:12px}.lv{color:var(--b);font-family:var(--m);font-size:12px}
footer{padding:48px 0 78px;color:var(--i3);font-size:14px}
footer p{margin:0 0 8px;max-width:68ch}
@media(max-width:900px){.two,.e{grid-template-columns:1fr;gap:28px}.sec{columns:1}
.side{border-left:none;border-top:2px solid var(--ln2);padding:26px 0 0}
.side dl{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}.side dd{margin-bottom:0}}
@media(max-width:560px){header{padding:40px 0 28px}section{padding:40px 0}.sub b{min-width:0;display:block}}
"""

def build_b():
    o = io.StringIO(); W = o.write
    W(head("The Toolkit — tools I built for search &amp; AI visibility",
           "Seven working tools for search and AI visibility: what each does, where it helps us, and which are live versus demonstrations.",
           CSS_B, "v2", FONTS_B))
    W('<div class="w">')
    W(switcher("v2"))
    W('<header><p class="eye"><i></i>What I&#8217;ve been building &middot; verified live 10 Dec 2026</p>')
    W('<h1>Seven tools I built for search &amp; <em>AI visibility</em>.</h1>')
    W('<div class="two"><div>')
    W(f'<p class="lede">{LEDE}</p><p class="lede">{LEDE2}</p>')
    W('</div><div class="side"><dl>')
    for a,b in STATS: W(f'<dt>{a}</dt><dd>{b}</dd>')
    W('</dl></div></div></header>')

    W('<section><h2>The tools</h2><p class="sub2">In the order I&#8217;d walk you through them. Every link opens the running thing — open them as you read.</p>')
    for i,t in enumerate(TOOLS,1):
        k=t['kind']
        W(f'<article class="e {k}"><div>')
        W(f'<p class="kick">No. {i:02d}<s>&mdash;</s><span class="tag {k}">{t["tag"]}</span></p>')
        W(f'<h3>{t["n"]}</h3><p class="one">{t["one"]}</p>')
        W(f'<div class="helps"><b>Where I think it helps us</b>{t["helps"]}</div>')
        W(f'<a class="go" href="{t["url"]}" target="_blank" rel="noopener">Open it &rarr;</a><span class="host">{t["host"]}</span>')
        W('</div><div>')
        if t['bullets']: W('<p class="cap">What it does</p>' + bullets(t))
        if t.get('sub'): W('<p class="cap">The five</p>' + subs(t))
        W(honest(t, "Straight about this"))
        W('</div></article>')
    W('</section>')

    W('<section><h2>How these are secured</h2><p class="sub2">Checked against the live sites on 10 December 2026, not copied out of documentation. Where a posture is weaker than it should be, I&#8217;ve said so rather than left it out.</p><div class="sec">')
    for h,p,hdrs in SEC:
        W(f'<div class="sb"><h3>{h}</h3><p>{p}</p>')
        if hdrs: W('<div class="hd">' + "".join(f'<span>{x}</span>' for x in hdrs) + '</div>')
        W('</div>')
    W('</div><div class="note"><p><b>The one caveat:</b> Daily Vision is the single page not yet behind that full header set in its current deployment — it predates the pass that hardened the others, and the configuration is committed and applies on its next publish. Its real exposure is the lowest of anything here: a static page with no forms, no inputs, no live data connection and no outbound requests, served with indexing blocked.</p></div></section>')

    W('<section><h2>Everything on one line</h2><p class="sub2">For forwarding on.</p><div class="ts"><table><thead><tr><th>Tool</th><th>In one line</th><th>Status</th><th>Link</th></tr></thead><tbody>')
    cls={"prod":"ok","demo":"dm","concept":"cn","live":"lv"}
    short={"RankForge":"Audits WordPress, deploys the fix, verifies it, measures the outcome",
     "Citation Gap":"Scores a page against the top 10 <em>and</em> the AI Overview, with paste-ready fixes",
     "Daily Vision":"Single-screen marketing command centre in KR&#8217;s brand",
     "SEO Competitor Intelligence":"Live top 10 + competitor crawl + prioritised gap analysis",
     "SERP Quake":"Seismograph for Google updates — magnitude, breadth, named events",
     "North Star Headquarters":"3D mission control for a team of AI SEO agents",
     "The Free SEO Tools":"Five no-login page scanners: audit, keyword, AI readiness, snippet, schema"}
    for t in TOOLS:
        W(f'<tr><td>{t["n"]}</td><td>{short[t["n"]]}</td><td class="{cls[t["kind"]]}">{t["tag"]}</td>'
          f'<td><a href="{t["url"]}" target="_blank" rel="noopener">{t["host"]}</a></td></tr>')
    W('</tbody></table></div></section>')

    W('<section><h2>The standard I hold them to</h2><p class="sub2">Harder to build than the interfaces, and the reason I&#8217;m comfortable putting any of these in front of a client.</p><div class="sec">')
    for h,p in STD: W(f'<div class="sb"><h3>{h}</h3><p>{p}</p></div>')
    W('</div></section>')

    W('<footer><p>Prepared 10 December 2026. Every link opens the running tool; status, security posture and limits were verified against the live systems on that date.</p>'
      '<p>Happy to walk any of these through live, or wire Daily Vision up to real data first if that&#8217;s the more useful conversation.</p></footer>')
    W('</div></body></html>')
    return o.getvalue()

open(os.path.join(OUT,'v2.html'),'w').write(build_b())
print('B written', os.path.getsize(os.path.join(OUT,'v2.html')), 'bytes')

# ============================== C — BENTO ==============================
FONTS_C = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
 '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
 '<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&'
 'family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">')

CSS_C = """
:root{--bg:#080a0f;--t1:#10141d;--t2:#141924;--ln:#1f2735;--ln2:#303c50;
--ink:#f0f4fa;--i2:#a3b1c4;--i3:#6b7c92;
--lime:#c6f24e;--cy:#4fd6ff;--mag:#ff6fae;--amb:#ffc247;--vio:#a98bff;
--m:'IBM Plex Mono',ui-monospace,monospace;--s:'Space Grotesk',-apple-system,sans-serif}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--s);font-size:16px;line-height:1.62;-webkit-font-smoothing:antialiased;overflow-x:hidden}
body::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;
background:radial-gradient(760px 520px at 10% -6%,rgba(198,242,78,.14),transparent 60%),
radial-gradient(760px 520px at 90% 6%,rgba(79,214,255,.13),transparent 60%),
radial-gradient(640px 480px at 46% 102%,rgba(255,111,174,.09),transparent 62%)}
body::after{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.35;
background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);
background-size:52px 52px;mask-image:radial-gradient(1000px 700px at 50% 0%,#000,transparent 78%)}
.w{max-width:1240px;margin:0 auto;padding:0 20px;position:relative;z-index:1}
a{color:var(--cy);text-decoration:none}a:hover{text-decoration:underline}
.sw{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:20px 0 0;font-family:var(--m);font-size:11px}
.sw-l{color:var(--i3);letter-spacing:.1em;text-transform:uppercase;margin-right:4px}
.sw a{color:var(--i2);border:1px solid var(--ln);border-radius:8px;padding:6px 13px}
.sw a:hover{border-color:var(--ln2);color:var(--ink);text-decoration:none}
.sw a.on{color:#0b1004;background:var(--lime);border-color:var(--lime);font-weight:600}
header{padding:60px 0 34px}
.eye{font-family:var(--m);font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--lime);margin:0 0 22px;display:flex;align-items:center;gap:10px}
.eye i{width:8px;height:8px;background:var(--lime);border-radius:2px;animation:bl 2.4s steps(1) infinite}
@keyframes bl{0%,60%{opacity:1}61%,100%{opacity:.25}}
h1{font-size:clamp(38px,7.2vw,80px);line-height:.96;letter-spacing:-.04em;margin:0 0 24px;font-weight:700}
h1 em{font-style:normal;background:linear-gradient(96deg,var(--lime),var(--cy) 55%,var(--mag));
-webkit-background-clip:text;background-clip:text;color:transparent}
.lede{font-size:clamp(16.5px,1.9vw,19.5px);color:var(--i2);max-width:66ch;margin:0 0 18px}
.lede b{color:var(--ink);font-weight:600}.lede i{color:var(--ink)}
/* bento */
.bento{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin:38px 0 0}
.c{background:linear-gradient(168deg,var(--t2),var(--t1));border:1px solid var(--ln);border-radius:20px;padding:26px;
position:relative;overflow:hidden;transition:transform .2s cubic-bezier(.2,.7,.3,1),border-color .2s}
.c:hover{transform:translateY(-4px);border-color:var(--ln2)}
.c::after{content:"";position:absolute;width:220px;height:220px;right:-90px;top:-90px;border-radius:50%;
background:radial-gradient(circle,var(--glow,rgba(198,242,78,.2)),transparent 68%);pointer-events:none}
.c.prod{--glow:rgba(198,242,78,.2);--ac:var(--lime)}
.c.live{--glow:rgba(79,214,255,.2);--ac:var(--cy)}
.c.demo{--glow:rgba(255,194,71,.2);--ac:var(--amb)}
.c.concept{--glow:rgba(169,139,255,.22);--ac:var(--vio)}
.stat{grid-column:span 3;display:grid;grid-template-columns:repeat(4,1fr);gap:0;padding:0}
.stat>div{padding:22px 18px;border-right:1px solid var(--ln)}
.stat>div:last-child{border-right:none}
.stat b{display:block;font-size:29px;line-height:1;letter-spacing:-.035em;color:var(--lime)}
.stat span{display:block;font-family:var(--m);font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--i3);margin-top:8px}
.intro{grid-column:span 3}
section{padding:54px 0 0;margin-top:46px;border-top:1px solid var(--ln)}
h2{font-size:clamp(25px,3.6vw,38px);letter-spacing:-.03em;margin:0 0 12px;font-weight:700}
.sub2{color:var(--i2);max-width:72ch;margin:0 0 32px}
/* tool tiles */
.t-wide{grid-column:span 6}.t-half{grid-column:span 3}.t-third{grid-column:span 2}
.th{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:10px}
.c h3{font-size:clamp(21px,2.3vw,27px);margin:0;letter-spacing:-.025em;font-weight:650}
.idx{font-family:var(--m);font-size:10.5px;color:var(--i3);letter-spacing:.1em;margin-bottom:12px}
.tag{font-family:var(--m);font-size:9px;letter-spacing:.13em;text-transform:uppercase;padding:5px 10px;border-radius:999px;
white-space:nowrap;border:1px solid var(--ac);color:var(--ac);background:color-mix(in srgb,var(--ac) 10%,transparent);font-weight:500}
.one{color:var(--ink);font-size:16px;margin:0 0 16px}
.helps{background:rgba(255,255,255,.028);border:1px solid var(--ln);border-radius:13px;padding:15px 17px;margin:0 0 18px}
.helps b{display:block;font-family:var(--m);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--ac);margin-bottom:7px}
.helps{color:var(--i2);font-size:14.5px}
.cols{display:grid;grid-template-columns:.9fr 1.1fr;gap:28px;align-items:stretch}
.lcol{display:flex;flex-direction:column}
.lcol .foot{margin-top:auto;padding-top:6px}
.cap{font-family:var(--m);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--i3);margin:0 0 10px}
ul{margin:0 0 18px;padding-left:18px;color:var(--i2);font-size:14.5px}li{margin-bottom:7px}
li::marker{color:var(--ac)}li b{color:var(--ink)}
.sub{display:grid;gap:2px;margin:0 0 18px}
.sub a{display:block;padding:11px 13px;border:1px solid var(--ln);border-radius:11px;font-size:13.5px;color:var(--i2);
background:rgba(255,255,255,.015);transition:.15s}
.sub a:hover{border-color:var(--ac);color:var(--ink);text-decoration:none}
.sub b{color:var(--ink);font-weight:600;margin-right:8px}
.hon{border:1px dashed var(--ac);border-radius:13px;padding:15px 17px;margin:0 0 18px;background:color-mix(in srgb,var(--ac) 5%,transparent)}
.hon b{display:block;font-family:var(--m);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--ac);margin-bottom:7px}
.hon p{margin:0;color:var(--i2);font-size:14px}
.foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:auto}
.go{display:inline-flex;align-items:center;gap:8px;font-family:var(--m);font-size:12px;font-weight:600;color:#0b1004;
background:var(--ac);border-radius:10px;padding:10px 15px;transition:.16s}
.go:hover{text-decoration:none;filter:brightness(1.1);transform:translateX(3px)}
.host{font-family:var(--m);font-size:10.5px;color:var(--i3)}
/* security tiles */
.sb{grid-column:span 2;background:linear-gradient(168deg,var(--t2),var(--t1));border:1px solid var(--ln);border-radius:18px;padding:22px}
.sb.wide{grid-column:span 3}
.sb h3{font-size:16.5px;margin:0 0 9px;font-weight:650;display:flex;gap:9px;align-items:flex-start}
.sb h3 i{width:7px;height:7px;border-radius:2px;background:var(--lime);flex-shrink:0;margin-top:.52em}
.sb p{margin:0;color:var(--i2);font-size:14px}
.sb code{font-family:var(--m);font-size:12px;color:var(--lime)}
.hd{display:flex;flex-wrap:wrap;gap:6px;margin-top:13px}
.hd span{font-family:var(--m);font-size:10px;background:rgba(198,242,78,.08);border:1px solid rgba(198,242,78,.24);color:var(--lime);padding:4px 8px;border-radius:7px}
.note{grid-column:span 6;background:rgba(79,214,255,.05);border:1px solid rgba(79,214,255,.22);border-radius:18px;padding:20px 22px}
.note p{margin:0;color:var(--i2);font-size:14.5px}.note b{color:var(--ink)}
.ts{overflow-x:auto;border:1px solid var(--ln);border-radius:18px;background:var(--t1)}
table{width:100%;border-collapse:collapse;font-size:14px;min-width:640px}
th,td{text-align:left;padding:14px 18px;border-bottom:1px solid var(--ln)}
th{font-family:var(--m);font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--i3);background:var(--t2);font-weight:500}
tr:last-child td{border-bottom:none}td{color:var(--i2)}td:first-child{color:var(--ink);font-weight:650}
.ok{color:var(--lime);font-family:var(--m);font-size:11.5px}.dm{color:var(--amb);font-family:var(--m);font-size:11.5px}
.cn{color:var(--vio);font-family:var(--m);font-size:11.5px}.lv{color:var(--cy);font-family:var(--m);font-size:11.5px}
footer{padding:46px 0 74px;border-top:1px solid var(--ln);margin-top:50px;color:var(--i3);font-size:13.5px}
footer p{margin:0 0 7px;max-width:70ch}
@media(max-width:1000px){.t-third{grid-column:span 3}}
@media(max-width:820px){.bento{grid-template-columns:1fr}
.t-wide,.t-half,.t-third,.stat,.intro,.sb,.sb.wide,.note{grid-column:span 1}
.cols{grid-template-columns:1fr;gap:0}.stat{grid-template-columns:repeat(2,1fr)}
.stat>div{border-right:none;border-bottom:1px solid var(--ln)}}
@media(max-width:560px){header{padding:36px 0 20px}.c{padding:22px}}
"""

SPANS = ["t-wide","t-half","t-half","t-wide","t-half","t-half","t-wide"]

def build_c():
    o=io.StringIO(); W=o.write
    W(head("The Toolkit — tools I built for search &amp; AI visibility",
           "Seven working tools for search and AI visibility: what each does, where it helps us, and which are live versus demonstrations.",
           CSS_C,"v3",FONTS_C))
    W('<div class="w">')
    W(switcher("v3"))
    W('<header><p class="eye"><i></i>What I&#8217;ve been building &middot; verified live 10 Dec 2026</p>')
    W('<h1>Seven tools I built for <em>search &amp; AI visibility</em>.</h1>')
    W(f'<p class="lede">{LEDE}</p><p class="lede">{LEDE2}</p>')
    W('<div class="bento"><div class="c prod stat">')
    for a,b in STATS: W(f'<div><b>{a}</b><span>{b}</span></div>')
    W('</div>')
    W('<div class="c live intro"><p class="cap">How to read the labels</p><p class="one" style="margin:0">'
      '<b>Production</b> and <b>live instrument</b> mean real data, running now. '
      '<b>Demo</b> and <b>concept build</b> mean the interface is real and the data inside it isn&#8217;t — '
      'each of those two says exactly what is and isn&#8217;t wired up, on its own tile.</p></div>')
    W('</div></header>')

    W('<section><h2>The tools</h2><p class="sub2">In the order I&#8217;d walk you through them. Every tile links to the running thing.</p><div class="bento">')
    for i,t in enumerate(TOOLS):
        k=t['kind']; span=SPANS[i]
        wide = span=="t-wide"
        W(f'<article class="c {k} {span}">')
        W(f'<p class="idx">{i+1:02d} / {len(TOOLS):02d}</p>')
        W(f'<div class="th"><h3>{t["n"]}</h3><span class="tag">{t["tag"]}</span></div>')
        W(f'<p class="one">{t["one"]}</p>')
        foot = (f'<div class="foot"><a class="go" href="{t["url"]}" target="_blank" rel="noopener">Open it &rarr;</a>'
                f'<span class="host">{t["host"]}</span></div>')
        if wide: W('<div class="cols"><div class="lcol">')
        W(f'<div class="helps"><b>Where I think it helps us</b>{t["helps"]}</div>')
        if wide: W(foot + '</div><div>')
        if t['bullets']: W('<p class="cap">What it does</p>' + bullets(t))
        if t.get('sub'): W('<p class="cap">The five</p>' + subs(t))
        W(honest(t,"Straight about this"))
        if wide: W('</div></div>')
        else: W(foot)
        W('</article>')
    W('</div></section>')

    W('<section><h2>How these are secured</h2><p class="sub2">Checked against the live sites on 10 December 2026, not copied out of documentation. Where a posture is weaker than it should be, I&#8217;ve said so rather than left it out.</p><div class="bento">')
    for idx,(h,p,hdrs) in enumerate(SEC):
        cl = "sb wide" if hdrs else "sb"
        W(f'<div class="{cl}"><h3><i></i>{h}</h3><p>{p}</p>')
        if hdrs: W('<div class="hd">' + "".join(f'<span>{x}</span>' for x in hdrs) + '</div>')
        W('</div>')
    W('<div class="note"><p><b>The one caveat:</b> Daily Vision is the single page not yet behind that full header set in its current deployment — it predates the pass that hardened the others, and the configuration is committed and applies on its next publish. Its real exposure is the lowest of anything here: a static page with no forms, no inputs, no live data connection and no outbound requests, served with indexing blocked.</p></div>')
    W('</div></section>')

    W('<section><h2>Everything on one line</h2><p class="sub2">For forwarding on.</p><div class="ts"><table><thead><tr><th>Tool</th><th>In one line</th><th>Status</th><th>Link</th></tr></thead><tbody>')
    cls={"prod":"ok","demo":"dm","concept":"cn","live":"lv"}
    short={"RankForge":"Audits WordPress, deploys the fix, verifies it, measures the outcome",
     "Citation Gap":"Scores a page against the top 10 <em>and</em> the AI Overview, with paste-ready fixes",
     "Daily Vision":"Single-screen marketing command centre in KR&#8217;s brand",
     "SEO Competitor Intelligence":"Live top 10 + competitor crawl + prioritised gap analysis",
     "SERP Quake":"Seismograph for Google updates — magnitude, breadth, named events",
     "North Star Headquarters":"3D mission control for a team of AI SEO agents",
     "The Free SEO Tools":"Five no-login page scanners: audit, keyword, AI readiness, snippet, schema"}
    for t in TOOLS:
        W(f'<tr><td>{t["n"]}</td><td>{short[t["n"]]}</td><td class="{cls[t["kind"]]}">{t["tag"]}</td>'
          f'<td><a href="{t["url"]}" target="_blank" rel="noopener">{t["host"]}</a></td></tr>')
    W('</tbody></table></div></section>')

    W('<section><h2>The standard I hold them to</h2><p class="sub2">Harder to build than the interfaces, and the reason I&#8217;m comfortable putting any of these in front of a client.</p><div class="bento">')
    for h,p in STD: W(f'<div class="sb wide"><h3><i></i>{h}</h3><p>{p}</p></div>')
    W('</div></section>')

    W('<footer><p>Prepared 10 December 2026. Every link opens the running tool; status, security posture and limits were verified against the live systems on that date.</p>'
      '<p>Happy to walk any of these through live, or wire Daily Vision up to real data first if that&#8217;s the more useful conversation.</p></footer>')
    W('</div></body></html>')
    return o.getvalue()

open(os.path.join(OUT,'v3.html'),'w').write(build_c())
print('C written', os.path.getsize(os.path.join(OUT,'v3.html')), 'bytes')

# ============================== TOOLS.md ==============================
def strip(x):
    import re
    x = x.replace('&#8217;','’').replace('&middot;','·').replace('&mdash;','—').replace('&rarr;','→')
    x = re.sub(r'</?b>','**',x); x = re.sub(r'</?i>|</?em>','*',x)
    x = re.sub(r'<code>','`',x); x = re.sub(r'</code>','`',x)
    return re.sub(r'<[^>]+>','',x)

def build_md():
    o=io.StringIO(); W=o.write
    W("# The Toolkit\n\n**Seven tools I built for search and AI visibility.**\n")
    W("Verified against the live systems 10 December 2026.\n\n")
    W(strip(LEDE)+"\n\n"+strip(LEDE2)+"\n\n")
    W("| | |\n|---|---|\n")
    for a,b in STATS: W(f"| {b} | {a} |\n")
    W("\n---\n\n## The tools\n\nIn the order I'd walk you through them.\n\n")
    for i,t in enumerate(TOOLS,1):
        W(f"### {i:02d}. {t['n']} — *{t['tag']}*\n**{t['url']}**\n\n{strip(t['one'])}\n\n")
        W(f"**Where I think it helps us.** {strip(t['helps'])}\n\n")
        if t['bullets']:
            W("What it does:\n\n")
            for b in t['bullets']: W(f"- {strip(b)}\n")
            W("\n")
        if t.get('sub'):
            W("The five:\n\n")
            for p,n,d in t['sub']: W(f"- **{n}** — {d} — {t['url']}{p}\n")
            W("\n")
        if t['honest']:
            W(f"> **Straight about this.** {strip(t['honest'])}\n\n")
    W("---\n\n## How these are secured\n\n")
    W("Checked against the live sites on 10 December 2026, not copied out of documentation. Where a posture is weaker than it should be, I've said so rather than left it out.\n\n")
    for h,p,hdrs in SEC:
        W(f"**{h}.** {strip(p)}")
        if hdrs: W(" Headers returned: " + ", ".join(f"`{x}`" for x in hdrs) + ".")
        W("\n\n")
    W("**The one caveat.** Daily Vision is the single page not yet behind that full header set in its "
      "current deployment — it predates the pass that hardened the others, and the configuration is "
      "committed and applies on its next publish. Its real exposure is the lowest of anything here: a "
      "static page with no forms, no inputs, no live data connection and no outbound requests, served "
      "with indexing blocked.\n\n")
    W("---\n\n## Everything on one line\n\n| Tool | In one line | Status | Link |\n|---|---|---|---|\n")
    short={"RankForge":"Audits WordPress, deploys the fix, verifies it, measures the outcome",
     "Citation Gap":"Scores a page against the top 10 *and* the AI Overview, with paste-ready fixes",
     "Daily Vision":"Single-screen marketing command centre in KR's brand",
     "SEO Competitor Intelligence":"Live top 10 + competitor crawl + prioritised gap analysis",
     "SERP Quake":"Seismograph for Google updates — magnitude, breadth, named events",
     "North Star Headquarters":"3D mission control for a team of AI SEO agents",
     "The Free SEO Tools":"Five no-login page scanners: audit, keyword, AI readiness, snippet, schema"}
    for t in TOOLS: W(f"| {t['n']} | {short[t['n']]} | {t['tag']} | {t['url']} |\n")
    W("\n---\n\n## The standard I hold them to\n\n")
    for h,p in STD: W(f"**{h}.** {strip(p)}\n\n")
    W("---\n\nPrepared 10 December 2026. Every link opens the running tool; status, security posture and "
      "limits were verified against the live systems on that date.\n\n"
      "Happy to walk any of these through live, or wire Daily Vision up to real data first if that's the "
      "more useful conversation.\n")
    return o.getvalue()

open(os.path.join(OUT,'TOOLS.md'),'w').write(build_md())
print('MD written', os.path.getsize(os.path.join(OUT,'TOOLS.md')), 'bytes')
