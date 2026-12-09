// Billing decisions. RankForge is free: every signed-in user gets every
// feature, including automatic WordPress deploys. Nothing here blocks anyone.

import type { Organization } from './types'

export const TRIAL_DAYS = 14

export type OrgBilling = NonNullable<Organization['billing']>

// New org at signup: a real 14-day trial, not a Stripe-side trial — Stripe
// checkout only happens if/when the org actually decides to pay, at which
// point the subscription starts billing immediately (no double trial).
export function newTrialBilling(nowIso: string): OrgBilling {
  return {
    status: 'trialing',
    trialEndsAt: new Date(Date.parse(nowIso) + TRIAL_DAYS * 24 * 60 * 60 * 1000).toISOString(),
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    updatedAt: nowIso,
  }
}

export interface AutomationGate {
  allowed: boolean
  reason?: string
}

// Whether this org may auto-deploy a fix right now. RankForge is free for
// every signed-in user: no trial clock, no subscription, nothing to buy. The
// signature stays so callers don't change; billing state is ignored.
export function isAutomationAllowed(_billing?: OrgBilling, _stripeConfigured?: boolean, _nowMs?: number): AutomationGate {
  return { allowed: true }
}

// No trial to count down any more.
export function trialDaysRemaining(_billing?: OrgBilling, _nowMs?: number): number | null {
  return null
}
