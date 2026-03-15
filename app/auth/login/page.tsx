'use client'
// app/auth/login/page.tsx
// Login screen — allows BAC students to sign in with email magic link

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [sent, setSent]         = useState(false)
  const [error, setError]       = useState('')

  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    // Allow BAC student emails (@thuto.bac.ac.bw) or admin gmail for testing
    const isBAC   = email.endsWith('@thuto.bac.ac.bw')
    const isAdmin = email === 'haroldspawacs@gmail.com'

    if (!isBAC && !isAdmin) {
      setError('Only @thuto.bac.ac.bw student emails are allowed.')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-6">
      <div className="w-full max-w-sm animate-fade-up">

        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="font-syne font-extrabold text-4xl tracking-tight mb-2">
            Find<span className="text-blue-light">It</span>
            <span className="text-blue-light">@</span>
            <span className="text-white">BAC</span>
          </h1>
          <p className="text-sm text-muted">Sign in with your BAC student email</p>
        </div>

        {sent ? (
          /* ── Success state ── */
          <div className="bg-card border border-green rounded-xl p-6 text-center">
            <p className="text-3xl mb-3"><img width="20" height="20" src="https://img.icons8.com/ios-glyphs/30/FFFFFF/new-post.png" alt="new-post"/></p>
            <p className="font-syne font-bold text-white mb-1">Check your email</p>
            <p className="text-sm text-muted leading-relaxed">
              We sent a magic link to <span className="text-blue-light">{email}</span>.
              Click it to sign in — no password needed.
            </p>
          </div>
        ) : (
          /* ── Login form ── */
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-syne font-bold uppercase tracking-widest text-muted mb-2">
                Student Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="course00-000@thuto.bac.ac.bw"
                required
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text-main text-sm outline-none focus:border-blue transition-colors placeholder:text-muted"
              />
              <p className="text-xs text-muted mt-1.5">
                Only @thuto.bac.ac.bw student emails are accepted.
              </p>
            </div>

            {error && (
              <div className="bg-red/10 border border-red/30 rounded-xl px-4 py-3 text-xs text-red">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue hover:bg-blue-light text-white font-syne font-bold rounded-xl py-3.5 text-sm tracking-wide transition-all hover:shadow-[0_4px_20px_#2563ff30] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Send Magic Link →'}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-muted mt-6">
          By signing in you agree to use this platform responsibly.
          False claims are a violation of BAC conduct policy.
        </p>
      </div>
    </div>
  )
}