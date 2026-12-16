import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { signToken, verifyToken } from './crypto'
import { findByEmail, type User } from './users'
import { can, type Capability, type Department } from './rbac'

export const COOKIE = 'krc_session'
const MAX_AGE_SECONDS = 60 * 60 * 8 // one working day

export type Session = {
  sub: string
  email: string
  name: string
  department: Department
  exp: number
}

/**
 * The signing secret.
 *
 * There is deliberately no development fallback. A hard-coded default secret
 * is the single most common way an app like this ends up forgeable in
 * production: anyone who has read the source can mint a cookie claiming any
 * department. Refusing to start without the variable turns a silent
 * vulnerability into a loud misconfiguration.
 */
function secret(): string {
  const s = process.env.SESSION_SECRET
  if (!s || s.length < 32) {
    throw new Error('SESSION_SECRET is missing or shorter than 32 characters; refusing to sign sessions.')
  }
  return s
}

export async function createSession(user: User): Promise<string> {
  const payload: Session = {
    sub: user.id,
    email: user.email,
    name: user.name,
    department: user.department,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS,
  }
  return signToken(payload, secret())
}

export function cookieOptions() {
  return {
    httpOnly: true, // not readable by document.cookie, so an injected script cannot steal it
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const, // blocks the cookie on cross-site POSTs, which is the CSRF vector
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  }
}

/** Reads and verifies the session. Returns null rather than throwing. */
export async function getSession(): Promise<Session | null> {
  const jar = await cookies()
  const raw = jar.get(COOKIE)?.value
  if (!raw) return null
  let session: Session | null = null
  try {
    session = await verifyToken<Session>(raw, secret())
  } catch {
    return null
  }
  if (!session) return null
  if (typeof session.exp !== 'number' || session.exp * 1000 < Date.now()) return null
  // The cookie carries the department, but the account is re-read on every
  // request: if an administrator moves somebody between departments, the
  // change takes effect immediately rather than when their cookie expires.
  const live = findByEmail(session.email)
  if (!live) return null
  return { ...session, department: live.department, name: live.name }
}

/** Gate for a protected page. Redirects rather than rendering anything. */
export async function requireSession(returnTo = '/console'): Promise<Session> {
  const session = await getSession()
  if (!session) redirect(`/login?next=${encodeURIComponent(returnTo)}`)
  return session
}

/**
 * Gate for a page that needs a specific capability.
 *
 * This is enforced on the server, inside the page, before anything renders.
 * Hiding a link in the sidebar is presentation; this is the control. Guessing
 * the URL of a page your department does not hold gets you the refusal page,
 * not the content.
 */
export async function requireCapability(
  capability: Capability,
  returnTo = '/console',
): Promise<Session> {
  const session = await requireSession(returnTo)
  if (!can(session.department, capability)) redirect(`/console/denied?need=${capability}`)
  return session
}
