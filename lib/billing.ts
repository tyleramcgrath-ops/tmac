// Accounts: a 7-day free trial, then a paid plan through Stripe. The price
// lives in Stripe (STRIPE_PRICE_ID), so it can be set later without code.
// Friends-and-family and limited promo codes are Stripe promotion codes:
// customers type them at checkout, or arrive with ?promo=CODE.
//
// Until Stripe is connected (STRIPE_SECRET_KEY and STRIPE_PRICE_ID), trials
// are shown but never lock anyone out, since there'd be no way to pay.

import type { User } from './store'

export const TRIAL_DAYS = 7
const DAY = 24 * 3600 * 1000

export type BillingStatus = 'trial' | 'active' | 'past_due' | 'canceled' | 'comp'
export type Plan = 'site' | 'store' | 'lawstarter' | 'law' | 'lawpro'
export const PLANS: readonly Plan[] = ['site', 'store', 'lawstarter', 'law', 'lawpro']

// What each plan is called where owners see it.
export const PLAN_NAMES: Record<Plan, string> = { site: 'Site', store: 'Store', lawstarter: 'Law Firm Starter', law: 'Law Firm', lawpro: 'Law Firm, built for you' }
export type Interval = 'month' | 'year'

// The prices, in dollars. Yearly is two months free. Each plan/interval is
// its own Stripe price (env below); only the monthly Site price is required.
// Law firms are the main business: they build their own site (Law Firm
// Starter, or Law Firm with the paid Google and AI lookups), or the SaySites
// team builds it and they approve it (built for you).
export const PRICES: Record<Plan, Record<Interval, number>> = {
  site: { month: 15, year: 150 },
  store: { month: 25, year: 250 },
  lawstarter: { month: 79, year: 790 },
  law: { month: 299, year: 2990 },
  lawpro: { month: 599, year: 5990 },
}

const PRICE_ENV: Record<Plan, Record<Interval, string>> = {
  site: { month: 'STRIPE_PRICE_ID', year: 'STRIPE_PRICE_SITE_YEARLY' },
  store: { month: 'STRIPE_PRICE_STORE', year: 'STRIPE_PRICE_STORE_YEARLY' },
  lawstarter: { month: 'STRIPE_PRICE_LAW_STARTER', year: 'STRIPE_PRICE_LAW_STARTER_YEARLY' },
  law: { month: 'STRIPE_PRICE_LAW', year: 'STRIPE_PRICE_LAW_YEARLY' },
  lawpro: { month: 'STRIPE_PRICE_LAW_BUILT', year: 'STRIPE_PRICE_LAW_BUILT_YEARLY' },
}

export function priceId(plan: Plan, interval: Interval): string | undefined {
  return process.env[PRICE_ENV[plan][interval]] || undefined
}

// The Stripe lookup key for a plan's price, used when its env var isn't set:
// checkout finds (or creates) the price in Stripe by this key, at PRICES.
export const lookupKey = (plan: Plan, interval: Interval) => `saysites_${plan}_${interval}`

// Plans checkout can sell without an env price: the newest, created in
// Stripe on first use.
export const AUTO_PRICED: readonly Plan[] = ['lawstarter']

// Which plan a Stripe price is, from the env above.
export function planForPrice(id: string | null | undefined): { plan: Plan; interval: Interval } | null {
  if (!id) return null
  for (const plan of PLANS) for (const interval of ['month', 'year'] as const) if (priceId(plan, interval) === id) return { plan, interval }
  return null
}

export function cleanPlan(v: unknown): Plan {
  return (PLANS as readonly unknown[]).includes(v) ? (v as Plan) : 'site'
}
export function cleanInterval(v: unknown): Interval {
  return v === 'year' ? 'year' : 'month'
}

export interface Billing {
  status: BillingStatus
  trialEndsAt: string
  customerId?: string
  subscriptionId?: string
  // A promo code the owner arrived with, applied at checkout.
  promo?: string
  currentPeriodEnd?: string
  // The plan they pay for (Site unless they chose Store).
  plan?: Plan
  interval?: Interval
  // When real feedback earned this account its free months (once only).
  feedbackReward?: string
}

