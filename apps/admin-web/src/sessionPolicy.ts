export const idleLimit = 15 * 60_000
export const checkInterval = 60_000

export function sessionDecision(
  now: number,
  lastActivity: number,
  lastVerified: number,
  limit = idleLimit
) {
  if (now - lastActivity >= limit) return 'expire'
  if (now - lastVerified >= checkInterval) return 'verify'
  return 'continue'
}

type Identity = { id: string; role: string }

export function sameAccess(original: Identity, reviewed: Identity) {
  return original.id === reviewed.id && original.role === reviewed.role
}
