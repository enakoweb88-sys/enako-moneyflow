import { useEffect } from 'react'
import type { CurrentUser } from '@/mock/data'
import { idleMinutes, readStaff, staffAuth } from './staff'
import { sameAccess, sessionDecision } from './sessionPolicy'

export function useStaffSession(staff: CurrentUser | null, end: (message: string) => void) {
  useEffect(() => {
    if (!staff) return
    let active = true
    let lastActivity = Date.now()
    let lastVerified = lastActivity
    let checking = false
    const controller = new AbortController()
    const close = (message: string) => {
      if (!active) return
      active = false
      end(message)
    }
    const denied = 'Staff access could not be confirmed. Please sign in again.'
    const check = async (activity = false, force = false) => {
      if (!active) return
      const now = Date.now()
      const decision = sessionDecision(now, lastActivity, lastVerified, idleMinutes * 60000)
      if (decision === 'expire') {
        close('Signed out after ' + idleMinutes + ' minutes of inactivity.')
        return
      }
      if (activity) lastActivity = now
      if (checking || (!force && decision !== 'verify')) return
      checking = true
      const timeout = window.setTimeout(() => controller.abort(), 15000)
      try {
        const current = await readStaff(controller.signal, lastActivity > lastVerified)
        if (!sameAccess(staff, current)) close(denied)
        else lastVerified = now
      } catch {
        close(denied)
      } finally {
        window.clearTimeout(timeout)
        checking = false
      }
    }
    const activity = () => void check(true)
    const resume = () => {
      if (!document.hidden) void check(false, true)
    }
    const timer = window.setInterval(() => void check(), 5000)
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart']
    events.forEach((event) => window.addEventListener(event, activity))
    document.addEventListener('visibilitychange', resume)
    const subscription = staffAuth?.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') window.setTimeout(() => close(denied), 0)
    }).data.subscription
    return () => {
      active = false
      controller.abort()
      subscription?.unsubscribe()
      window.clearInterval(timer)
      events.forEach((event) => window.removeEventListener(event, activity))
      document.removeEventListener('visibilitychange', resume)
    }
  }, [staff, end])
}
