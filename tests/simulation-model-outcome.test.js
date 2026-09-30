import test from 'node:test'
import assert from 'node:assert/strict'

import { applySimulationOutput } from '../src/lab-simulations/simulation-model.js'

const exercise = {
  simulation: {
    adapter: 'declarative',
    scenario: { now: 1000 },
    supportedActions: ['DENY'],
    actions: [{
      id: 'DENY',
      label: 'โจมตีที่ต้องถูกปฏิเสธ',
      request: { payload: 'attack' },
      args: [],
      assertions: [{
        id: 'deny-attack',
        path: 'allowed',
        operator: 'equals',
        expected: false,
        message: 'ต้องปฏิเสธคำขอโจมตี',
      }],
    }],
  },
}

test('returns a learner-facing outcome with the expected decision', () => {
  const result = applySimulationOutput({
    exercise,
    state: { now: 1000, mockDatabase: {} },
    action: { type: 'DENY' },
    output: { allowed: true, status: 200 },
  })

  assert.equal(result.outcome.kind, 'denied-fail')
  assert.equal(result.outcome.passed, false)
  assert.equal(result.outcome.expectedAllowed, false)
  assert.equal(result.outcome.actualAllowed, true)
  assert.equal(result.outcome.requirement, 'ต้องปฏิเสธคำขอโจมตี')
})
