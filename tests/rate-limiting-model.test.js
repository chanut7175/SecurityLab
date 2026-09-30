import test from 'node:test'
import assert from 'node:assert/strict'

import {
  applyRateLimitOutput,
  createRateLimitArgs,
} from '../src/lab-simulations/rate-limiting-model.js'

const exercise = {
  simulation: {
    scenario: {
      identity: 'u1',
      identityLabel: 'email',
      now: 1000,
      policy: { maxFailures: 3, lockMs: 30000 },
    },
  },
}
const state = {
  now: 1000,
  mockDatabase: {
    attempts: [{ identity: 'u1', failures: 2, lockedUntil: 0 }],
  },
}

test('builds runtime args from trusted scenario policy and current mock record', () => {
  assert.deepEqual(createRateLimitArgs({
    exercise,
    state,
    action: { type: 'LOGIN_FAILURE' },
  }), [
    { identity: 'u1', failures: 2, lockedUntil: 0 },
    { credentialsValid: false },
    1000,
    { maxFailures: 3, lockMs: 30000 },
  ])
})

test('applies learner output to Mock DB and creates the full system trace', () => {
  const next = applyRateLimitOutput({
    exercise,
    state,
    action: { type: 'LOGIN_FAILURE' },
    output: {
      allowed: false,
      status: 429,
      reason: 'LIMIT_REACHED',
      failures: 3,
      lockedUntil: 31000,
    },
  })
  assert.equal(next.mockDatabase.attempts[0].failures, 3)
  assert.equal(next.trace.browser.action, 'LOGIN_FAILURE')
  assert.equal(next.trace.request.identity, 'u1')
  assert.equal(next.trace.backendDecision.reason, 'LIMIT_REACHED')
  assert.equal(next.trace.databaseChanges.after.lockedUntil, 31000)
  assert.equal(next.trace.response.status, 429)
  assert.equal(next.trace.ui.state, 'locked')
  assert.deepEqual(next.trace.securityFindings, [])
})

test('labels an insecure threshold response without blocking interaction', () => {
  const next = applyRateLimitOutput({
    exercise,
    state,
    action: { type: 'LOGIN_FAILURE' },
    output: {
      allowed: false,
      status: 401,
      reason: 'INVALID_CREDENTIALS',
      failures: 3,
      lockedUntil: 0,
    },
  })
  assert.equal(next.trace.ui.state, 'ready')
  assert.ok(
    next.trace.securityFindings.some(
      (finding) => finding.id === 'threshold-not-locked',
    ),
  )
})
