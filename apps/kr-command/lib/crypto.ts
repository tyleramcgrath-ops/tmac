// Password hashing and session signing.
//
// Everything here uses Web Crypto, which exists identically in the Node
// runtime and the Edge runtime, so the same code verifies a session in
// middleware and in a server component. No third-party crypto dependency.

const enc = new TextEncoder()

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const pairs = hex.match(/../g) ?? []
  const out = new Uint8Array(pairs.length)
  for (let i = 0; i < pairs.length; i += 1) out[i] = parseInt(pairs[i], 16)
  return out
}

/**
 * Constant-time comparison. A plain `===` on a secret leaks its contents
 * through timing: it returns as soon as two bytes differ, so an attacker can
 * recover a token one byte at a time. This always walks the whole string.
 */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** PBKDF2-SHA256, 210,000 iterations (OWASP's 2023 floor for this algorithm). */
export async function hashPassword(password: string, saltHex: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromHex(saltHex), iterations: 210_000, hash: 'SHA-256' },
    key,
    256,
  )
  return toHex(bits)
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ])
}

function b64url(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function unb64url(s: string): Uint8Array {
  const pad = s.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(pad + '='.repeat((4 - (pad.length % 4)) % 4))
  return Uint8Array.from([...bin].map((c) => c.charCodeAt(0)))
}

/**
 * Sign a payload into a stateless session token: base64url(json).base64url(hmac).
 *
 * Stateless because this runs on serverless functions with no shared memory
 * between invocations, so a server-side session table would need a database.
 * The signature is what makes it safe: the payload is readable by the holder
 * but cannot be edited without the secret, so a user cannot promote their own
 * role by editing the cookie.
 */
export async function signToken(payload: object, secret: string): Promise<string> {
  const body = b64url(enc.encode(JSON.stringify(payload)))
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(body))
  return `${body}.${b64url(new Uint8Array(sig))}`
}

export async function verifyToken<T>(token: string, secret: string): Promise<T | null> {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [body, sig] = parts
  const expected = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(body))
  if (!timingSafeEqual(sig, b64url(new Uint8Array(expected)))) return null
  try {
    return JSON.parse(new TextDecoder().decode(unb64url(body))) as T
  } catch {
    return null
  }
}
