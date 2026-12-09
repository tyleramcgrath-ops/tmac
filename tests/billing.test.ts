// RankForge is free. The automation gate must never block anyone, whatever
// billing state an older org still carries, and there is no trial to count.

import { describe, expect, it } from 'vitest'
import { isAutomationAllowed, trialDaysRemaining } from '../lib/foundation/billing'

const NOW = Date.parse('2026-07-21T00:00:00.000Z')
const old = (status: 'trialing' | 'active' | 'past_due' | 'canceled') => ({
  status, trialEndsAt: '2020-01-01T00:00:00.000Z', stripeCustomerId: 'c', stripeSubscriptionId: 's', updatedAt: '',
})

describe('isAutomationAllowed', () => {
  it('allows every org, with or without billing, Stripe configured or not', () => {
    expect(isAutomationAllowed(undefined, false, NOW).allowed).toBe(true)
    expect(isAutomationAllowed(undefined, true, NOW).allowed).toBe(true)
    for (const s of ['trialing', 'active', 'past_due', 'canceled'] as const) {
      expect(isAutomationAllowed(old(s), true, NOW)).toEqual({ allowed: true })
    }
  })
})

describe('trialDaysRemaining', () => {
  it('is always null: there is no trial', () => {
    expect(trialDaysRemaining(undefined, NOW)).toBeNull()
    expect(trialDaysRemaining(old('trialing'), NOW)).toBeNull()
  })
})
