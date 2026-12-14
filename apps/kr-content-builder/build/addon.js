
/* ================= built-in competitor tools (live site) =================
   Tool 1 is a port of SEO Competitor Intelligence: read competitor pages, measure them.
   Tool 2 is a port of Citation Gap: score this draft against them for ranking signals and
   AI-citation signals, and turn the gap into fixes Improve with Claude can act on.
   Research uses Claude with live web search when the page runs on the live site. */
const RANK_W = { kwInTitle: 20, kwInH1: 15, wordCount: 15, h3Count: 10, h2Count: 10, listCount: 10, faq: 10, table: 5, kwInMeta: 5 };
const ANSWER_W = { stats: 30, questionHeadings: 20, table: 15, schema: 15, entities: 20 };
const SKIP_HOSTS = /(^|\.)(google\.|bing\.com|youtube\.com|facebook\.com|linkedin\.com|x\.com|twitter\.com|reddit\.com|wikipedia\.org|kaufmanrossin|perplexity\.ai|chatgpt\.com|openai\.com|quora\.com|instagram\.com)/i;
const FIRM_HOSTS = /(bdo\.com|rsmus\.com|grantthornton\.com|cbh\.com|withum\.com|mossadams\.com|plantemoran\.com|bakertilly\.com|cliftonlarsonallen\.com|claconnect\.com|marcumllp\.com|crowe\.com|eisneramper\.com|forvismazars\.us|forvis\.com|cohnreznick\.com|armaninollp\.com|wipfli\.com|ey\.com|kpmg\.com|pwc\.com|deloitte\.com|aprio\.com|cherrybekaert\.com|citrincooperman\.com|mgocpa\.com|wiss\.com|berdonllp\.com|pkfod\.com|mhmcpa\.com|kaufmanrossin)/i;
const med = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const ratio = (mine, target) => !target ? 1 : Math.max(0, Math.min(1, mine / target));
const foldT = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const STOPW = new Set('a an the and or of to in on for with by at from is are be your you our what how why when who which does do can should will this that these those it its as vs about into than more most new much need make best good right tips guide really'.split(' '));
const QRX2 = /\?\s*$|^(what|how|why|when|who|which|where|should|can|do|does|is|are|will)\b/i;

function compUrlsFrom(sources) {
  const seen = new Set(), firm = [], other = [];
  (sources || []).forEach((s) => {
    let u; try { u = new URL(s.url); } catch (e) { return; }
    if (!/^https?:$/.test(u.protocol) || SKIP_HOSTS.test(u.hostname)) return;
    if (u.pathname === '/' || u.pathname === '') return;
    const host = u.hostname.replace(/^www\./, ''); if (seen.has(host)) return; seen.add(host);
    (FIRM_HOSTS.test(host) ? firm : other).push(u.toString());
  });
  return firm.concat(other).slice(0, 6);
}

