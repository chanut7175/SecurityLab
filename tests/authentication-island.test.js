import test from 'node:test'
import assert from 'node:assert/strict'

import { authenticationIsland } from '../src/data/islands/authentication.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

function solutionFor(exercise) {
  return new Function(`${exercise.solution}; return ${exercise.functionName};`)()
}

test('defines the approved Authentication curriculum', () => {
  assert.equal(authenticationIsland.id, 'authentication')
  assert.deepEqual(authenticationIsland.exercises.map((exercise) => exercise.functionName), [
    'verifyLoginPassword',
    'loginResponse',
    'checkLoginLimit',
    'completeMfaLogin',
    'consumeResetToken',
  ])
  assert.ok(authenticationIsland.commonMistakes.some((mistake) => mistake.title.includes('Plaintext')))
  assert.ok(authenticationIsland.commonMistakes.some((mistake) => mistake.title.includes('MD5')))
})

test('ships secure official solutions for Authentication Labs', () => {
  const [verify, response, limit, mfa, reset] = authenticationIsland.exercises.map(solutionFor)
  assert.equal(verify({ algorithm: 'scrypt', digest: 'abc123' }, 'wrong'), false)

  assert.equal(verify({ algorithm: 'scrypt', digest: 'abc123' }, 'abc123'), true)
  assert.equal(verify({ algorithm: 'md5', digest: 'abc123' }, 'abc123'), false)
  assert.deepEqual(response({ status: 'user-not-found' }), {
    ok: false,
    status: 401,
    message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  })
  assert.deepEqual(response({ status: 'password-wrong' }), response({ status: 'user-not-found' }))
  assert.deepEqual(limit({ failedAttempts: 5, maxAttempts: 5, windowStartedAt: 1000, windowMs: 300000 }, 2000), {
    allowed: false,
    retryAfterMs: 299000,
  })
  assert.deepEqual(limit({ failedAttempts: 5, maxAttempts: 5, windowStartedAt: 1000, windowMs: 300000 }, 301000), {
    allowed: true,
    retryAfterMs: 0,
  })
  assert.deepEqual(mfa({ passwordVerified: true, mfaRequired: true, mfaVerified: false }), {
    authenticated: false,
    sessionState: 'pending_mfa',
  })
  assert.deepEqual(mfa({ passwordVerified: true, mfaRequired: true, mfaVerified: true }), {
    authenticated: true,
    sessionState: 'active',
  })
  assert.deepEqual(reset({ purpose: 'password-reset', used: false, expiresAt: 5000 }, 4000), {
    ok: true,
    token: { purpose: 'password-reset', used: true, expiresAt: 5000 },
  })
  assert.deepEqual(reset({ purpose: 'password-reset', used: false, expiresAt: 5000 }, 5000), {
    ok: false,
    token: { purpose: 'password-reset', used: false, expiresAt: 5000 },
  })
})

test('keeps every Authentication mission focused on a beginner Security decision', () => {
  authenticationIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})
