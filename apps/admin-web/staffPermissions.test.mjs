import assert from 'node:assert/strict'
import test from 'node:test'
import { ALL_ROLES, ROLE_PERMISSIONS } from './src/mock/data.ts'

for (const role of ALL_ROLES) {
  test(role + ' has the expected staff and customer menu access', () => {
    const pages = ROLE_PERMISSIONS[role]
    assert.ok(pages.includes('dashboard'))
    assert.equal(new Set(pages).size, pages.length)
    for (const section of ['settings', 'audit-logs', 'administration']) {
      assert.equal(pages.includes(section), role === 'Administrator')
    }
    assert.equal(pages.includes('customers'), !['Operator', 'Finance Manager'].includes(role))
  })
}
