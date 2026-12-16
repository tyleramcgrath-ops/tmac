// Sign-in for the live site. Turned on by setting KR_PASSWORD on the Vercel project.
// While KR_PASSWORD is unset the site stays open and everyone has full use.
const crypto = require('crypto');
const DAY = 864e5;
function enabled() { return !!process.env.KR_PASSWORD; }
function secret() { return process.env.KR_SESSION_SECRET || crypto.createHash('sha256').update('kr-builder:' + (process.env.KR_PASSWORD || '')).digest('hex'); }
function sign(v) { return crypto.createHmac('sha256', secret()).update(v).digest('base64url'); }
function make(email) { const v = Buffer.from(email + '|' + (Date.now() + 14 * DAY)).toString('base64url'); return v + '.' + sign(v); }
function cookies(req) { const o = {}; for (const p of String(req.headers.cookie || '').split(';')) { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); } return o; }
function user(req) {
  const c = cookies(req).kr_s; if (!c || c.indexOf('.') < 0) return null;
  const [v, s] = c.split('.'); const good = sign(v);
  if (s.length !== good.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(good))) return null;
  const [email, exp] = Buffer.from(v, 'base64url').toString().split('|');
  return Number(exp) > Date.now() ? email : null;
}
function allowedEmail(email) {
  const list = (process.env.KR_EMAILS || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean);
  if (list.length) return list.includes(email);
  return email.endsWith('@' + (process.env.KR_EMAIL_DOMAIN || 'kaufmanrossin.com').toLowerCase());
}
function samePass(p) { const a = crypto.createHash('sha256').update(String(p)).digest(), b = crypto.createHash('sha256').update(process.env.KR_PASSWORD || '').digest(); return crypto.timingSafeEqual(a, b); }
// For the AI and page-reader endpoints: true if the request may proceed.
function guard(req, res) { if (!enabled() || user(req)) return true; res.statusCode = 401; res.end('Sign in to use this. Guest view can paste a draft and run every check.'); return false; }
module.exports = { enabled, make, user, allowedEmail, samePass, guard };
