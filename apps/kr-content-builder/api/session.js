const auth = require('./_auth');
async function body(req) { if (req.body && typeof req.body === 'object') return req.body; const c = []; for await (const x of req) c.push(x); try { return JSON.parse(Buffer.concat(c).toString() || '{}'); } catch (e) { return {}; } }
const cookie = (v, age) => 'kr_s=' + v + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + age;
module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store'); res.setHeader('content-type', 'application/json');
  if (req.method === 'GET') return res.end(JSON.stringify({ user: auth.user(req), gate: auth.enabled() }));
  if (req.method !== 'POST') { res.statusCode = 405; return res.end('{}'); }
  const o = req.headers.origin; if (o) { try { if (new URL(o).host !== req.headers.host) { res.statusCode = 403; return res.end('{}'); } } catch (e) { res.statusCode = 403; return res.end('{}'); } }
  const b = await body(req);
  if (b.action === 'logout') { res.setHeader('set-cookie', cookie('', 0)); return res.end(JSON.stringify({ ok: true })); }
  if (!auth.enabled()) { res.statusCode = 503; return res.end(JSON.stringify({ error: "Sign-in isn't switched on yet. Use guest view for now: it has everything until sign-in is set up." })); }
  const email = String(b.email || '').trim().toLowerCase();
  if (!auth.allowedEmail(email) || !auth.samePass(b.password || '')) {
    await new Promise((r) => setTimeout(r, 600));
    res.statusCode = 401; return res.end(JSON.stringify({ error: "That email and password don't match. Ask Maria or Karen for a new link." }));
  }
  res.setHeader('set-cookie', cookie(auth.make(email), 14 * 86400));
  return res.end(JSON.stringify({ ok: true, user: email }));
};
