// Alerts: tell the customer when a re-scan moved something, without them having to look.
//
// Built on the `alerts` table that migration 001 already created (metric rank|answer, direction
// moves_by|drops_below, threshold, last_fired_at), so this needs no schema change. A project with
// at least one alert row is "watched": after every finished scan of it — scheduled or manual — the
// scan is compared with the previous finished one, and an email goes to the account's address if
//
//   - a score rule fires:   moves_by     |now - before| >= threshold
//                           drops_below  before >= threshold and now < threshold
//   - a finding resolved    (a task key in the previous scan is gone from this one)
//   - a finding reappeared  (a task key absent from the previous scan, present in an earlier one)
//   - AI Overview citation  flipped (cited -> not cited, or the other way)
//
// Findings and citation changes are reported for any watched project; score rules are what the
// customer tunes. Evaluation never throws into the caller: a scan that finished is finished, and
// a mail provider being down must not turn it into a failed one.
//
// Ownership lives in the WHERE clause, as everywhere else in this codebase.
const store = require('./store.js');
const entitlements = require('./entitlements.js');

const UUIDISH = /invalid input syntax for type uuid/;

function clampThreshold(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 100) return undefined;   // undefined = invalid
  return n;
}

// Replace a project's alert rules. Input: { rankMovesBy, answerMovesBy, rankDropsBelow,
// answerDropsBelow } — each an integer 1..100 or null/absent for "off". At least one rule must be
// set; to stop watching, remove them.
async function setAlerts(db, userId, projectId, input) {
  const b = input || {};
  const rules = [];
  const spec = [['rank', 'moves_by', b.rankMovesBy], ['answer', 'moves_by', b.answerMovesBy],
                ['rank', 'drops_below', b.rankDropsBelow], ['answer', 'drops_below', b.answerDropsBelow]];
  for (const [metric, direction, raw] of spec) {
    const t = clampThreshold(raw);
    if (t === undefined) return { error: 'Alert thresholds have to be whole numbers from 1 to 100.', status: 400 };
    if (t !== null) rules.push({ metric, direction, threshold: t });
  }
  if (!rules.length) return { error: 'Set at least one alert threshold, or remove the alerts.', status: 400 };

  try {
    return await db.tx(async (c) => {
      const own = await c.query(
        'SELECT id FROM projects WHERE id = $1 AND user_id = $2 AND archived_at IS NULL', [projectId, userId]);
      if (!own.rows.length) return { error: 'No such project.', status: 404 };
      await c.query('DELETE FROM alerts WHERE project_id = $1', [projectId]);
      for (const r of rules) {
        await c.query('INSERT INTO alerts (project_id, metric, direction, threshold) VALUES ($1, $2, $3, $4)',
          [projectId, r.metric, r.direction, r.threshold]);
      }
      return { alerts: shapeRules(projectId, rules) };
    });
  } catch (e) {
    if (UUIDISH.test(String(e && e.message))) return { error: 'No such project.', status: 404 };
    throw e;
  }
}

async function removeAlerts(db, userId, projectId) {
  try {
    const r = await db.query(
      `DELETE FROM alerts a USING projects p
        WHERE a.project_id = p.id AND p.id = $1 AND p.user_id = $2
       RETURNING a.id`, [projectId, userId]);
    return { ok: true, deleted: r.rows.length };
  } catch (e) {
    if (UUIDISH.test(String(e && e.message))) return { ok: true, deleted: 0 };
    throw e;
  }
}

// Every alert rule on the account, folded to one object per project.
async function listAlerts(db, userId) {
  const r = await db.query(
    `SELECT a.project_id, a.metric, a.direction, a.threshold, a.last_fired_at
       FROM alerts a JOIN projects p ON p.id = a.project_id
      WHERE p.user_id = $1 AND p.archived_at IS NULL`, [userId]);
  const by = {};
  for (const x of r.rows) {
    const o = by[x.project_id] || (by[x.project_id] = { projectId: x.project_id, lastFiredAt: null });
    o[ruleKey(x.metric, x.direction)] = x.threshold;
    if (x.last_fired_at && (!o.lastFiredAt || x.last_fired_at > o.lastFiredAt)) o.lastFiredAt = x.last_fired_at;
  }
  return Object.values(by);
}

const ruleKey = (metric, direction) => metric + (direction === 'moves_by' ? 'MovesBy' : 'DropsBelow');
function shapeRules(projectId, rules) {
  const o = { projectId, lastFiredAt: null };
  for (const r of rules) o[ruleKey(r.metric, r.direction)] = r.threshold;
  return o;
}

// --- comparing two scans ----------------------------------------------------

function fixKeys(findings) {
  const list = (findings && findings.fixes) || [];
  return list.map((f) => (typeof f === 'string' ? f : f && f.key)).filter(Boolean);
}
function aioCited(findings) {
  const a = findings && findings.aio;
  return a && typeof a.cited === 'boolean' ? a.cited : null;
}

