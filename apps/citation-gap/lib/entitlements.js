// Owner override: accounts that always resolve to full access, whatever Stripe says.
//
// What this is for: the operator's own account has to be able to use every paid feature without
// buying a subscription from itself. What it must never become: a way for anyone else's access to
// change. So the rule is narrow on purpose:
//
//   - It matches on the account's email, exactly (case-insensitive, trimmed). No domains, no
//     wildcards: "everyone at gmail.com" is one typo away from giving the product away.
//   - It is applied in memory, on the way out of the database, at the two places a user row is
//     loaded for a permission decision (lib/auth.js sessionUser, lib/schedule.js promoteOne).
//     Nothing is written: plan and plan_status stay a pure cache of Stripe, the webhook stays the
//     only writer, and removing an address here restores Stripe's answer on the very next request.
//   - Every gate in the app (store.canPersist, store.PLAN_LIMITS, tick.enqueue, the front end's
//     canPersist via /api/auth/session) reads plan/plan_status off that loaded row, so overriding
//     the row is the single change that covers all of them. No gate is edited.
//
// To reverse: delete the address from OWNER_EMAILS (and/or unset PLAN_OVERRIDE_EMAILS) and redeploy.
// PLAN_OVERRIDE_EMAILS (comma-separated) adds addresses without a code change.
const OWNER_EMAILS = [
  'tyleramcgrath@gmail.com'
];

const OVERRIDE_PLAN = 'agency';   // the top tier: unlimited projects, every gated feature

function overrideList() {
  const extra = String(process.env.PLAN_OVERRIDE_EMAILS || '')
    .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return new Set(OWNER_EMAILS.map((e) => e.trim().toLowerCase()).concat(extra));
}

function isOverridden(email) {
  if (!email) return false;
  return overrideList().has(String(email).trim().toLowerCase());
}

// Returns a copy, never mutates: the caller's row may be shared, and a copy makes it impossible
// for the override to leak onto another object by reference.
function applyOverride(user) {
  if (!user || !isOverridden(user.email)) return user;
  return Object.assign({}, user, {
    plan: OVERRIDE_PLAN,
    plan_status: 'active',
    plan_override: true
  });
}

module.exports = { applyOverride, isOverridden, OWNER_EMAILS, OVERRIDE_PLAN };
