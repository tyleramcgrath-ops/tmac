import sys, re
src = open(sys.argv[1], encoding='utf-8').read()
out = src
def rep(old, new, count=1):
    global out
    n = out.count(old)
    if n != count: raise SystemExit('expected %d of %r, found %d' % (count, old[:80], n))
    out = out.replace(old, new)

# 1. competitor research panel: same place, links out replaced by built-in tools
start = out.index('      <details class="opt"><summary>Competitor research')
end = out.index('</details>', start) + len('</details>\n')
out = out[:start] + open('panel.html').read() + out[end:]
# 1b. topic ideas, then competitor research, above the topic box
pstart = out.index('      <details class="opt"><summary>Competitor research')
pend = out.index('</details>\n', out.index('id="b_serp"', pstart)) + len('</details>\n')
panel = out[pstart:pend]; out = out[:pstart] + out[pend:]
rep('    <section id="st-brief">\n', '    <section id="st-brief">\n' + open('suggest.html').read() + panel)
# 2. competitor gap card on the Check screen, after the measured categories
rep('        <div id="cats"></div>\n', '        <div id="cats"></div>\n' + open('gapcard.html').read())
# 3. styles
rep('</style>', open('css.css').read() + '</style>')
# 4. live-site bridge before the app script
rep('<script>window.__DISC=', open('shim.js').read() + '<script>window.__DISC=')
# 5. pipeline wording for the live research step
rep("S.brief.serp.trim() ? 'Researching competitors (Claude knowledge + your notes)' : 'Researching competitors with Claude'",
    "window.__KR_LIVE ? 'Searching the web and reading competitor pages' : (S.brief.serp.trim() ? 'Researching competitors (Claude knowledge + your notes)' : 'Researching competitors with Claude')")
rep("' · found ' + S.intel.gaps.length + ' gaps'",
    "' · found ' + S.intel.gaps.length + ' gaps' + (S.comp && S.comp.pages && S.comp.topic === S.brief.topic ? ' · read ' + S.comp.pages.filter((x) => x.ok).length + ' competitor pages' : '')")
# 5b. no outbound search links any more
a = out.index('function buildSearchUrls() {'); b = out.index('function buildIntelPrompt() {')
out = out[:a] + out[b:]
rep("const urls=buildSearchUrls(), box=$('searchLinks');", "const urls=[], box=$('searchLinks');")
# 5c. front door: login page and guest view (live site only)
logo = re.search(r'<img class="logo" alt="Kaufman Rossin" src="([^"]+)"', out).group(1)
rep('<body>\n', '<body>\n' + open('login.html').read().replace('__LOGO__', logo))
rep('</style>', open('login.css').read() + '</style>')
rep('<script>window.__DISC=', open('gate.js').read() + '<script>window.__DISC=')
# 6. built-in tools code, before init()
rep('\ninit();\n', '\n' + open('addon.js').read() + '\ninit();\n')
open(sys.argv[2], 'w', encoding='utf-8').write(out)
print('ok', len(src), '->', len(out))
