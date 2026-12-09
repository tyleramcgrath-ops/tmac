<?php
// Who may see the full seismograph — the same rule as site/lib/access.js.
//
// The seismograph is free to every signed-in account. Set the PAYWALL env var
// to 'on' to put the trial-then-Pro gate below back in force; with it unset or
// any other value, a signed-in account always has full access. This mirrors
// site/lib/access.js exactly, and this PHP copy is the one that serves
// tylermcgrath.com/serp-quake/ — the Node copy is not on that path, so the two
// must be changed together or the live site keeps the old rule.
//
// Signing in still applies: an account is not a paywall, and pulse.php stays
// public to anyone.
declare(strict_types=1);

function sq_paywall_enforced(): bool {
    return getenv('PAYWALL') === 'on';
}

function sq_access(?array $user, ?int $now = null): array {
    $now = $now ?? sq_now();
    if (!$user) return ['level' => 'none', 'full' => false];
    if (!sq_paywall_enforced()) return ['level' => 'open', 'full' => true];
    $paid = $user['plan'] === 'pro' && in_array($user['plan_status'], ['active', 'past_due'], true);
    if ($paid) return ['level' => 'pro', 'full' => true, 'status' => $user['plan_status'], 'renewsAt' => $user['plan_renews_at'] ? gmdate('c', (int)$user['plan_renews_at']) : null];
    $ends = (int)$user['created_at'] + (int)sq_config()['trial_days'] * 86400;
    if ($ends > $now) return ['level' => 'trial', 'full' => true, 'trialEnds' => gmdate('c', $ends), 'daysLeft' => (int)ceil(($ends - $now) / 86400)];
    return ['level' => 'expired', 'full' => false, 'trialEnds' => gmdate('c', $ends)];
}

function sq_public_user(array $u): array {
    return ['email' => $u['email'], 'plan' => $u['plan'], 'planStatus' => $u['plan_status'], 'since' => gmdate('c', (int)$u['created_at']), 'hasBilling' => !empty($u['stripe_customer_id'])];
}
