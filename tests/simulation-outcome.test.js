import test from 'node:test'
import assert from 'node:assert/strict'

import { createSimulationOutcome } from '../src/lab-simulations/simulation-outcome.js'

test('labels an accepted expected request as a successful allowed outcome', () => {
  const outcome = createSimulationOutcome({
    request: { email: 'learner@example.test' },
    expectedAllowed: true,
    actualAllowed: true,
    requirement: 'email ต้องเป็นรูปแบบที่ถูกต้อง',
    securityFindings: [],
    databaseChanges: [],
  })
  assert.deepEqual(outcome, {
    kind: 'allowed-pass',
    passed: true,
    expectedAllowed: true,
    actualAllowed: true,
    request: { email: 'learner@example.test' },
    requirement: 'email ต้องเป็นรูปแบบที่ถูกต้อง',
    securityFindings: [],
    databaseChanges: [],
  })
})

test('distinguishes a prevented attack from both failure directions', () => {
  assert.equal(createSimulationOutcome({ expectedAllowed: false, actualAllowed: false, securityFindings: [] }).kind, 'denied-pass')
  assert.equal(createSimulationOutcome({ expectedAllowed: false, actualAllowed: true, securityFindings: [] }).kind, 'denied-fail')
  assert.equal(createSimulationOutcome({ expectedAllowed: true, actualAllowed: false, securityFindings: [] }).kind, 'allowed-fail')
  assert.equal(createSimulationOutcome({ expectedAllowed: false, actualAllowed: false, securityFindings: [{ id: 'policy' }] }).kind, 'denied-fail')
})
