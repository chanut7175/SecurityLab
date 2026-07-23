import test from 'node:test'
import assert from 'node:assert/strict'

import { sessionSecurityIsland } from '../src/data/islands/session-security.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

const solutionFor = (exercise) => new Function(`${exercise.solution}; return ${exercise.functionName};`)()

test('defines the approved Session, Cookie & CSRF curriculum', () => {
  assert.equal(sessionSecurityIsland.id, 'session-security')
  assert.deepEqual(sessionSecurityIsland.exercises.map((exercise) => exercise.functionName), [
    'createSessionCookie',
    'shouldRotateSession',
    'isSessionActive',
    'validateCsrfRequest',
    'revokeSession',
  ])
  assert.ok(sessionSecurityIsland.theory.sections.some((section) => section.title.includes('CSRF')))
})

test('ships secure Session, Cookie & CSRF solutions', () => {
  const [cookie, rotate, active, csrf, revoke] = sessionSecurityIsland.exercises.map(solutionFor)

  assert.deepEqual(cookie(true), { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' })
  assert.deepEqual(cookie(false), { httpOnly: true, secure: false, sameSite: 'Lax', path: '/' })
  assert.deepEqual(rotate({ event: 'login' }, 'old', 'new'), { rotated: true, sessionId: 'new' })
  assert.deepEqual(rotate({ event: 'page-view' }, 'old', 'new'), { rotated: false, sessionId: 'old' })
  assert.equal(active({ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 4000), true)
  assert.equal(active({ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 5000), false)
  assert.equal(csrf({ method: 'GET', cookieAuthenticated: true }, {}), true)
  assert.equal(csrf({ method: 'POST', cookieAuthenticated: true, headerToken: 'abc' }, { csrfToken: 'abc' }), true)
  assert.equal(csrf({ method: 'POST', cookieAuthenticated: true, headerToken: 'wrong' }, { csrfToken: 'abc' }), false)
  assert.deepEqual(revoke({ sessionId: 's1', user: { id: 'u1' } }), {
    revoked: true,
    sessionId: null,
    user: null,
  })
})

test('keeps every Session mission focused on a beginner Security decision', () => {
  sessionSecurityIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})
