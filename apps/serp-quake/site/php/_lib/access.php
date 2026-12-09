<?php
// Who may see the full seismograph, the same rule as site/lib/access.js:
// SERP Quake is free, so every signed-in account gets the full dashboard.
declare(strict_types=1);

function sq_access(?array $user, ?int $now = null): array {
    if (!$user) return ['level' => 'none', 'full' => false];
    return ['level' => 'member', 'full' => true];
}

function sq_public_user(array $u): array {
    return ['email' => $u['email'], 'since' => gmdate('c', (int)$u['created_at']), ];
}