/* ---------- the draft, measured the same way as a competitor page ---------- */
function draftProfile() {
  const d = S.draft; if (!d) return null; const C = corpus();
  const heads = C.heads, h2 = heads.filter((h) => h.lvl === 2).map((h) => h.text), h3 = heads.filter((h) => h.lvl === 3).map((h) => h.text);
  const faqQs = (d.faq || []).map((f) => f.q);
  const body = d.body || '';
  const lists = (body.match(/(^|\n)(?:\s*[-*]\s+.+\n?)+/g) || []).length + (body.match(/(^|\n)(?:\s*\d+[.)]\s+.+\n?)+/g) || []).length + ((d.takeaways || []).length ? 1 : 0);
  const tables = (body.match(/(^|\n)\s*\|.+\|\s*\n\s*\|?\s*:?-{3,}/g) || []).length;
  const phrase = (S.seo.phrase || d.phrase || S.brief.phrase || '').trim();
  const title = S.seo.title || d.title || '', h1 = S.seo.h1 || d.h1 || '', meta = S.seo.meta || d.meta || '';
  const has = (t) => !!phrase && phraseIn(t, phrase);
  const text = [title, h1, meta, (d.takeaways || []).join(' '), mdToText(body), (d.faq || []).map((f) => f.q + ' ' + f.a).join(' ')].join(' ');
  return {
    phrase, wordCount: C.words, h2Count: h2.length, h3Count: h3.length + (faqQs.length ? faqQs.length : 0), listCount: lists, tableCount: tables,
    statCount: (C.prose.match(new RegExp(STATRX.source, 'gi')) || []).length,
    questionHeadingCount: h2.concat(h3).filter((x) => QRX2.test(x)).length + faqQs.length,
    hasFaq: (d.faq || []).length >= 2, schema: (d.faq || []).length >= 2 ? ['Article', 'FAQPage', 'Organization'] : ['Article', 'Organization'],
    kwInTitle: has(title), kwInH1: has(h1), kwInMeta: has(meta), text, h2, h3
  };
}
function compMedians(pages) {
  const p = pages.filter((x) => x.ok); const n = p.length;
  const m = (k) => Math.round(med(p.map((x) => x[k] || 0)));
  const ph = (S.brief.phrase || '').trim();
  const kwIn = (s) => !!ph && phraseIn(s || '', ph);
  return { total: n, wordCount: m('wordCount'), h2Count: Math.round(med(p.map((x) => (x.h2 || []).length))), h3Count: Math.round(med(p.map((x) => (x.h3 || []).length))),
    listCount: m('listCount'), statCount: m('statCount'), questionHeadingCount: Math.round(med(p.map((x) => (x.questionHeadings || []).length))),
    kwInTitleN: p.filter((x) => kwIn(x.title)).length, kwInH1N: p.filter((x) => kwIn(x.h1)).length,
    faqN: p.filter((x) => x.hasFaq || (x.questionHeadings || []).length > 0).length, tableN: p.filter((x) => x.tableCount > 0).length,
    schemaN: p.filter((x) => x.hasFaq || (x.schemaTypes || []).some((t) => /FAQPage|Service|Product|HowTo/i.test(t))).length };
}
/* concepts covered by at least two of the pages read (one when only one or two pages) */
function compConcepts(pages) {
  const p = pages.filter((x) => x.ok); const df = new Map();
  p.forEach((pg, i) => new Set((pg.entities || []).map((e) => e.trim())).forEach((e) => { const k = foldT(e); if (k.length < 3) return; if (!df.has(k)) df.set(k, { name: e, pages: new Set() }); df.get(k).pages.add(i); }));
  const minDf = p.length >= 3 ? 2 : 1;
  const firmNames = p.map((x) => foldT(x.domain.split('.')[0]));
  return Array.from(df.values()).filter((g) => g.pages.size >= minDf && !firmNames.some((f) => f && foldT(g.name).replace(/ /g, '').indexOf(f) === 0) && !/kaufman|rossin/i.test(g.name))
    .sort((a, b) => b.pages.size - a.pages.size || b.name.length - a.name.length).slice(0, 30).map((g) => ({ name: g.name, df: g.pages.size }));
}
function headingCovered(h, text) {
  const toks = foldT(h).split(' ').filter((w) => w.length >= 4 && !STOPW.has(w)); if (!toks.length) return true;
  const t = ' ' + foldT(text) + ' '; const hit = toks.filter((w) => t.indexOf(' ' + w) !== -1 || t.indexOf(' ' + w.replace(/s$/, '')) !== -1).length;
  return hit / toks.length >= 0.6;
}
function gapRow(key, label, mine, target, earned, weight, note) { return { key, label, mine, target, earned: +earned.toFixed(1), weight, pct: weight ? Math.round(earned / weight * 100) : 0, note: note || '' }; }
function compFresh() { const C = S.comp; return C && C.pages && C.pages.some((x) => x.ok) && (!C.topic || !S.brief.topic || C.topic.trim().toLowerCase() === S.brief.topic.trim().toLowerCase()) ? C : null; }
function citationGap() {
  const C = compFresh(); if (!C) return null;
  const p = draftProfile(); if (!p) return { noDraft: true, m: compMedians(C.pages) };
  const m = compMedians(C.pages), W = RANK_W, A = ANSWER_W, rr = [], ar = [];
  rr.push(gapRow('kwInTitle', 'Target phrase in title tag', p.kwInTitle ? 'yes' : 'absent', m.kwInTitleN + ' of ' + m.total + ' pages', p.kwInTitle ? W.kwInTitle : 0, W.kwInTitle));
  rr.push(gapRow('kwInH1', 'Target phrase in H1', p.kwInH1 ? 'yes' : 'absent', m.kwInH1N + ' of ' + m.total + ' pages', p.kwInH1 ? W.kwInH1 : 0, W.kwInH1));
  rr.push(gapRow('wordCount', 'Body word count', p.wordCount, m.wordCount, W.wordCount * ratio(p.wordCount, m.wordCount), W.wordCount, m.wordCount && p.wordCount > m.wordCount * 1.15 ? 'over the median; parity is the target, not a floor' : ''));
  rr.push(gapRow('h2Count', 'H2 sections', p.h2Count, m.h2Count, W.h2Count * ratio(p.h2Count, m.h2Count), W.h2Count));
  rr.push(gapRow('h3Count', 'H3 subheading depth', p.h3Count, m.h3Count, W.h3Count * ratio(p.h3Count, m.h3Count), W.h3Count));
  rr.push(gapRow('listCount', 'Bulleted or numbered lists', p.listCount, m.listCount, W.listCount * ratio(p.listCount, m.listCount), W.listCount));
  const faq = p.questionHeadingCount > 0 || p.hasFaq;
  rr.push(gapRow('faq', 'FAQ or Q&A block', faq ? 'yes' : 'no', m.faqN + ' of ' + m.total + ' pages', faq ? W.faq : 0, W.faq));
  rr.push(gapRow('table', 'Comparison table', p.tableCount ? 'yes' : 'no', m.tableN + ' of ' + m.total + ' pages', p.tableCount ? W.table : 0, W.table));
  rr.push(gapRow('kwInMeta', 'Target phrase in meta description', p.kwInMeta ? 'yes' : 'absent', '—', p.kwInMeta ? W.kwInMeta : 0, W.kwInMeta));
  ar.push(gapRow('stats', 'Quantified, attributable claims', p.statCount, m.statCount, A.stats * ratio(p.statCount, m.statCount), A.stats, 'only figures from verified sources count; never add one to score'));
  const qt = Math.max(m.questionHeadingCount, 3);
  ar.push(gapRow('questionHeadings', 'Question-shaped headings', p.questionHeadingCount, qt, A.questionHeadings * ratio(p.questionHeadingCount, qt), A.questionHeadings, m.questionHeadingCount < 3 ? 'target of 3 is an AI-answer floor, not parity' : ''));
  ar.push(gapRow('table', 'Extractable comparison table', p.tableCount ? 'yes' : 'no', 'yes', p.tableCount ? A.table : 0, A.table));
  ar.push(gapRow('schema', 'FAQPage or Service schema', p.hasFaq ? 'yes (in the export)' : 'none', m.schemaN + ' of ' + m.total + ' pages', p.hasFaq ? A.schema : 0, A.schema));
  const concepts = compConcepts(C.pages), txt = ' ' + foldT(p.text) + ' ';
  const missing = concepts.filter((c) => { const f = foldT(c.name); return txt.indexOf(' ' + f + ' ') === -1 && txt.indexOf(' ' + f + 's ') === -1; });
  const hit = concepts.length - missing.length;
  ar.push(gapRow('entities', 'Concepts the top pages share', hit + ' of ' + concepts.length, concepts.length, A.entities * ratio(hit, Math.max(concepts.length, 1)), A.entities, missing.length ? 'missing: ' + missing.slice(0, 10).map((x) => x.name).join(', ') : ''));
  const seenH = new Set(), headGaps = [];
  C.pages.filter((x) => x.ok).forEach((pg) => (pg.h2 || []).concat(pg.questionHeadings || []).forEach((h) => { const k = foldT(h); if (!k || seenH.has(k) || h.length > 120) return; seenH.add(k); if (!headingCovered(h, p.text)) headGaps.push({ h, from: pg.domain }); }));
  const rank = Math.round(rr.reduce((s, x) => s + x.earned, 0)), answer = Math.round(ar.reduce((s, x) => s + x.earned, 0));
  return { m, p, rr, ar, rank, answer, overall: Math.round((rank + answer) / 2), missing, concepts, headGaps: headGaps.slice(0, 14) };
}
function gapFixes(G) {
  if (!G || G.noDraft) return [];
  const out = [], short = (r) => r.pct < 85;
  const R = {}; G.rr.concat(G.ar).forEach((r) => { R[r.label] = r; });
  G.rr.forEach((r) => {
    if (!short(r)) return;
    if (r.key === 'kwInTitle') out.push('Put the target phrase "' + G.p.phrase + '" in the title tag.');
    else if (r.key === 'kwInH1') out.push('Put the target phrase "' + G.p.phrase + '" in the H1.');
    else if (r.key === 'kwInMeta') out.push('Use the target phrase in the meta description.');
    else if (r.key === 'wordCount') out.push('The ranking pages run about ' + G.m.wordCount + ' words against ' + G.p.wordCount + ' here. Add depth on the missing topics below rather than padding, and stay inside the KR length for this format.');
    else if (r.key === 'h2Count') out.push('Add H2 sections to reach about ' + G.m.h2Count + ' (now ' + G.p.h2Count + '), using the uncovered competitor topics below.');
    else if (r.key === 'h3Count') out.push('Break long sections into H3 subheadings (top pages use about ' + G.m.h3Count + ').');
    else if (r.key === 'listCount') out.push('Turn steps or criteria into bulleted or numbered lists (top pages use about ' + G.m.listCount + ').');
    else if (r.key === 'faq') out.push('Add an FAQ block of real reader questions.');
    else if (r.key === 'table') out.push('Add one comparison table where the content compares options.');
  });
  G.ar.forEach((r) => {
    if (!short(r)) return;
    if (r.key === 'questionHeadings') out.push('Phrase at least ' + r.target + ' headings as the questions readers ask, so AI answers can lift the section under them.');
    else if (r.key === 'stats') out.push('Where a verified source supports it, state the figure with its source. Do not add any figure that is not in VERIFIED SOURCES; keep [SOURCE NEEDED] markers.');
    else if (r.key === 'entities' && G.missing.length) out.push('Cover these concepts the top pages share, where they are accurate for this topic: ' + G.missing.slice(0, 8).map((x) => x.name).join(', ') + '.');
  });
  if (G.headGaps.length) out.push('Competitor topics this draft does not answer yet (add only those that fit the angle): ' + G.headGaps.slice(0, 6).map((x) => '"' + x.h + '"').join('; ') + '.');
  return out;
}
function gapScoresHtml(G) {
  return '<div class="gapscores"><div><b>' + G.rank + '</b><span>Ranking signals / 100</span></div><div><b>' + G.answer + '</b><span>AI-citation signals / 100</span></div><div><b>' + G.m.total + '</b><span>Pages compared</span></div></div>';
}
function gapTable(rows) {
  return '<table class="tbl compact"><tr><th>Signal</th><th>This draft</th><th>Top pages</th><th>Points</th></tr>' + rows.map((r) => '<tr><td><b>' + esc(r.label) + '</b>' + (r.note ? '<div class="cmini">' + esc(r.note) + '</div>' : '') + '</td><td>' + esc(r.mine) + '</td><td>' + esc(r.target) + '</td><td>' + r.earned + ' / ' + r.weight + '</td></tr>').join('') + '</table>';
}
function gapHtml(G, full) {
  if (!G) return '<div class="msg">No competitor pages read yet. In the brief, open Competitor research and click Research competitors, or paste addresses and click Read and measure these pages.</div>';
  if (G.noDraft) return '<div class="msg">' + G.m.total + ' competitor page' + (G.m.total === 1 ? '' : 's') + ' measured (median ' + G.m.wordCount + ' words, ' + G.m.h2Count + ' H2s). The scores appear once there is a draft.</div>';
  const fixes = gapFixes(G);
  let h = gapScoresHtml(G);
  if (fixes.length) h += '<h3>What to change, in order</h3><ol>' + fixes.map((f) => '<li>' + esc(f) + '</li>').join('') + '</ol>' + (full ? '<p class="hint">Improve with Claude now works on these too, alongside the checks above.</p>' : '');
  else h += '<div class="msg ok">This draft matches or beats the pages that rank on every measured signal.</div>';
  if (full) h += '<details style="margin-top:12px"><summary>Ranking signals (' + G.rank + ' / 100)</summary><div style="padding:10px 0">' + gapTable(G.rr) + '</div></details><details><summary>AI-citation signals (' + G.answer + ' / 100)</summary><div style="padding:10px 0">' + gapTable(G.ar) + '</div></details>';
  return h;
}
function renderComp() {
  const box = $('compOut'); if (!box) return; const C = S.comp;
  if (!C || !C.pages || !C.pages.length) { box.classList.add('hidden'); $('gapBrief').innerHTML = gapHtml(null); return; }
  box.classList.remove('hidden'); const ok = C.pages.filter((x) => x.ok), bad = C.pages.filter((x) => !x.ok), m = compMedians(C.pages);
  let h = '<div class="hint" style="margin-bottom:8px">Read ' + ok.length + ' of ' + C.pages.length + ' pages on ' + esc(fmtDate((C.at || '').slice(0, 10)) || (C.at || '').slice(0, 10)) + '.</div>';
  if (ok.length) {
    h += '<table class="tbl compact"><tr><th>Page</th><th>Words</th><th>H2</th><th>Questions</th><th>Lists</th><th>Tables</th><th>Figures</th><th>Schema</th></tr>' +
      ok.map((x) => '<tr><td class="v"><b>' + esc(x.domain) + '</b><div class="cmini">' + esc((x.title || x.h1 || '').slice(0, 90)) + '</div></td><td>' + x.wordCount + '</td><td>' + (x.h2 || []).length + '</td><td>' + (x.questionHeadings || []).length + '</td><td>' + x.listCount + '</td><td>' + x.tableCount + '</td><td>' + x.statCount + '</td><td class="v">' + esc((x.schemaTypes || []).filter((t) => !/WebSite|BreadcrumbList|ImageObject|SiteNavigationElement|ListItem|EntryPoint|SearchAction|ReadAction|WebPage/i.test(t)).slice(0, 3).join(', ') || '—') + '</td></tr>').join('') +
      '<tr><td><b>Median</b></td><td>' + m.wordCount + '</td><td>' + m.h2Count + '</td><td>' + m.questionHeadingCount + '</td><td>' + m.listCount + '</td><td>' + m.tableN + ' of ' + m.total + '</td><td>' + m.statCount + '</td><td>' + m.schemaN + ' of ' + m.total + ' FAQ/Service</td></tr></table>';
    const cc = compConcepts(C.pages);
    if (cc.length) h += '<h3>Concepts the top pages share</h3><div class="chips">' + cc.slice(0, 20).map((c) => '<span class="chip">' + esc(c.name) + ' · ' + c.df + '</span>').join('') + '</div>';
    const qs = []; ok.forEach((x) => (x.questionHeadings || []).forEach((q) => { if (qs.length < 12 && !qs.some((y) => foldT(y) === foldT(q))) qs.push(q); }));
    if (qs.length) h += '<h3>Questions their headings answer</h3><ul>' + qs.map((q) => '<li>' + esc(q) + '</li>').join('') + '</ul>';
  }
  if (bad.length) h += '<div class="msg" style="margin-top:10px">Could not read: ' + bad.map((x) => esc(x.url) + ' (' + esc(x.error) + ')').join('; ') + '. Some firm sites block automated readers; paste the text into your notes instead.</div>';
  box.innerHTML = h; $('gapBrief').innerHTML = gapHtml(citationGap(), false);
  const s = $('sumComp'); if (s) s.textContent = ok.length + ' competitor page' + (ok.length === 1 ? '' : 's') + ' measured' + (S.intel && S.intel.gaps ? ', ' + S.intel.gaps.length + ' gaps found' : '');
}
function renderGapCheck() { const el = $('gapCheck'); if (el) el.innerHTML = gapHtml(citationGap(), true); }
function compSummary() {
  const C = compFresh(); if (!C) return ''; const ok = C.pages.filter((x) => x.ok); if (!ok.length) return '';
  const m = compMedians(C.pages), cc = compConcepts(C.pages);
  const heads = []; ok.forEach((x) => (x.h2 || []).slice(0, 10).forEach((h) => { if (heads.length < 24) heads.push(h + ' (' + x.domain + ')'); }));
  return 'MEASURED ON ' + ok.length + ' COMPETITOR PAGES (read live): ' + ok.map((x) => x.domain).join(', ') + '. Median ' + m.wordCount + ' words, ' + m.h2Count + ' H2 sections, ' + m.questionHeadingCount + ' question headings, ' + m.listCount + ' lists; ' + m.tableN + ' of ' + m.total + ' use a table; ' + m.faqN + ' of ' + m.total + ' have an FAQ.\nConcepts they share: ' + cc.slice(0, 15).map((c) => c.name).join(', ') + '\nTheir H2 headings: ' + heads.join(' | ');
}
async function crawlUrls(urls, hintEl) {
  if (!window.__KR_LIVE) throw new Error('reading competitor pages needs the live site');
  if (window.__KR_GUEST) throw new Error('Sign in (top right) to read competitor pages. Guest view can still run every check');
  const r = await fetch('/api/crawl', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ urls }), signal: ctl && ctl.signal });
  if (!r.ok) throw new Error((await r.text()).slice(0, 200));
  const j = await r.json(); S.comp = { at: j.at, topic: S.brief.topic, pages: j.pages }; persist(); renderComp(); renderGapCheck(); return S.comp;
}
async function runCrawl() {
  const hint = $('crawlHint'); const urls = $('c_urls').value.split(/\s+/).map((x) => x.trim()).filter((x) => /^https?:\/\//i.test(x)).slice(0, 8);
  if (!urls.length) { hint.textContent = 'Add at least one address that starts with https://'; return; }
  if (!window.__KR_LIVE) { hint.textContent = 'Reading pages needs the live site.'; return; }
  S.compUrls = urls.join('\n'); persist(); $('btnCrawl').disabled = true; hint.textContent = 'Reading ' + urls.length + ' page' + (urls.length === 1 ? '' : 's') + '. About 10 to 20 seconds.';
  try { const c = await crawlUrls(urls); hint.textContent = 'Done. ' + c.pages.filter((x) => x.ok).length + ' of ' + c.pages.length + ' read.'; } catch (e) { hint.textContent = 'Could not read the pages: ' + (e.message || e); } finally { $('btnCrawl').disabled = false; }
}

/* research: live web search on the live site, then read the pages it found */
const _errCopy = errCopy;
errCopy = function (e) { if (e && (e.code === 'gateway_credit' || e.code === 'guest') && !(ctl && ctl.signal.aborted)) return e.message + '.'; return _errCopy(e); };
const _buildIntelPrompt = buildIntelPrompt;
buildIntelPrompt = function () {
  let p = _buildIntelPrompt();
  if (window.__KR_LIVE) p = p.replace(/STEP 1 [^\n]*RESEARCH \(use your training knowledge\):/, 'STEP 1 — RESEARCH (search the live web now, up to 5 searches: the Google results for this topic, the competitor firm articles that rank for it, the People Also Ask questions, and what AI answers say). Base the analysis on what you actually find and prefer pages published by CPA and advisory firms. Use your knowledge only to fill gaps:');
  const cs = compSummary(); if (cs) p = p.replace('STEP 3 ', cs + '\n\nSTEP 3 ');
  return p;
};
runIntelCore = async function (sample) {
  let j, sources = [], webOn = false;
  if (window.__KR_LIVE) {
    const r = await sample(buildIntelPrompt(), { web: true, signal: ctl && ctl.signal, maxTokens: 6000 });
    sources = r.sources || []; webOn = r.web !== false; const m = String(r.text).match(/\{[\s\S]*\}/); j = JSON.parse(m ? m[0] : r.text);
  } else j = await askJson(sample, buildIntelPrompt());
  const arr = (x) => (Array.isArray(x) ? x.map(String).slice(0, 8) : []);
  S.intel = { covered: arr(j.covered), gaps: arr(j.gaps), questions: arr(j.questions), h2s: arr(j.h2s), entities: arr(j.entities), competitors: arr(j.competitors), angle: String(j.angle || ''), phrase: String(j.phrase || ''), sources: sources.slice(0, 20), live: webOn };
  persist();
  if (window.__KR_LIVE) {
    const found = compUrlsFrom(sources), box = $('c_urls');
    if (found.length && box && (!box.value.trim() || box.value === S.compAutoVal)) { box.value = found.join('\n'); S.compUrls = box.value; S.compAutoVal = box.value; persist(); }
    const urls = (box ? box.value : '').split(/\s+/).filter((x) => /^https?:\/\//i.test(x)).slice(0, 8);
    if (urls.length) { try { await crawlUrls(urls); } catch (e) { if (ctl && ctl.signal.aborted) throw e; } }
  }
  return S.intel;
};
const _renderIntel = renderIntel;
renderIntel = function () {
  _renderIntel(); const i = S.intel, box = $('intelOut'); if (!i || !box) return;
  if (window.__KR_LIVE && i.live === false && i.covered && i.covered.length) box.insertAdjacentHTML('afterbegin', '<div class="msg" style="margin-bottom:12px">Live web search is not available on the current AI Gateway plan, so this research comes from the model\'s own knowledge (Gemini on the free plan). Paste competitor addresses below and the page reader reads them live.</div>');
  if (i.sources && i.sources.length) box.insertAdjacentHTML('beforeend', '<h3>Pages Claude found on the live web</h3><ul class="srcfound">' + i.sources.slice(0, 12).map((s) => '<li>' + esc(s.title || s.url) + ' <span class="cmini">' + esc(s.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 80)) + '</span></li>').join('') + '</ul>');
  renderComp();
};
const _intelBlock = intelBlock;
intelBlock = function () { const cs = compSummary(); return _intelBlock() + (cs ? '\n' + cs : ''); };
const _checksToIssues = checksToIssues;
checksToIssues = function (R) {
  const base = _checksToIssues(R), fx = gapFixes(citationGap());
  return fx.length ? base + (base ? '\n' : '') + fx.map((f) => '[Competitor gap] ' + f).join('\n') : base;
};
const _renderCheck = renderCheck;
renderCheck = function () { const R = _renderCheck(); renderGapCheck(); return R; };
const _writeBrief = writeBrief;
writeBrief = function () { _writeBrief(); const b = $('c_urls'); if (b) b.value = S.compUrls || ''; renderComp(); if (typeof renderIdeas === 'function') renderIdeas(); };
const _startNew = startNew;
startNew = function () { const r = _startNew(); const b = $('c_urls'); if (b && !S.compUrls) b.value = ''; renderComp(); return r; };
document.addEventListener('DOMContentLoaded', () => {});
(function bindComp() {
  const b = $('btnCrawl'); if (b) b.addEventListener('click', runCrawl);
  const u = $('c_urls'); if (u) u.addEventListener('input', () => { S.compUrls = u.value; persist(); });
  if (window.__KR_LIVE) { const h = $('intelHint'); if (h && !h.textContent) h.textContent = 'Live web search is on.'; }
})();
/* ---------- topic ideas ---------- */
function ideaPrompt(focus) {
  const line = LINES[S.brief.line] || 'General';
  const ok = S.comp && S.comp.pages ? S.comp.pages.filter((x) => x.ok) : [];
  const comp = ok.length ? '\nCOMPETITOR PAGES ALREADY READ (' + ok.map((x) => x.domain).join(', ') + '). Their headings:\n' + ok.flatMap((x) => [x.h1].concat(x.h2 || [])).filter(Boolean).slice(0, 60).join(' | ') : '';
  return 'You suggest article topics for Kaufman Rossin, an independent CPA and advisory firm based in South Florida.\n' +
    'SERVICE LINE: ' + line + '\nFOCUS FROM THE WRITER: ' + (focus || 'none') + comp + '\n' +
    'Today is ' + today() + '. Suggest 6 article topics a KR client or prospect is actively searching for or asking an AI assistant about now. Mix timely topics (deadlines, new rules, seasonal decisions) with evergreen questions. ' +
    (ok.length ? 'At least 2 should fill a gap the competitor headings above leave open. ' : '') +
    'Each topic is one plain sentence a writer can paste into a brief, specific enough to write 1,200 words on. Do not invent statistics, rule numbers or dates you are not sure of. ' +
    'Return ONLY JSON: {"ideas":[{"topic":"...","why":"one sentence on why readers want this now","phrase":"the 2 to 5 word search phrase"}]}';
}
async function runIdeas() {
  const hint = $('ideaHint'), out = $('ideaOut'), btn = $('btnIdeas');
  const sample = await getSample(); if (!sample) { hint.textContent = 'Claude is not available in this view.'; return; }
  ctl = new AbortController(); btn.disabled = true; hint.textContent = 'Thinking of topics. About 10 to 20 seconds.';
  try {
    const j = await askJson(sample, ideaPrompt($('ideaFocus').value.trim()));
    const ideas = (Array.isArray(j.ideas) ? j.ideas : []).filter((x) => x && x.topic).slice(0, 8).map((x) => ({ topic: String(x.topic), why: String(x.why || ''), phrase: String(x.phrase || '') }));
    if (!ideas.length) throw new Error('No ideas came back. Try again.');
    S.ideas = ideas; persist(); renderIdeas(); hint.textContent = 'Click an idea to use it.';
  } catch (e) { hint.textContent = errCopy(e); } finally { btn.disabled = false; ctl = null; }
}
function renderIdeas() {
  const out = $('ideaOut'); if (!out) return; const ideas = S.ideas || [];
  if (!ideas.length) { out.classList.add('hidden'); out.innerHTML = ''; return; }
  out.classList.remove('hidden');
  out.innerHTML = ideas.map((x, i) => '<div class="idea"><b>' + esc(x.topic) + '</b><p>' + esc(x.why) + (x.phrase ? ' · Search phrase: ' + esc(x.phrase) : '') + '</p><button class="btn ghost sm use" data-idea="' + i + '">Use this topic</button></div>').join('');
}
function useIdea(i) {
  const x = (S.ideas || [])[i]; if (!x) return;
  $('b_topic').value = x.topic; if (x.phrase) $('b_phrase').value = x.phrase; readBrief(); persist();
  $('b_topic').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('b_topic').focus({ preventScroll: true });
  toast('Topic set. Click Research competitors or Write the article.');
}
(function bindIdeas() {
  const b = $('btnIdeas'); if (b) b.addEventListener('click', runIdeas);
  const o = $('ideaOut'); if (o) o.addEventListener('click', (e) => { const t = e.target.closest('[data-idea]'); if (t) useIdea(+t.dataset.idea); });
  renderIdeas();
  // every section of the request starts open
  document.querySelectorAll('#st-brief details').forEach((d) => { d.open = true; });
})();
