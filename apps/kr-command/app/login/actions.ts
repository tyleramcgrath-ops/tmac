'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { hashPassword, timingSafeEqual } from '@/lib/crypto'
import { findByEmail } from '@/lib/users'
import { COOKIE, cookieOptions, createSession } from '@/lib/session'

export type LoginState = { error?: string }

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')
  const next = String(formData.get('next') ?? '/console')

  const user = findByEmail(email)

  // Hash even when the account does not exist, against the same cost, so a
  // missing address and a wrong password take the same time to refuse. Without
  // this, response timing alone tells an attacker which addresses are real.
  const salt = user?.salt ?? '00000000000000000000000000000000'
  const attempt = await hashPassword(password, salt)
  const ok = user ? timingSafeEqual(attempt, user.hash) : false

  if (!user || !ok) {
    // One message for both failures: naming which half was wrong would hand
    // back exactly the account-enumeration the constant-time work above avoids.
    return { error: 'That email and password do not match an account.' }
  }

  const token = await createSession(user)
  const jar = await cookies()
  jar.set(COOKIE, token, cookieOptions())

  // Only ever return to a path on this origin. Taking `next` at face value is
  // the open-redirect bug: //evil.example and https://evil.example are both
  // valid values of a parameter an attacker controls.
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/console'
  redirect(safeNext)
}

export async function signOut(): Promise<void> {
  const jar = await cookies()
  jar.delete(COOKIE)
  redirect('/login')
}
