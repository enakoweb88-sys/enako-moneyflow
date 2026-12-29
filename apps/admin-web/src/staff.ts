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

export const staffPath = '/api/v1/admin/staff'
export async function staffRequest<Result>(
  path: string,
  signal?: AbortSignal,
  body?: unknown
): Promise<Result> {
  const session = (await staffAuth?.getSession())?.data.session
  if (!session) throw new Error('Sign in with a staff account.')
  const response = await fetch(base + path, {
    signal,
    cache: 'no-store',
    method: body === undefined ? 'GET' : 'POST',
    body: JSON.stringify(body),
    headers: {
      Authorization: 'Bearer ' + session.access_token,
      'Content-Type': 'application/json',
    },
  })
  if (!response.ok) {
    if ([401, 403, 404].includes(response.status))
      throw new Error('Access denied. Check your staff permissions or invitation.')
    if (response.status === 409)
      throw new Error('Invalid or outdated request. Refresh the directory.')
    throw new Error('MoneyFlow API unavailable.')
  }
  const data = await response.text()
  return (data ? JSON.parse(data) : undefined) as Result
}

export type Challenge = { id: string; qr?: string }
export async function challenge(
  email: string,
  password: string,
  invite: string
): Promise<Challenge> {
  if (!staffAuth) throw new Error('Staff authentication is not configured.')
  const { error } = await staffAuth.signInWithPassword({ email, password })
  if (error) throw new Error('Staff sign-in failed. Check your email and password.')
  if (invite) {
    if (!/^[a-f0-9-]{36}$/i.test(invite)) throw new Error('Invalid invitation link.')
    await staffRequest(staffPath + '/eligibility/' + invite)
  } else {
    const profile = await staffRequest<{ roles: string[] }>('/api/v1/me')
    if (!resolveRole(profile.roles)) throw new Error('No active staff role.')
  }
  const factors = await staffAuth.mfa.listFactors()
  if (factors.error) throw new Error('Could not check your authenticator.')
  const factor = factors.data.totp[0]
  if (factor) return { id: factor.id }
  if (factors.data.all.some((f) => f.status === 'verified'))
    throw new Error('Contact your administrator about your existing verification method.')
  for (const f of factors.data.all) {
    if (f.status === 'unverified' && f.friendly_name === 'MoneyFlow staff')
      await staffAuth.mfa.unenroll({ factorId: f.id })
  }
  const enrollment = await staffAuth.mfa.enroll({
    factorType: 'totp',
    friendlyName: 'MoneyFlow staff',
    issuer: 'E-NAKO MoneyFlow',
  })
  if (enrollment.error)
    throw new Error('Authenticator enrollment failed. Contact your administrator.')
  return { id: enrollment.data.id, qr: enrollment.data.totp.qr_code }
}
function resolveRole(roles: string[]) {
  return ALL_ROLES.find((name) => roles.includes(name.toUpperCase().replace(/ /g, '_')))
}
export let idleMinutes = 15
export async function readStaff(
  signal?: AbortSignal,
  activity = false,
  login = false
): Promise<CurrentUser> {
  const { profile, minutes } = await staffRequest<{
    profile: { id: string; displayName: string; email: string; roles: string[] }
    minutes: number
  }>(staffPath + (login ? '/login' : '/check?activity=' + activity), signal, {})
  const role = resolveRole(profile.roles)
  if (!role) throw new Error('No active staff role.')
  idleMinutes = minutes
  return { id: profile.id, name: profile.displayName, email: profile.email, role }
}