// Pure: what changed between `prev` and `cur`, against `rules`. `earlier` is the fix keys seen in
// scans before `prev`, which is what separates a reappeared finding from a brand-new one.
function compare(prev, cur, rules, earlierKeys) {
  const out = { score: [], resolved: [], reappeared: [], aio: null };
  for (const r of rules || []) {
    const before = prev[r.metric], now = cur[r.metric];
    if (before == null || now == null) continue;
    const delta = now - before;
    if (r.direction === 'moves_by' && Math.abs(delta) >= r.threshold) {
      out.score.push({ metric: r.metric, before, now, delta, rule: 'moved by ' + r.threshold + '+' });
    }
    if (r.direction === 'drops_below' && before >= r.threshold && now < r.threshold) {
      out.score.push({ metric: r.metric, before, now, delta, rule: 'dropped below ' + r.threshold });
    }
  }
  const pk = fixKeys(prev.findings), ck = fixKeys(cur.findings);
  // Only compare findings when both scans recorded them; a scan saved before this field existed
  // would otherwise read as "everything resolved".
  if (prev.findings && cur.findings && pk.length + ck.length > 0) {
    const ps = new Set(pk), cs = new Set(ck), es = new Set(earlierKeys || []);
    out.resolved = pk.filter((k) => !cs.has(k));
    out.reappeared = ck.filter((k) => !ps.has(k) && es.has(k));
  }
  const a = aioCited(prev.findings), b = aioCited(cur.findings);
  if (a !== null && b !== null && a !== b) out.aio = { before: a, now: b };
  out.any = out.score.length > 0 || out.resolved.length > 0 || out.reappeared.length > 0 || !!out.aio;
  return out;
}

function message(project, cur, prev, diff, origin) {
  const label = (m) => (m === 'rank' ? 'Rank Score' : 'Answer Score');
  const lines = [
    'Citation Gap re-scanned ' + project.url,
    'Keyword: ' + project.keyword,
    '',
    'Now:    Rank ' + cur.rank + ' / Answer ' + cur.answer,
    'Before: Rank ' + prev.rank + ' / Answer ' + prev.answer + '  (' + new Date(prev.at).toUTCString() + ')',
    ''
  ];
  for (const s of diff.score) {
    lines.push('• ' + label(s.metric) + ' ' + s.rule + ': ' + s.before + ' → ' + s.now + ' (' + (s.delta > 0 ? '+' : '') + s.delta + ')');
  }
  if (diff.aio) lines.push('• AI Overview: ' + (diff.aio.now ? 'this site is now CITED' : 'this site is NO LONGER cited'));
  if (diff.resolved.length) lines.push('• Resolved since the last scan: ' + diff.resolved.join(', '));
  if (diff.reappeared.length) lines.push('• Came back after being resolved: ' + diff.reappeared.join(', '));
  lines.push('', 'Open the dashboard: ' + (origin || '') + '/', '',
    'You get this because alerts are on for this project. Turn them off from the dashboard.');
  const head = diff.score.length ? diff.score.map((s) => label(s.metric) + ' ' + (s.delta > 0 ? '+' : '') + s.delta).join(', ')
    : diff.aio ? (diff.aio.now ? 'now cited in the AI Overview' : 'dropped from the AI Overview')
    : diff.resolved.length ? diff.resolved.length + ' finding(s) resolved' : 'a finding came back';
  return { subject: 'Citation Gap: ' + project.keyword + ' — ' + head, text: lines.join('\n') };
}

// After a scan finishes: compare, and email if anything fired. Returns what it decided, so the
// tests (and logs) can see why it did or did not send. opts.send is the mail seam.
async function evaluate(db, scanId, opts) {
  const o = opts || {};
  try {
    const cur = await db.query(
      `SELECT s.id, s.project_id, s.started_at, s.rank_score, s.answer_score, s.findings,
              p.url, p.keyword, u.email, u.plan, u.plan_status
         FROM scans s JOIN projects p ON p.id = s.project_id JOIN users u ON u.id = p.user_id
        WHERE s.id = $1 AND s.finished_at IS NOT NULL AND s.error IS NULL AND p.archived_at IS NULL`, [scanId]);
    if (!cur.rows.length) return { sent: false, why: 'no finished scan' };
    const c = cur.rows[0];
    // Alerts are part of the paid plan, same gate as everything else server-side (owner override
    // included). A lapsed account keeps its rules but stops being mailed.
    if (!store.canPersist(entitlements.applyOverride({ email: c.email, plan: c.plan, plan_status: c.plan_status }))) {
      return { sent: false, why: 'plan' };
    }
    const rules = (await db.query(
      'SELECT id, metric, direction, threshold FROM alerts WHERE project_id = $1', [c.project_id])).rows;
    if (!rules.length) return { sent: false, why: 'no alerts on this project' };

    const hist = (await db.query(
      `SELECT id, started_at, rank_score, answer_score, findings
         FROM scans
        WHERE project_id = $1 AND id <> $2 AND finished_at IS NOT NULL AND error IS NULL
          AND started_at <= $3
        ORDER BY started_at DESC LIMIT 12`, [c.project_id, c.id, c.started_at])).rows;
    if (!hist.length) return { sent: false, why: 'first scan — nothing to compare with' };
    const p = hist[0];
    const earlier = [];
    for (const h of hist.slice(1)) earlier.push(...fixKeys(h.findings));

    const diff = compare(
      { rank: p.rank_score, answer: p.answer_score, findings: p.findings },
      { rank: c.rank_score, answer: c.answer_score, findings: c.findings },
      rules, earlier);
    if (!diff.any) return { sent: false, why: 'nothing moved past a threshold', diff };

    const msg = message({ url: c.url, keyword: c.keyword },
      { rank: c.rank_score, answer: c.answer_score }, { rank: p.rank_score, answer: p.answer_score, at: p.started_at },
      diff, o.origin || process.env.APP_ORIGIN || '');
    const send = o.send || require('./mail.js').sendAlert;
    await send(c.email, msg.subject, msg.text);
    await db.query('UPDATE alerts SET last_fired_at = now() WHERE project_id = $1', [c.project_id]);
    return { sent: true, to: c.email, subject: msg.subject, diff };
  } catch (e) {
    console.error('alerts: evaluate failed for scan', scanId, '-', e && e.message);
    return { sent: false, why: 'error', error: String(e && e.message) };
  }
}

module.exports = { setAlerts, removeAlerts, listAlerts, compare, message, evaluate, fixKeys };
