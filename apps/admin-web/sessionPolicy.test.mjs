import test from 'node:test'
import assert from 'node:assert/strict'
import { sessionDecision, sameAccess } from './src/sessionPolicy.ts'

test('activity does not defer permission checks', () => {
  assert.equal(sessionDecision(59999, 59999, 0), 'continue')
  assert.equal(sessionDecision(60000, 60000, 0), 'verify')
})

test('permission checks do not extend idle sessions, including sleeping tabs', () => {
  assert.equal(sessionDecision(900000, 0, 899999), 'expire')
  assert.equal(sessionDecision(3600000, 0, 0), 'expire')
})

test('reject account switches and role changes', () => {
  const user = { id: 'a', role: 'Administrator' }
  assert.ok(sameAccess(user, { ...user }))
  assert.ok(!sameAccess(user, { ...user, id: 'b' }))
  assert.ok(!sameAccess(user, { ...user, role: 'Operator' }))
})

test('respects the configured staff timeout', () => {
  assert.equal(sessionDecision(300000, 0, 299999, 300000), 'expire')
  assert.equal(sessionDecision(900000, 0, 899999, 1800000), 'continue')
})
