const auth = require('./_auth');
// Claude for the KR Content Builder, through Vercel AI Gateway.
// Auth: AI_GATEWAY_API_KEY if the project has one (lets a key from another Vercel team pay),
// otherwise the deployment's own Vercel OIDC token.
// POST { prompt, web?: boolean, maxTokens?: number, stream?: boolean }
//  stream=true  -> text/plain stream of the reply as it is written
//  stream=false -> JSON { text, sources: [{url,title}] }
const GATEWAY = 'https://ai-gateway.vercel.sh/v1/messages';
// First model the team's AI Gateway plan allows. Sonnet 5.5 needs AI Gateway credit; on the
// free tier the gateway refuses Claude, so Gemini 2.5 Flash (allowed on the free tier) answers instead.
const MODELS = (process.env.KR_MODELS || 'anthropic/claude-sonnet-5.5,anthropic/claude-haiku-4.5,google/gemini-2.5-flash,deepseek/deepseek-v4-flash').split(',').map((x) => x.trim()).filter(Boolean);

function token(req) {
  return process.env.AI_GATEWAY_API_KEY || req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || '';
}
function sameOrigin(req) {
  const o = req.headers.origin; if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
}
async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = []; for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.statusCode = 405; return res.end('POST only'); }
  if (!sameOrigin(req)) { res.statusCode = 403; return res.end('Forbidden'); }
  if (!auth.guard(req, res)) return;
  let b; try { b = await readBody(req); } catch (e) { res.statusCode = 400; return res.end('Bad JSON'); }
  const prompt = String(b.prompt || '');
  if (!prompt || prompt.length > 400000) { res.statusCode = 400; return res.end('Missing or oversized prompt'); }
  const tok = token(req);
  if (!tok) { res.statusCode = 500; return res.end('No AI Gateway credential on this deployment'); }
  const want = Math.min(Math.max(parseInt(b.maxTokens, 10) || 8000, 256), 16000);
  const base = {
    max_tokens: 0,
    messages: [{ role: 'user', content: prompt }],
    stream: !!b.stream
  };
  const ac = new AbortController(); req.on('close', () => { if (!res.writableEnded) ac.abort(); });
  const call = (model, web) => fetch(GATEWAY, { method: 'POST', signal: ac.signal,
    headers: { 'content-type': 'application/json', 'anthropic-version': '2023-06-01', authorization: 'Bearer ' + tok },
    body: JSON.stringify(Object.assign({ model }, base, web ? { tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }] } : {})) });
  let up, used = '', web = !!b.web, lastErr = '';
  try {
    for (const model of MODELS) {
      const claude = model.startsWith('anthropic/');
      web = !!b.web && claude; // the built-in web search tool only exists on Claude models
      base.max_tokens = claude ? want : Math.max(want, 4000); // other models spend part of the budget thinking
      up = await call(model, web);
      if (!up.ok && web && up.status >= 400 && up.status < 500) {
        const t = await up.text(); lastErr = t;
        if (/free tier|no_providers_available/i.test(t) && !/web.?search/i.test(t)) continue; // model not on this plan
        web = false; up = await call(model, false); // web search not available: answer from knowledge
      }
      if (!up.ok && up.status >= 400 && up.status < 500 && up.status !== 429) { const t = await up.text(); lastErr = t; continue; } // this model is not usable here: try the next one
      used = model; break;
    }
  } catch (e) { res.statusCode = 502; return res.end('Could not reach Claude: ' + e.message); }
  if (!used) { console.error('no usable model:', lastErr.slice(0, 800)); res.statusCode = 402; return res.end('Claude is not switched on for this site yet. The Vercel AI Gateway on this account is on the free tier, which does not include Claude models. Add AI Gateway credit in Vercel (AI Gateway, Top up) and drafting works with no other change. Until then, use Paste a draft: every check and the competitor tools still work'); }
  if (!up.ok) { const t = await up.text(); res.statusCode = up.status; return res.end('Claude error ' + up.status + ': ' + t.slice(0, 600)); }
  res.setHeader('x-kr-model', used); res.setHeader('x-kr-web', web ? 'on' : 'off');

  if (!b.stream) {
    const j = await up.json(); const text = [], sources = [], seen = new Set();
    for (const blk of j.content || []) {
      if (blk.type === 'text') { text.push(blk.text); for (const c of blk.citations || []) if (c.url && !seen.has(c.url)) { seen.add(c.url); sources.push({ url: c.url, title: c.title || '' }); } }
      if (blk.type === 'web_search_tool_result' && Array.isArray(blk.content)) for (const r of blk.content) if (r.url && !seen.has(r.url)) { seen.add(r.url); sources.push({ url: r.url, title: r.title || '' }); }
    }
    res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store');
    return res.end(JSON.stringify({ text: text.join(''), sources, stop: j.stop_reason || '', model: used, web }));
  }
  res.setHeader('content-type', 'text/plain; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.setHeader('x-accel-buffering', 'no');
  const reader = up.body.getReader(), dec = new TextDecoder(); let buf = '';
  try {
    for (;;) {
      const { value, done } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true }); let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        let ev; try { ev = JSON.parse(line.slice(5)); } catch (e) { continue; }
        if (ev.type === 'content_block_delta' && ev.delta && ev.delta.type === 'text_delta') res.write(ev.delta.text);
        else if (ev.type === 'error') res.write('\n[[KR_ERROR]] ' + ((ev.error && ev.error.message) || 'stream error'));
      }
    }
  } catch (e) { if (!ac.signal.aborted) res.write('\n[[KR_ERROR]] ' + e.message); }
  res.end();
};
