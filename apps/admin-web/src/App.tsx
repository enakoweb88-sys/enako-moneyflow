import { useStaffSession } from './useStaffSession'
import React, { useCallback, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@/i18n'
import { MockProvider } from '@/mock/MockContext'
import type { CurrentUser } from '@/mock/data'
import { ShellLayout } from '@/components/layout/ShellLayout'
import { challenge, type Challenge, staffAuth, staffPath, staffRequest, readStaff } from './staff'

const queryClient = new QueryClient()
const fragment = new URLSearchParams(location.hash.slice(1))
const recovery =
  fragment.get('type') === 'recovery'
    ? {
        access_token: fragment.get('access_token') || '',
        refresh_token: fragment.get('refresh_token') || '',
      }
    : null
if (fragment.has('access_token') || fragment.has('error'))
  history.replaceState(null, '', location.pathname)
const initialMessage = fragment.has('error')
  ? 'This link has expired. Request a new email.'
  : fragment.get('type') === 'signup'
    ? 'Return to the original staff invitation and sign in to finish activation.'
    : ''
fragment.delete('access_token')
fragment.delete('refresh_token')

export const App: React.FC = () => {
  const [staff, setStaff] = useState<CurrentUser | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(initialMessage)
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(
    recovery ? 'reset' : 'login'
  )
  const [name, setName] = useState('')
  const titles = {
    login: 'Staff sign in',
    register: 'Create staff account',
    forgot: 'Forgot password',
    reset: 'Set a new password',
  }
  const field = 'mt-2 w-full rounded-xl border border-[#dfd4ce] bg-white p-3 outline-[#a9484e]'

  const [factor, setFactor] = useState<Challenge | null>(null)
  const [invite, setInvite] = useState(
    () => new URLSearchParams(location.hash.slice(1)).get('invite') || ''
  )
  const login = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      if (!staffAuth) return

      const email = String(form.get('email') || '').trim()
      const password = String(form.get('password') || '')
      if (mode === 'forgot') {
        const result = await staffAuth.resetPasswordForEmail(email, {
          redirectTo: location.origin + '/',
        })
        if (result.error) throw new Error('Unable to request recovery. Try again later.')
        setMode('login')
        setError('If your account exists, check your email for the recovery link.')
        return
      }
      if (mode === 'reset' || mode === 'register') {
        if (password !== form.get('confirm')) throw new Error('The passwords must match.')
        if (mode === 'reset' && recovery) {
          const result = await staffAuth.setSession(recovery)
          if (result.error)
            throw new Error('Invalid or expired recovery link. Request another email.')
          const factors = await staffAuth.mfa.listFactors()
          if (factors.error) throw new Error('Could not check your authenticator.')
          const totp = factors.data.totp[0]
          if (totp) {
            const code = String(form.get('code') || '')
            if (!code) throw new Error('Enter your authenticator code to reset your password.')
            const check = await staffAuth.mfa.challengeAndVerify({ factorId: totp.id, code })
            if (check.error) throw new Error('Invalid authenticator code.')
          }
          const resultUpdate = await staffAuth.updateUser({ password })
          if (resultUpdate.error)
            throw new Error('Password could not be changed. Request a new recovery link.')
          recovery.access_token = ''
          recovery.refresh_token = ''
          await staffAuth.signOut()
          setMode('login')
          setError('Password updated. Sign in with your new password.')
          return
        }
        if (!invite) throw new Error('Open your invitation first.')
        const registered = await staffAuth.signUp({
          email,
          password,
          options: { emailRedirectTo: location.origin + '/' },
        })
        if (registered.error)
          throw new Error('Registration failed. Check your details or try signing in.')
        if (registered.data.session) await staffAuth.signOut({ scope: 'local' })
        setMode('login')
        setError(
          'Check your inbox to confirm your email, then sign in here. If already verified, sign in now.'
        )
        return
      }
      if (!factor) {
        setFactor(
          await challenge(String(form.get('email')).trim(), String(form.get('password')), invite)
        )
        return
      }
      const { error } = await staffAuth.mfa.challengeAndVerify({
        factorId: factor.id,
        code: String(form.get('code')),
      })
      if (error) throw new Error('Verification failed. Check the latest six-digit code.')
      setFactor(null)
      if (invite) {
        await staffRequest(staffPath + '/accept/' + encodeURIComponent(invite), undefined, {
          name: name.trim(),
        })
        history.replaceState(null, '', location.pathname)
        setInvite('')
      }
      setStaff(await readStaff(undefined, false, true))
    } catch (reason) {
      if (!factor && mode !== 'reset') await staffAuth?.signOut({ scope: 'local' })
      setError(reason instanceof Error ? reason.message : 'Unable to sign in.')
    } finally {
      setBusy(false)
    }
  }

  const endSession = useCallback(async (message: string) => {
    setError(message)
    setStaff(null)
    queryClient.clear()
    setBusy(true)
    try {
      await staffRequest(staffPath + '/logout', AbortSignal.timeout(5000), {}).catch(
        () => undefined
      )
      await staffAuth?.signOut({ scope: 'local' })
    } finally {
      setBusy(false)
    }
  }, [])
  useStaffSession(staff, endSession)
  const signOut = () => endSession('')

  if (!staff)
    return (
      <main className="min-h-screen grid place-items-center bg-[#f7f4ef] p-5 text-[#102a43]">
        <div className="mf-panel grid w-full max-w-4xl overflow-hidden md:grid-cols-2">
          <div className="mf-illustration hidden md:block">
            <img
              src="/moneyflow-robot.png"
              alt=""
              className="absolute inset-0 h-full w-full object-contain p-8"
            />
          </div>
          <form key={mode} onSubmit={login} className="space-y-5 p-7 sm:p-12">
            <p className="mf-eyebrow">E-NAKO MoneyFlow</p>
            <h1 className="text-4xl font-bold tracking-tight">{titles[mode]}</h1>

            {factor ? (
              <div className="space-y-4">
                {factor.qr && (
                  <>
                    <p>Scan this QR code with your authenticator app. Keep the code private.</p>
                    <img className="w-48" src={factor.qr} alt="Authenticator enrollment QR code" />
                  </>
                )}
                <label className="block">
                  Authenticator code
                  <input
                    name="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    className="w-full border rounded-xl p-3 tracking-widest"
                  />
                </label>
                <button
                  disabled={busy}
                  type="button"
                  onClick={() => {
                    setFactor(null)
                    void endSession('')
                  }}
                >
                  Back to sign in
                </button>
              </div>
            ) : (
              <>
                {invite && mode !== 'forgot' && (
                  <>
                    <p>Use the email address on your invitation.</p>
                    <label className="block text-sm">
                      Full name
                      <input
                        className={field}
                        name="name"
                        required
                        maxLength={100}
                        pattern=".*\S.*"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                  </>
                )}
                {mode !== 'reset' && (
                  <label className="block text-sm">
                    Work email
                    <input
                      className="mt-2 w-full rounded-xl border border-[#dfd4ce] bg-white p-3 outline-[#a9484e]"
                      name="email"
                      type="email"
                      autoComplete="username"
                      required
                    />
                  </label>
                )}
                {mode !== 'forgot' && (
                  <label className="block text-sm">
                    {mode === 'login' ? 'Password' : 'New password (at least 12 characters)'}
                    <input
                      className="mt-2 w-full rounded-xl border border-[#dfd4ce] bg-white p-3 outline-[#a9484e]"
                      name="password"
                      type="password"
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      minLength={mode === 'login' ? undefined : 12}
                      required
                    />
                  </label>
                )}
                {(mode === 'register' || mode === 'reset') && (
                  <label className="block text-sm">
                    Confirm password
                    <input
                      name="confirm"
                      className={field}
                      type="password"
                      autoComplete="new-password"
                      required
                    />
                  </label>
                )}
                {mode === 'reset' && (
                  <label className="block text-sm">
                    Authenticator code if enrolled
                    <input
                      className={field}
                      name="code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                    />
                  </label>
                )}
              </>
            )}
            {(!staffAuth || error) && (
              <p role="alert" className="text-sm text-red-700">
                {error || 'Staff authentication is not configured.'}
              </p>
            )}
            <button className="mf-primary w-full disabled:opacity-50" disabled={busy || !staffAuth}>
              {busy
                ? 'Please wait…'
                : factor
                  ? 'Verify and continue'
                  : mode === 'forgot'
                    ? 'Email recovery link'
                    : mode === 'register'
                      ? 'Register'
                      : mode === 'reset'
                        ? 'Save password'
                        : 'Sign in'}
            </button>

            {!factor && (
              <div className="flex flex-wrap gap-4 text-sm font-semibold text-[#a9484e]">
                {mode === 'login' ? (
                  <>
                    {invite && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setError('')
                          setMode('register')
                        }}
                      >
                        Create staff account
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setError('')
                        setMode('forgot')
                      }}
                    >
                      Forgot password?
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      if (mode === 'reset') void staffAuth?.signOut({ scope: 'local' })
                      setError('')
                      setMode('login')
                    }}
                  >
                    Back to sign in
                  </button>
                )}
              </div>
            )}
          </form>
        </div>
      </main>
    )

  return (
    <QueryClientProvider client={queryClient}>
      <MockProvider currentUser={staff} signOut={signOut}>
        <BrowserRouter>
          <Routes>
            <Route path="*" element={<ShellLayout />} />
          </Routes>
        </BrowserRouter>
      </MockProvider>
    </QueryClientProvider>
  )
}

export default App
