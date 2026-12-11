'use client'

import { useActionState } from 'react'
import { signIn, type LoginState } from './actions'

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {})

  return (
    <form action={action} style={{ maxWidth: 440 }}>
      <input type="hidden" name="next" value={next} />

      <label className="field">
        <span>Email</span>
        <input
          className="input"
          type="email"
          name="email"
          autoComplete="username"
          required
          placeholder="marketing@kr-command.demo"
        />
      </label>

      <label className="field">
        <span>Password</span>
        <input
          className="input"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="••••••••••••"
        />
      </label>

      {state.error ? (
        <p className="notice" role="alert" style={{ marginBottom: '1rem' }}>
          {state.error}
        </p>
      ) : null}

      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? 'Checking…' : 'Sign in'} <span aria-hidden>→</span>
      </button>
    </form>
  )
}
