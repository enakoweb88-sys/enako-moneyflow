import { useStaffSession } from './useStaffSession'
import React, { useCallback, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@/i18n'
import { MockProvider } from '@/mock/MockContext'
import type { CurrentUser } from '@/mock/data'
import { ShellLayout } from '@/components/layout/ShellLayout'
import { signInStaff, staffAuth } from './staff'

const queryClient = new QueryClient()

export const App: React.FC = () => {
  const [staff, setStaff] = useState<CurrentUser | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const login = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      setStaff(await signInStaff(String(form.get('email')).trim(), String(form.get('password'))))
    } catch (reason) {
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
          <form onSubmit={login} className="space-y-5 p-7 sm:p-12">
            <p className="mf-eyebrow">E-NAKO MoneyFlow</p>
            <h1 className="text-4xl font-bold tracking-tight">Staff sign in</h1>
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
            <label className="block text-sm">
              Password
              <input
                className="mt-2 w-full rounded-xl border border-[#dfd4ce] bg-white p-3 outline-[#a9484e]"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {(!staffAuth || error) && (
              <p role="alert" className="text-sm text-red-700">
                {error || 'Staff authentication is not configured.'}
              </p>
            )}
            <button className="mf-primary w-full disabled:opacity-50" disabled={busy || !staffAuth}>
              {busy ? 'Please wait…' : 'Sign in'}
            </button>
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
