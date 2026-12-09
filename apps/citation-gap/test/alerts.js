// Alerts and the dashboard roll-up, against a real PostgreSQL running the real schema.
//
// What is asserted, because each fails quietly:
//   a first scan never alerts          there is nothing to compare it with
//   thresholds are honoured both ways  a move of 4 under a threshold of 5 is silence
//   findings compare by key            resolved vs reappeared vs brand new are different things
//   a mail outage does not fail a scan evaluate() logs and returns, it never throws
//   ownership                          nobody can set or read alerts on someone else's project
//   the plan gate                      a free account is not mailed; the owner override is
//
// Needs initdb; without it the file says so and exits 0 rather than pretending to pass.
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const { Client } = require('pg');

const ROOT = path.join(__dirname, '..');
process.env.SEARCH_KEY_SECRET = crypto.randomBytes(32).toString('hex');

const tick = require(path.join(ROOT, 'lib', 'tick.js'));
const schedule = require(path.join(ROOT, 'lib', 'schedule.js'));
const keys = require(path.join(ROOT, 'lib', 'keys.js'));
const auth = require(path.join(ROOT, 'lib', 'auth.js'));
const alerts = require(path.join(ROOT, 'lib', 'alerts.js'));
const store = require(path.join(ROOT, 'lib', 'store.js'));
const ent = require(path.join(ROOT, 'lib', 'entitlements.js'));

let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); } };

function binDir() {
  for (const p of ['/usr/lib/postgresql/16/bin', '/usr/lib/postgresql/15/bin', '/usr/local/pgsql/bin'])
    if (fs.existsSync(path.join(p, 'initdb'))) return p;
  try { execFileSync('which', ['initdb'], { stdio: 'ignore' }); return ''; } catch (e) { return null; }
}
const BIN = binDir();
if (BIN === null) { console.log('\nno initdb on this machine — skipping the alert tests'); process.exit(0); }
const bin = (n) => BIN ? path.join(BIN, n) : n;

