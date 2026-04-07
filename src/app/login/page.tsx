'use client'
import { useSignIn, useSignUp } from '@clerk/nextjs'
import { useState } from 'react'
import Link from 'next/link'
import { Bot, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react'
import dynamic from 'next/dynamic'

const OrbBackground = dynamic(() => import('@/components/OrbBackground'), { ssr: false })

export default function LoginPage() {
  const { signIn, isLoaded: signInLoaded } = useSignIn()
  const { signUp, isLoaded: signUpLoaded } = useSignUp()

  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [code, setCode] = useState('')

  // ── Email/Password Sign In ─────────────────────────────────────────────
  const handleEmailSignIn = async () => {
    if (!signInLoaded || !email || !password) return
    setLoading(true)
    setError('')
    try {
      const result = await signIn.create({ identifier: email, password })
      if (result.status === 'complete') {
        const { setActive } = signIn
        await setActive({ session: result.createdSessionId })
        window.location.href = '/dashboard'
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? 'Sign in failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  // ── Email/Password Sign Up ─────────────────────────────────────────────
  const handleEmailSignUp = async () => {
    if (!signUpLoaded || !email || !password) return
    setLoading(true)
    setError('')
    try {
      await signUp.create({
        emailAddress: email,
        password,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
      })
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
      setVerifying(true)
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? 'Sign up failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── Email Verification ─────────────────────────────────────────────────
  const handleVerify = async () => {
    if (!signUpLoaded || !code) return
    setLoading(true)
    setError('')
    try {
      const result = await signUp.attemptEmailAddressVerification({ code })
      if (result.status === 'complete') {
        await signUp.reload()
        window.location.href = '/dashboard'
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? 'Invalid verification code.')
    } finally {
      setLoading(false)
    }
  }

  // ── OAuth ──────────────────────────────────────────────────────────────
  const handleOAuth = async (provider: 'oauth_google' | 'oauth_github') => {
    if (!signInLoaded) return
    setOauthLoading(provider)
    setError('')
    try {
      await signIn.authenticateWithRedirect({
        strategy: provider,
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/dashboard',
      })
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? 'OAuth failed.')
      setOauthLoading(null)
    }
  }

  const isSignIn = mode === 'signin'

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>

      {/* LEFT — 3D Orb */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <OrbBackground />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
            <div style={{ background: 'var(--accent)', padding: '8px' }}>
              <Bot size={18} color="#000" strokeWidth={2.5} />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>AGENTFORGE</span>
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '1rem', lineHeight: 1.1 }}>
            Your AI agents<br />
            <span style={{ color: 'var(--accent)' }}>await you.</span>
          </h2>
          <p className="mono" style={{ color: 'var(--text2)', fontSize: '0.85rem', maxWidth: '300px', margin: '0 auto', lineHeight: 1.6 }}>
            Sign in to manage your agents, upload documents, and deploy intelligent chatbots.
          </p>
        </div>
      </div>

      {/* RIGHT — Auth Panel */}
      <div style={{
        width: '480px', display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '3rem', borderLeft: '1px solid var(--border)', background: 'var(--surface)',
        position: 'relative', zIndex: 1,
      }}>

        {/* Mode Toggle */}
        <div style={{ display: 'flex', gap: 0, marginBottom: '2rem', border: '1px solid var(--border)' }}>
          {(['signin', 'signup'] as const).map((m) => (
            <button key={m} onClick={() => { setMode(m); setError(''); setVerifying(false) }}
              style={{
                flex: 1, padding: '0.65rem', background: mode === m ? 'var(--accent)' : 'transparent',
                color: mode === m ? '#000' : 'var(--text3)', border: 'none', cursor: 'pointer',
                fontFamily: 'Syne', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06em',
                transition: 'all 0.2s',
              }}>
              {m === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div className="badge badge-green" style={{ marginBottom: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
            Secure login
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            {verifying ? 'Check your email' : isSignIn ? 'Welcome back' : 'Create account'}
          </h1>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.8rem', color: '#ff6666', fontFamily: 'JetBrains Mono, monospace' }}>
            {error}
          </div>
        )}

        {/* Email Verification Step */}
        {verifying ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text2)', lineHeight: 1.6 }}>
              We sent a 6-digit code to <strong style={{ color: 'var(--text)' }}>{email}</strong>. Enter it below to verify your account.
            </p>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>Verification Code</label>
              <input className="input mono" value={code} onChange={e => setCode(e.target.value)}
                placeholder="123456" maxLength={6} style={{ letterSpacing: '0.3em', fontSize: '1.2rem', textAlign: 'center' }}
                onKeyDown={e => e.key === 'Enter' && handleVerify()} />
            </div>
            <button className="btn-accent" onClick={handleVerify} disabled={loading}
              style={{ width: '100%', padding: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              {loading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Verifying...</> : <><span>Verify Email</span><ArrowRight size={16} /></>}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>

            {/* Sign Up — Name fields */}
            {!isSignIn && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>First Name</label>
                  <input className="input" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Ajeet" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>Last Name</label>
                  <input className="input" value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Kumar" />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>Email</label>
              <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" />
            </div>

            {/* Password */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Password</label>
                {isSignIn && (
                  <Link href="/sign-in" style={{ fontSize: '0.75rem', color: 'var(--accent)', textDecoration: 'none' }}>Forgot password?</Link>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <input className="input" type={showPassword ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ paddingRight: '3rem' }}
                  onKeyDown={e => e.key === 'Enter' && (isSignIn ? handleEmailSignIn() : handleEmailSignUp())} />
                <button onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer' }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {!isSignIn && (
                <p className="mono" style={{ fontSize: '0.68rem', color: 'var(--text3)', marginTop: '0.35rem' }}>Min 8 characters</p>
              )}
            </div>

            {/* Submit */}
            <button className="btn-accent" onClick={isSignIn ? handleEmailSignIn : handleEmailSignUp} disabled={loading}
              style={{ width: '100%', padding: '0.875rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
              {loading
                ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> {isSignIn ? 'Signing in...' : 'Creating account...'}</>
                : <><span>{isSignIn ? 'Sign In' : 'Create Account'}</span><ArrowRight size={16} /></>}
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
              <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text3)' }}>or continue with</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            </div>

            {/* OAuth Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button className="btn-ghost" onClick={() => handleOAuth('oauth_google')} disabled={!!oauthLoading}
                style={{ padding: '0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                {oauthLoading === 'oauth_google' ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : (
                  <svg width="14" height="14" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                )} Google
              </button>

              <button className="btn-ghost" onClick={() => handleOAuth('oauth_github')} disabled={!!oauthLoading}
                style={{ padding: '0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                {oauthLoading === 'oauth_github' ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
                )} GitHub
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="mono" style={{ fontSize: '0.7rem', color: 'var(--text3)', marginTop: '2rem', textAlign: 'center', lineHeight: 1.6 }}>
          By continuing you agree to our{' '}
          <a href="#" style={{ color: 'var(--text2)' }}>Terms</a> and{' '}
          <a href="#" style={{ color: 'var(--text2)' }}>Privacy Policy</a>
        </p>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