export function billingReady(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID)
}

// Editing, publishing and Sofie are free to every signed-in owner. Set
// PAYWALL=on to put the trial-then-plan gate below back in force; with it
// unset or any other value, no account is ever locked out.
//
// This is the same switch, spelled the same way, as RankForge
// (lib/foundation/billing.ts), Citation Gap (lib/store.js) and SERP Quake
// (site/php/_lib/access.php), so one variable name turns the whole suite's
// billing on or off rather than four different ones.
//
// Prices, plans and the pricing pages are untouched: this gates enforcement
// only, so turning it back on restores exactly the behaviour that was here.
// Read per call, not once at module load, so a test can exercise both modes.
export const paywallEnforced = (): boolean => process.env.PAYWALL === 'on'

// Metered lookups (Google positions, AI citations, backlinks) are the one
// thing that spends real money per call on someone else's API. They get their
// own switch so the billing gate and the spending gate can move apart: with
// the paywall off they are open by default, and METERED_LOOKUPS=off closes
// just those without putting the paywall back.
export const meteredLookupsOpen = (): boolean => process.env.METERED_LOOKUPS !== 'off'

export function newBilling(now = Date.now(), promo?: string): Billing {
  return { status: 'trial', trialEndsAt: new Date(now + TRIAL_DAYS * DAY).toISOString(), ...(promo ? { promo } : {}) }
}

// Accounts on the comp list (the owner, testers) never pay.
function comped(email: string): boolean {
  return (process.env.SAYSITES_COMP_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase())
}

export interface Access {
  // May edit, publish and use Sofie.
  ok: boolean
  status: BillingStatus
  trial: boolean
  daysLeft: number
  // True once the trial is over and no plan is active.
  locked: boolean
}

export function accessFor(user: User, b: Billing | null, now = Date.now()): Access {
  const bill = b ?? { status: 'trial' as const, trialEndsAt: new Date(new Date(user.createdAt).getTime() + TRIAL_DAYS * DAY).toISOString() }
  const status: BillingStatus = comped(user.email) ? 'comp' : bill.status
  const left = new Date(bill.trialEndsAt).getTime() - now
  const daysLeft = Math.max(0, Math.ceil(left / DAY))
  // A failed renewal keeps working while Stripe retries the card.
  const paid = status === 'active' || status === 'comp' || status === 'past_due'
  const inTrial = status === 'trial' && left > 0
  const ok = !paywallEnforced() || paid || inTrial || !billingReady()
  return { ok, status, trial: status === 'trial', daysLeft, locked: !ok }
}

// Honest feedback earns three months free: a few real sentences, once per
// account, while still on the free trial. It extends the trial, and Checkout
// carries the date over so Stripe doesn't charge until it ends.
export const FEEDBACK_MIN_CHARS = 150
export const FEEDBACK_FREE_DAYS = 90

export function withFeedbackReward(b: Billing, now = Date.now()): Billing | null {
  if (b.feedbackReward || b.status !== 'trial') return null
  const until = Math.max(Date.parse(b.trialEndsAt), now + FEEDBACK_FREE_DAYS * DAY)
  return { ...b, trialEndsAt: new Date(until).toISOString(), feedbackReward: new Date(now).toISOString() }
}

// Promo codes are letters, digits, dashes and underscores, as Stripe allows.
export function cleanPromo(code: string | null | undefined): string | undefined {
  const c = (code ?? '').trim().toUpperCase()
  return /^[A-Z0-9_-]{2,40}$/.test(c) ? c : undefined
}

// Selling online is the Store plan. Everyone can try it during the trial,
// comped accounts always can, and nobody is blocked before billing is live.
export function canSell(a: Access & { billing: Billing | null }): boolean {
  if (!paywallEnforced()) return true
  return !billingReady() || a.status === 'trial' || a.status === 'comp' || (a.billing?.plan !== undefined && a.billing.plan !== 'site')
}

export async function loadAccess(store: { billing(userId: string): Promise<Billing | null> }, user: User): Promise<Access & { billing: Billing | null }> {
  const billing = await store.billing(user.id)
  return { ...accessFor(user, billing), billing }
}
