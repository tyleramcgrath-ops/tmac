const auth = require('./_auth');
// Competitor page reader for the KR Content Builder (port of the SEO Competitor
// Intelligence extractor). Fetches each competitor page directly from its own site
// and returns what is measurably on it. No third-party API is involved.
// POST { urls: [string] }  ->  { pages: [...] }
const dns = require('dns').promises;
const net = require('net');

const UA = 'Mozilla/5.0 (compatible; KRContentBuilder/1.0; +https://kr-content-builder.vercel.app)';
const MAX_BYTES = 2.5 * 1024 * 1024;

function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const p = ip.split('.').map(Number);
    return p[0] === 10 || p[0] === 127 || p[0] === 0 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) || p[0] >= 224;
  }
  const l = ip.toLowerCase();
  return l === '::1' || l === '::' || l.startsWith('fc') || l.startsWith('fd') || l.startsWith('fe80') || l.startsWith('::ffff:127.') || l.startsWith('::ffff:10.') || l.startsWith('::ffff:192.168.');
}
async function safeUrl(u) {
  let url; try { url = new URL(u); } catch (e) { throw new Error('not a valid address'); }
  if (!/^https?:$/.test(url.protocol)) throw new Error('only http and https pages');
  if (url.username || url.password) throw new Error('addresses with credentials are not read');
  const h = url.hostname;
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(h)) throw new Error('private address');
  const addrs = net.isIP(h) ? [{ address: h }] : await dns.lookup(h, { all: true });
  if (!addrs.length || addrs.some((a) => privateIp(a.address))) throw new Error('private address');
  return url;
}
async function fetchPage(u) {
  let url = await safeUrl(u);
  for (let hop = 0; hop < 4; hop++) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 12000);
    let r;
    try { r = await fetch(url, { redirect: 'manual', signal: ac.signal, headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml', 'accept-language': 'en-US,en;q=0.9' } }); }
    finally { clearTimeout(t); }
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = await safeUrl(new URL(r.headers.get('location'), url).toString()); continue; }
    if (!r.ok) throw new Error('the site answered ' + r.status);
    const ct = r.headers.get('content-type') || ''; if (!/html|xml/i.test(ct)) throw new Error('not an HTML page');
    const reader = r.body.getReader(); const chunks = []; let n = 0;
    for (;;) { const { value, done } = await reader.read(); if (done) break; n += value.length; chunks.push(value); if (n > MAX_BYTES) { try { reader.cancel(); } catch (e) {} break; } }
    return { html: Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8'), finalUrl: url.toString() };
  }
  throw new Error('too many redirects');
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…' };
function decode(s) { return String(s).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => { if (e[0] === '#') { const c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return isFinite(c) ? String.fromCodePoint(c) : m; } return ENT[e.toLowerCase()] != null ? ENT[e.toLowerCase()] : m; }); }
function textOf(h) { return decode(String(h).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(); }
function all(re, s) { const out = []; let m; while ((m = re.exec(s))) out.push(m); return out; }
function attr(tag, name) { const m = tag.match(new RegExp(name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')', 'i')); return m ? decode(m[2] != null ? m[2] : m[3]) : ''; }
const STATRX = /(\d+(?:\.\d+)?\s?%|\$\s?\d[\d,.]*|\b\d{1,3}(?:,\d{3})+\b|\b\d+(?:\.\d+)?\s?(?:percent|million|billion|thousand|trillion)\b)/gi;
const QRX = /\?\s*$|^(what|how|why|when|who|which|where|should|can|do|does|is|are|will)\b/i;
const STOP = new Set('The This That These Those Our Your Their What When Where Which Why How Who Is Are Was Were Will Can May Should Could Would Do Does Did And But For With From Into About After Before Under Over Here There Learn More Read Contact Subscribe Share Related Home Insights News Services Industries Careers Privacy Terms Cookie Cookies Menu Search Back Next Previous Click Download View All Get Find Join Sign'.split(' '));

function schemaTypes(blocks) {
  const types = new Set(); let faq = false, published = '', modified = '', author = '';
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    const t = o['@type']; (Array.isArray(t) ? t : t ? [t] : []).forEach((x) => { types.add(String(x)); if (/FAQPage/i.test(x)) faq = true; });
    if (o.datePublished && !published) published = String(o.datePublished);
    if (o.dateModified && !modified) modified = String(o.dateModified);
    if (o.author && !author) { const a = Array.isArray(o.author) ? o.author[0] : o.author; author = typeof a === 'string' ? a : (a && a.name) || ''; }
    Object.keys(o).forEach((k) => { if (k !== '@context') walk(o[k]); });
  };
  blocks.forEach((b) => { try { walk(JSON.parse(b.trim().replace(/^<!--|-->$/g, ''))); } catch (e) { /* invalid JSON-LD is skipped */ } });
  return { types: Array.from(types).slice(0, 20), faq, published, modified, author };
}
function entitiesOf(text) {
  const counts = new Map();
  const add = (e) => { e = e.trim(); if (e.length < 3 || e.length > 60) return; counts.set(e, (counts.get(e) || 0) + 1); };
  all(/\b(?:[A-Z][a-z]+(?:[-'][A-Za-z]+)?|[A-Z]{2,})(?:\s+(?:of|for|and|the|on|&)?\s*(?:[A-Z][a-z]+|[A-Z]{2,}|\d{3,4}[A-Z]?)){1,4}\b/g, text).forEach((m) => {
    const words = m[0].split(/\s+/); while (words.length && STOP.has(words[0])) words.shift(); const e = words.join(' ');
    if (words.length >= 2) add(e);
  });
  all(/\b[A-Z]{2,6}s?\b/g, text).forEach((m) => { if (!/^(THE|AND|FOR|YOU|OUR|ALL|NEW|FAQ|USA|CPA|LLC|INC)$/.test(m[0])) add(m[0]); });
  all(/\b(?:Section|Form|Rule|Notice|Revenue Procedure|Rev\. Proc\.|Publication|Pub\.|ASC|IRC|Schedule)\s+[0-9][0-9A-Za-z().-]*/g, text).forEach((m) => add(m[0]));
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 50).map((x) => x[0]);
}
function extract(html, finalUrl) {
  const ld = all(/<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi, html).map((m) => m[1]);
  const head = (html.match(/<head[\s\S]*?<\/head>/i) || [''])[0];
  const title = textOf((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || ['', ''])[1]);
  const metas = all(/<meta\b[^>]*>/gi, head).map((m) => m[0]);
  const metaBy = (k) => { const t = metas.find((x) => new RegExp('(name|property)\\s*=\\s*["\']' + k + '["\']', 'i').test(x)); return t ? attr(t, 'content') : ''; };
  let body = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<svg[\s\S]*?<\/svg>/gi, ' ');
  const main = (body.match(/<article\b[\s\S]*<\/article>/i) || body.match(/<main\b[\s\S]*<\/main>/i) || [null])[0];
  let scope = main || body.replace(/<(nav|header|footer|aside|form)\b[\s\S]*?<\/\1>/gi, ' ');
  const heads = (tag) => all(new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'gi'), scope).map((m) => textOf(m[1])).filter((x) => x && x.length < 200);
  const h1 = heads('h1'), h2 = heads('h2'), h3 = heads('h3');
  const text = textOf(scope);
  const words = (text.match(/\b[\w'’-]+\b/g) || []).length;
  const sc = schemaTypes(ld);
  const kwMod = metaBy('article:modified_time') || sc.modified, kwPub = metaBy('article:published_time') || sc.published;
  return {
    ok: true, url: finalUrl, domain: new URL(finalUrl).hostname.replace(/^www\./, ''),
    title, meta: metaBy('description') || metaBy('og:description'), canonical: attr((head.match(/<link[^>]*rel\s*=\s*["']canonical["'][^>]*>/i) || [''])[0], 'href'),
    h1: h1[0] || '', h2: h2.slice(0, 40), h3: h3.slice(0, 60), wordCount: words,
    listCount: (scope.match(/<(ul|ol)\b/gi) || []).length, tableCount: (scope.match(/<table\b/gi) || []).length,
    statCount: (text.match(STATRX) || []).length, questionHeadings: h2.concat(h3).filter((x) => QRX.test(x)).slice(0, 30),
    schemaTypes: sc.types, hasFaq: sc.faq, published: kwPub, modified: kwMod, author: sc.author || metaBy('author'),
    entities: entitiesOf(text), excerpt: text.slice(0, 600)
  };
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = []; for await (const c of req) chunks.push(c); return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}
module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.statusCode = 405; return res.end('POST only'); }
  if (!auth.guard(req, res)) return;
  const o = req.headers.origin; if (o) { try { if (new URL(o).host !== req.headers.host) { res.statusCode = 403; return res.end('Forbidden'); } } catch (e) { res.statusCode = 403; return res.end('Forbidden'); } }
  let b; try { b = await readBody(req); } catch (e) { res.statusCode = 400; return res.end('Bad JSON'); }
  const urls = Array.from(new Set((Array.isArray(b.urls) ? b.urls : []).map((x) => String(x).trim()).filter(Boolean))).slice(0, 8);
  if (!urls.length) { res.statusCode = 400; return res.end('No addresses'); }
  const pages = await Promise.all(urls.map(async (u) => {
    try { const r = await fetchPage(u); return extract(r.html, r.finalUrl); }
    catch (e) { return { ok: false, url: u, error: e.name === 'AbortError' ? 'the site took too long to answer' : String(e.message || e) }; }
  }));
  res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify({ pages, at: new Date().toISOString() }));
};
module.exports._extract = extract;