const AS_POSTGRES = process.getuid && process.getuid() === 0;
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'cg-alerts-'));
const DATA = path.join(DIR, 'data');
const PORT = 61200 + (process.pid % 500);
const sh = (cmd) => execFileSync(AS_POSTGRES ? 'su' : 'sh', AS_POSTGRES ? ['postgres', '-c', cmd] : ['-c', cmd],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const PROSE = '<p>' + 'Fleet telematics prose about GPS tracking and ELD compliance for fleets. '.repeat(30) + '</p>';
const pageImpl = require(path.join(ROOT, 'lib', 'page.impl.js'));
const html = (n) => '<!doctype html><html><head><title>' + n + '</title></head><body><main><h1>' + n
  + '</h1><h2>Why</h2><h3>Pricing</h3>' + PROSE + '</main></body></html>';
const fakeIo = {
  page: async (q) => pageImpl.parse(html(new URL(q.url).hostname), q.url, q.keyword),
  serp: async () => ({ organic: [1,2,3,4].map((i) => ({ position:i, url:'https://c'+i+'.com/p', domain:'c'+i+'.com' })),
                       paa: ['what is telematics'], aiOverview: null, features: [] }),
  render: async () => ({ innerText: 'Fleet telematics', parsed: null, gate: { state: 'ok' } })
};

let started = false, client = null;
(async () => {
  try {
    fs.chmodSync(DIR, 0o777);
    if (AS_POSTGRES) execFileSync('chown', ['-R', 'postgres:postgres', DIR]);
    sh(`${bin('initdb')} -D ${DATA} -A trust -U postgres`);
    sh(`${bin('pg_ctl')} -D ${DATA} -o "-k ${DIR} -p ${PORT} -c listen_addresses='127.0.0.1'" -l ${DIR}/log start`);
    started = true;
    execFileSync('sleep', ['1']);
    sh(`${bin('psql')} -h ${DIR} -p ${PORT} -U postgres -d postgres -c "CREATE DATABASE cg;"`);
    const m = path.join(DIR, 'm.sql');
    fs.copyFileSync(path.join(ROOT, 'db', '001_init.sql'), m); fs.chmodSync(m, 0o644);
    sh(`${bin('psql')} -h ${DIR} -p ${PORT} -U postgres -d cg -v ON_ERROR_STOP=1 -f ${m}`);

    client = new Client({ host: '127.0.0.1', port: PORT, user: 'postgres', database: 'cg' });
    await client.connect();
    const db = {
      query: (t, p) => client.query(t, p),
      tx: async (fn) => { await client.query('BEGIN');
        try { const o = await fn(client); await client.query('COMMIT'); return o; }
        catch (e) { try { await client.query('ROLLBACK'); } catch (e2) {} throw e; } }
    };

    const mk = async (email, plan) => {
      const { user } = await auth.issueLoginToken(db, email);
      if (plan) await client.query(`UPDATE users SET plan=$2, plan_status='active' WHERE id=$1`, [user.id, plan]);
      return (await client.query('SELECT id, email, plan, plan_status FROM users WHERE id=$1', [user.id])).rows[0];
    };
    const project = async (u, name) => (await client.query(
      `INSERT INTO projects (user_id, name, url, keyword) VALUES ($1,$2,$3,'telematics') RETURNING id`,
      [u.id, name, 'https://' + name + '.com/'])).rows[0].id;


    const alice = await mk('alice@example.com', 'practice');
    const mallory = await mk('mallory@example.com', 'practice');
    const free = await mk('free@example.com', null);
    const owner = await mk(ent.OWNER_EMAILS[0], null);   // no subscription at all
    const aliceProject = await project(alice, 'envue');
    const malloryProject = await project(mallory, 'rival');
    const freeProject = await project(free, 'freebie');
    const ownerProject = await project(owner, 'ownersite');
    await keys.storeKey(db, alice.id, 'serpapi', 'serpapi_1234567890abcdefABCD');

    const sent = [];
    const send = async (to, subject, text) => { sent.push({ to, subject, text }); };
    let at = 0;
    // Scans one minute apart, so "previous" is unambiguous.
    const scan = async (pid, rank, answer, findings) => (await client.query(
      `INSERT INTO scans (project_id, trigger, started_at, finished_at, rank_score, answer_score, findings)
       VALUES ($1,'manual', now() - interval '1 day' + ($5 || ' minutes')::interval,
               now() - interval '1 day' + ($5 || ' minutes')::interval, $2, $3, $4) RETURNING id`,
      [pid, rank, answer, findings == null ? null : JSON.stringify(findings), String(++at)])).rows[0].id;
    const F = (fixes, cited) => ({ fixes, aio: cited == null ? undefined : { cited, head: { present: true, cited }, questions: { asked: 0, withAio: 0, cited: 0 } } });

    console.log('\n1. compare() is the whole decision, and it is pure');
    {
      const rules = [{ metric: 'rank', direction: 'moves_by', threshold: 5 }, { metric: 'answer', direction: 'drops_below', threshold: 40 }];
      let d = alerts.compare({ rank: 50, answer: 50 }, { rank: 54, answer: 45 }, rules, []);
      ok(!d.any, 'a move of 4 under a threshold of 5 is silence', JSON.stringify(d.score));
      d = alerts.compare({ rank: 50, answer: 50 }, { rank: 45, answer: 45 }, rules, []);
      ok(d.any && d.score.length === 1 && d.score[0].delta === -5, 'a drop of exactly 5 fires', JSON.stringify(d.score));
      d = alerts.compare({ rank: 50, answer: 41 }, { rank: 50, answer: 39 }, rules, []);
      ok(d.score.length === 1 && /below 40/.test(d.score[0].rule), 'drops_below fires on the crossing');
      d = alerts.compare({ rank: 50, answer: 30 }, { rank: 50, answer: 20 }, rules, []);
      ok(!d.any, 'and not again while it stays below');
      d = alerts.compare({ rank: 1, answer: 1, findings: F(['a', 'b', 'c']) }, { rank: 1, answer: 1, findings: F(['b', 'c', 'd', 'e']) }, [], ['d']);
      ok(JSON.stringify(d.resolved) === '["a"]', 'a key that left is resolved', JSON.stringify(d.resolved));
      ok(JSON.stringify(d.reappeared) === '["d"]', 'a key seen before the last scan is reappeared; a brand-new one is not', JSON.stringify(d.reappeared));
      d = alerts.compare({ rank: 1, answer: 1, findings: null }, { rank: 1, answer: 1, findings: F(['a']) }, [], []);
      ok(!d.any, 'a previous scan with no findings recorded is not read as "everything changed"');
      d = alerts.compare({ rank: 1, answer: 1, findings: F([], false) }, { rank: 1, answer: 1, findings: F([], true) }, [], []);
      ok(d.aio && d.aio.now === true, 'an AI Overview citation flip is reported');
      d = alerts.compare({ rank: 1, answer: 1, findings: { fixes: [{ key: 'x' }] } }, { rank: 1, answer: 1, findings: { fixes: ['y'] } }, [], []);
      ok(JSON.stringify(d.resolved) === '["x"]', 'fix lists compare by key whether they hold strings or objects');
    }

    console.log('\n2. Setting alerts belongs to the project owner, and validates');
    {
      let r = await alerts.setAlerts(db, alice.id, aliceProject, { rankMovesBy: 5, answerMovesBy: 8 });
      ok(r.alerts && r.alerts.rankMovesBy === 5 && r.alerts.answerMovesBy === 8, 'alice sets two rules', JSON.stringify(r));
      r = await alerts.setAlerts(db, mallory.id, aliceProject, { rankMovesBy: 1 });
      ok(r.status === 404, 'mallory cannot set alerts on alice\'s project — and is told it does not exist');
      r = await alerts.setAlerts(db, alice.id, aliceProject, { rankMovesBy: 0 });
      ok(r.status === 400, 'a threshold of 0 is refused');
      r = await alerts.setAlerts(db, alice.id, aliceProject, {});
      ok(r.status === 400, 'so is an empty rule set');
      r = await alerts.setAlerts(db, alice.id, 'not-a-uuid', { rankMovesBy: 3 });
      ok(r.status === 404, 'a malformed id is just "no such project"');
      const mine = await alerts.listAlerts(db, alice.id), theirs = await alerts.listAlerts(db, mallory.id);
      ok(mine.length === 1 && mine[0].rankMovesBy === 5, 'alice lists her rules');
      ok(theirs.length === 0, 'mallory lists none of them');
      const del = await alerts.removeAlerts(db, mallory.id, aliceProject);
      ok(del.deleted === 0 && (await alerts.listAlerts(db, alice.id)).length === 1, 'and cannot delete them either');
    }

    console.log('\n3. evaluate(): only a real change, only for a paid plan, never throwing');
    {
      const s1 = await scan(aliceProject, 50, 50, F(['kwInTitle', 'schema'], false));
      let r = await alerts.evaluate(db, s1, { send });
      ok(!r.sent && /first scan/.test(r.why), 'the first scan of a project does not alert', JSON.stringify(r));

      const s2 = await scan(aliceProject, 53, 52, F(['kwInTitle', 'schema'], false));
      r = await alerts.evaluate(db, s2, { send });
      ok(!r.sent && sent.length === 0, 'small moves under the thresholds stay quiet', JSON.stringify(r.why));

      const s3 = await scan(aliceProject, 60, 52, F(['schema'], true));
      r = await alerts.evaluate(db, s3, { send });
      ok(r.sent && sent.length === 1 && sent[0].to === 'alice@example.com', 'a 7-point rank move emails the account owner', JSON.stringify(r));
      ok(/Rank Score moved by 5\+: 53 → 60/.test(sent[0].text), 'the mail says what moved, from what to what');
      ok(/Resolved since the last scan: kwInTitle/.test(sent[0].text), 'and which findings resolved');
      ok(/now CITED/.test(sent[0].text), 'and that the AI Overview started citing the site');
      const fired = (await client.query('SELECT last_fired_at FROM alerts WHERE project_id=$1', [aliceProject])).rows;
      ok(fired.every((x) => x.last_fired_at), 'last_fired_at is stamped');

      const s4 = await scan(aliceProject, 60, 52, F(['schema', 'kwInTitle'], true));
      r = await alerts.evaluate(db, s4, { send });
      ok(r.sent && /Came back after being resolved: kwInTitle/.test(sent[1].text), 'a finding that comes back is called out as such', JSON.stringify(r.diff));

      const s5 = await scan(aliceProject, 90, 90, F(['schema'], true));
      r = await alerts.evaluate(db, s5, { send: async () => { throw new Error('provider down'); } });
      ok(!r.sent && r.why === 'error', 'a mail outage is reported back, not thrown', JSON.stringify(r));

      await client.query(`INSERT INTO alerts (project_id, metric, direction, threshold) VALUES ($1,'rank','moves_by',1)`, [freeProject]);
      await scan(freeProject, 10, 10, F([]));
      const f2 = await scan(freeProject, 50, 50, F([]));
      r = await alerts.evaluate(db, f2, { send });
      ok(r.sent, 'with the paywall off, as shipped, a free account is mailed like everyone else', JSON.stringify(r));
      // The plan gate still exists; it is just switched off. Prove it still bites
      // when PAYWALL=on, so the wiring is covered either way.
      process.env.PAYWALL = 'on';
      const f3 = await scan(freeProject, 10, 10, F([]));
      r = await alerts.evaluate(db, f3, { send });
      ok(!r.sent && r.why === 'plan', 'and with the paywall on, it is not mailed even with a rule on the books');
      delete process.env.PAYWALL;

      await client.query(`INSERT INTO alerts (project_id, metric, direction, threshold) VALUES ($1,'rank','moves_by',1)`, [ownerProject]);
      await scan(ownerProject, 10, 10, F([]));
      const o2 = await scan(ownerProject, 50, 50, F([]));
      const before = sent.length;
      r = await alerts.evaluate(db, o2, { send });
      ok(r.sent && sent.length === before + 1, 'the override account is mailed with no subscription at all', JSON.stringify(r.why));

      r = await alerts.evaluate(db, crypto.randomUUID(), { send });
      ok(!r.sent, 'an unknown scan id is a quiet no-op');
    }

    console.log('\n4. A scheduled scan finishing through the tick evaluates alerts on the way out');
    {
      await client.query('DELETE FROM scan_jobs');
      const captured = [];
      tick.setAlertOptions({ send: async (to, subject, text) => { captured.push({ to, subject, text }); } });
      // A rule loose enough that any finished scan against the earlier 90/90 reading fires it.
      await alerts.setAlerts(db, alice.id, aliceProject, { rankMovesBy: 1, answerMovesBy: 1 });
      const q = await tick.enqueue(db, alice, { projectId: aliceProject, trigger: 'schedule' });
      ok(q.scan && q.scan.id, 'a scan is queued', JSON.stringify(q));
      let guard = 0, done = null;
      while (guard++ < 60) { const r = await tick.runOnce(db, { io: fakeIo, promote: false, budgetMs: 0 }); if (r.state === 'done') { done = r; break; } if (!r.claimed) break; }
      ok(done && done.scanId === q.scan.id, 'the tick runs it to the end', 'after ' + guard + ' ticks');
      const row = (await client.query('SELECT findings FROM scans WHERE id=$1', [q.scan.id])).rows[0];
      ok(row.findings && row.findings.aio && row.findings.aio.head.present === false,
         'the saved findings carry the AI Overview record (no AIO on this fixture query)', JSON.stringify(row.findings && row.findings.aio));
      ok(captured.length === 1 && captured[0].to === 'alice@example.com', 'and the alert went out from the tick', JSON.stringify(captured.map((c) => c.subject)));
      tick.setAlertOptions({});
    }

    console.log('\n5. The dashboard rolls up every project, and only the caller\'s');
    {
      await client.query(`INSERT INTO schedules (project_id, cadence, day_of_week, hour_utc, enabled, next_run_at)
                          VALUES ($1,'weekly',1,7,true, now() + interval '2 days')`, [aliceProject]);
      // An old scan saved before the citation record existed: must read as unknown, not "not cited".
      await scan(aliceProject, 40, 40, { fixes: ['a'] });
      await client.query(`UPDATE scans SET started_at = now() - interval '30 days' WHERE findings = '{"fixes":["a"]}'::jsonb`);
      const rows = await store.dashboard(db, alice.id);
      const a = rows.find((x) => x.id === aliceProject);
      ok(rows.length === 1 && a, 'alice sees her one project', String(rows.length));
      ok(a.latest && a.previous && a.trend, 'with the latest scan, the one before, and a trend');
      ok(a.history.length <= 12 && a.history.length >= 6, 'history is bounded', String(a.history.length));
      const times = a.history.map((h) => Date.parse(h.at));
      ok(times.every((t, i) => i === 0 || t >= times[i - 1]), 'oldest first, for plotting left to right');
      ok(a.history[0].cited === null, 'a scan from before the citation record is unknown, not "not cited"', JSON.stringify(a.history[0]));
      ok(a.history.some((h) => h.cited === true) && a.history.some((h) => h.cited === false), 'cited and not-cited both come through');
      ok(a.schedule && a.schedule.cadence === 'weekly' && a.schedule.dayOfWeek === 1, 'the schedule rides along');
      ok(typeof a.history[1].tasks === 'number', 'and the task count per scan', JSON.stringify(a.history[1]));
      const m = await store.dashboard(db, mallory.id);
      ok(m.length === 1 && m[0].id === malloryProject && m[0].latest === null, 'mallory sees only her own, scan-less, project');
      process.env.DATABASE_URL = 'postgresql://postgres@127.0.0.1:' + PORT + '/cg';
      const ph = require(path.join(ROOT, 'api', 'projects.js'));
      const { token } = await auth.issueLoginToken(db, 'alice@example.com');
      const sid = (await auth.redeemLoginToken(db, token)).sessionId;
      const r = await new Promise((resolve) => {
        const res = { code: 0, setHeader() { return res; }, status(c) { res.code = c; return res; }, json(b) { resolve({ code: res.code, body: b }); return res; } };
        ph({ method: 'GET', query: { view: 'dashboard' }, headers: { cookie: 'cg_session=' + sid } }, res);
      });
      ok(r.code === 200 && r.body.projects.length === 1 && r.body.canPersist === true, 'GET /api/projects?view=dashboard answers', JSON.stringify(r.body).slice(0, 120));
      ok(r.body.projects[0].alerts && r.body.projects[0].alerts.rankMovesBy === 1, 'with the alert rules folded in');
    }

    console.log('\n6. /api/schedules carries the alert actions');
    {
      process.env.DATABASE_URL = 'postgresql://postgres@127.0.0.1:' + PORT + '/cg';
      const handler = require(path.join(ROOT, 'api', 'schedules.js'));
      const login = async (email) => {
        const { token } = await auth.issueLoginToken(db, email);
        return (await auth.redeemLoginToken(db, token)).sessionId;
      };
      const call = (req) => new Promise((resolve) => {
        const res = { code: 0, setHeader() { return res; }, status(c) { res.code = c; return res; },
                      json(b) { resolve({ code: res.code, body: b }); return res; } };
        Promise.resolve(handler(req, res)).catch((e) => resolve({ code: 599, body: String(e) }));
      });
      const sid = await login('alice@example.com');
      const hdr = { cookie: 'cg_session=' + sid };
      let r = await call({ method: 'PUT', query: { project: aliceProject, action: 'alerts' }, headers: hdr, body: { rankMovesBy: 7 } });
      ok(r.code === 200 && r.body.alerts.rankMovesBy === 7, 'PUT ?action=alerts sets the rules', JSON.stringify(r));
      r = await call({ method: 'GET', query: {}, headers: hdr });
      ok(r.code === 200 && Array.isArray(r.body.alerts) && r.body.alerts[0].rankMovesBy === 7, 'GET returns them beside the schedules');
      const fsid = await login('free@example.com');
      const freeReq = () => ({ method: 'PUT', query: { project: freeProject, action: 'alerts' },
                               headers: { cookie: 'cg_session=' + fsid }, body: { rankMovesBy: 7 } });
      r = await call(freeReq());
      ok(r.code === 200, 'with the paywall off, as shipped, a free account can set alerts', JSON.stringify(r));
      process.env.PAYWALL = 'on';
      r = await call(freeReq());
      ok(r.code === 402, 'and with the paywall on, it is told alerts are a paid feature');
      delete process.env.PAYWALL;
      r = await call({ method: 'DELETE', query: { project: aliceProject, action: 'alerts' }, headers: hdr });
      ok(r.code === 200 && r.body.deleted >= 1, 'DELETE ?action=alerts stops them');
      try { await require(path.join(ROOT, 'lib', 'db.js')).pool().end(); } catch (e) {}
    }
  } finally {
    try { if (client) await client.end(); } catch (e) {}
    try { if (started) sh(`${bin('pg_ctl')} -D ${DATA} -m immediate stop`); } catch (e) {}
    try { fs.rmSync(DIR, { recursive: true, force: true }); } catch (e) {}
  }

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
