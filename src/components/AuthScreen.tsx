
import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../supabaseClient'

export function AuthScreen() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    if (isSignUp) {
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: window.location.origin,
        },
      })

      if (signUpError) {
        setError(signUpError.message)
      } else {
        setMessage(
          'Account created! Check your inbox if email confirmation is enabled, or sign in now.'
        )
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (signInError) {
        setError(signInError.message)
      }
    }

    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', padding: '16px' }}>
      <div style={{ width: '100%', maxWidth: '420px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '16px', padding: '24px' }}>
        <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#15803d', margin: 0 }}>
          SYF Finance
        </p>

        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '6px 0 4px' }}>
          {isSignUp ? 'Create your account' : 'Welcome back'}
        </h1>

        <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 20px' }}>
          {isSignUp
            ? 'Sign up to track your personal salary, expenses, and savings.'
            : 'Sign in to open your personal financial dashboard.'}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
            Email
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{ border: '1px solid #d1d5db', borderRadius: '8px', padding: '10px 12px', fontSize: '14px' }}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
            Password
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              style={{ border: '1px solid #d1d5db', borderRadius: '8px', padding: '10px 12px', fontSize: '14px' }}
            />
          </label>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', padding: '10px 12px', fontSize: '13px' }}>
              {error}
            </div>
          )}

          {message && (
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', borderRadius: '8px', padding: '10px 12px', fontSize: '13px' }}>
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ background: '#15803d', color: '#fff', border: 'none', borderRadius: '8px', padding: '11px 14px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', marginTop: '4px' }}
          >
            {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid #f3f4f6', textAlign: 'center', fontSize: '14px', color: '#4b5563' }}>
          {isSignUp ? 'Already have an account?' : "Don't have an account yet?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(prev => !prev)
              setError(null)
              setMessage(null)
            }}
            style={{ background: 'none', border: 'none', color: '#15803d', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  )
}
