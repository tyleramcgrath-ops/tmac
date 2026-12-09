'use strict';

// Who may see the full seismograph. The paywall is OFF unless PAYWALL=on, so
// these pin both modes: the open default, and the trial/Pro gate still working
// when it is switched back on.

const test = require('node:test');
const assert = require('node:assert/strict');
const { access, TRIAL_DAYS } = require('../site/lib/access');

const DAY = 864e5;
const NOW = Date.parse('2026-07-21T00:00:00.000Z');
// An account created long enough ago that its trial has certainly lapsed.
const stale = (plan, status) => ({
  plan: plan || null,
  plan_status: status || null,
  created_at: new Date(NOW - (TRIAL_DAYS + 30) * DAY).toISOString(),
});

test.afterEach(() => { delete process.env.PAYWALL; });

test('by default a signed-in account sees the full seismograph, trial or not', () => {
  delete process.env.PAYWALL;
  const a = access(stale(), NOW);
  assert.equal(a.full, true);
  assert.equal(a.level, 'open');
});

test('by default a cancelled or never-started plan still sees everything', () => {
  delete process.env.PAYWALL;
  for (const u of [stale('pro', 'canceled'), stale('pro', 'none'), stale(null, null)]) {
    assert.equal(access(u, NOW).full, true);
  }
});

test('signing in is still required — an account is not a paywall', () => {
  delete process.env.PAYWALL;
  const a = access(null, NOW);
  assert.equal(a.full, false);
  assert.equal(a.level, 'none');
});

test('only the exact value "on" switches the paywall on', () => {
  for (const v of ['', 'off', 'true', '1', 'ON', 'yes']) {
    process.env.PAYWALL = v;
    assert.equal(access(stale(), NOW).full, true, 'PAYWALL=' + JSON.stringify(v) + ' must not gate');
  }
  process.env.PAYWALL = 'on';
  assert.equal(access(stale(), NOW).full, false);
});

test('with PAYWALL=on the trial/Pro gate works as before', () => {
  process.env.PAYWALL = 'on';
  const fresh = { plan: null, plan_status: null, created_at: new Date(NOW).toISOString() };

  const onTrial = access(fresh, NOW + DAY);
  assert.equal(onTrial.full, true);
  assert.equal(onTrial.level, 'trial');

  const lapsed = access(fresh, NOW + (TRIAL_DAYS + 1) * DAY);
  assert.equal(lapsed.full, false);
  assert.equal(lapsed.level, 'expired');

  assert.equal(access(stale('pro', 'active'), NOW).level, 'pro');
  // Stripe retries a failed card, so past_due keeps working.
  assert.equal(access(stale('pro', 'past_due'), NOW).full, true);
});
