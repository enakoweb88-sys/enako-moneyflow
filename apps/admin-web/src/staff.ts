import { createClient } from '@supabase/supabase-js'
import { ALL_ROLES, type CurrentUser } from '@/mock/data'

const url = import.meta.env.NEXT_PUBLIC_SUPABASE_URL
const key = import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const base =
  import.meta.env.MODE === 'hosted-admin'
    ? 'http://127.0.0.1:8082'
    : import.meta.env.NEXT_PUBLIC_MONEYFLOW_API_URL?.replace(/\/$/, '')

export const staffAuth =
  url && key && base
    ? createClient(url, key, {
        auth: { persistSession: false, detectSessionInUrl: false, storageKey: 'moneyflow-staff' },
      }).auth
    : null

export async function staffRequest<Result>(path: string, signal?: AbortSignal): Promise<Result> {
  const session = (await staffAuth?.getSession())?.data.session
  if (!session) throw new Error('Sign in with a staff account.')
  const response = await fetch(base + path, {
    signal,
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + session.access_token },
  })
  if (!response.ok) {
    if ([401, 403, 404].includes(response.status)) {
      throw new Error('Staff access denied. Check your account permissions.')
    }
    throw new Error('MoneyFlow API unavailable.')
  }
  return response.json()
}

export async function signInStaff(email: string, password: string): Promise<CurrentUser> {
  if (!staffAuth) throw new Error('Staff authentication is not configured.')
  const { error } = await staffAuth.signInWithPassword({ email, password })
  if (error) throw new Error('Staff sign-in failed. Check your email and password.')
  try {
    return await readStaff()
  } catch (reason) {
    await staffAuth.signOut({ scope: 'local' })
    throw reason
  }
}

export async function readStaff(signal?: AbortSignal): Promise<CurrentUser> {
  const profile = await staffRequest<{
    id: string
    displayName: string
    email: string
    roles: string[]
  }>('/api/v1/me', signal)
  const role = ALL_ROLES.find((name) =>
    profile.roles.includes(name.toUpperCase().replace(/ /g, '_'))
  )
  if (!role) throw new Error('This account has no active staff role.')
  return { id: profile.id, name: profile.displayName, email: profile.email, role }
}
