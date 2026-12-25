<script>
/* Live-site bridge: on the Vercel site there is no Claude artifact runtime, so this
   gives the page the same two capabilities through its own server (/api/sample) and a
   normal browser download. Inside a Claude artifact the real runtime is used instead. */
(function () {
  if (window.claude && window.claude.use) return;
  if (location.protocol === 'file:') return; // opened as a plain file: paste mode only, as before
  window.__KR_LIVE = true;
  async function sample(prompt, opts) {
    if (window.__KR_GUEST) { const g = new Error('Guest view can paste a draft and run every check. Sign in (top right) to draft with AI'); g.code = 'guest'; throw g; }
    opts = opts || {}; const stream = typeof opts.onText === 'function';
    const r = await fetch('/api/sample', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: opts.signal,
      body: JSON.stringify({ prompt: prompt, stream: stream, web: !!opts.web, maxTokens: opts.maxTokens || 12000 }) });
    if (!r.ok) { const t = await r.text(); const e = new Error((t || ('error ' + r.status)).slice(0, 300)); if (r.status === 429) e.code = 'rate_limited'; if (r.status === 402) e.code = 'gateway_credit'; if (r.status === 401) e.code = 'guest'; throw e; }
    if (!stream) { const j = await r.json(); return { text: j.text || '', sources: j.sources || [], web: j.web, model: j.model }; }
    const rd = r.body.getReader(), dec = new TextDecoder(); let text = '';
    for (;;) {
      const x = await rd.read(); if (x.done) break; text += dec.decode(x.value, { stream: true });
      const k = text.indexOf('\n[[KR_ERROR]]'); if (k >= 0) throw new Error(text.slice(k + 14).trim());
      opts.onText({ text: text });
    }
    return { text: text };
  }
  const downloads = { save: async function (o) {
    const b = new Blob([o.data], { type: /\.json$/.test(o.filename) ? 'application/json' : /\.html$/.test(o.filename) ? 'text/html' : 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = o.filename; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return { status: 'saved' };
  } };
  window.claude = { use: async function (cap) { return cap === 'sample' ? sample : cap === 'downloads' ? downloads : null; } };
})();
</script>
