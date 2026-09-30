import test from 'node:test'
import assert from 'node:assert/strict'

import {
  applySimulationOutput,
  createSimulationArgs,
} from '../src/lab-simulations/simulation-model.js'
import { getSimulationAdapter } from '../src/lab-simulations/simulation-registry.js'

const exercise = {
  simulation: {
    adapter: 'declarative',
    scenario: { recordId: 'record-1', now: 1000 },
    supportedActions: ['SUBMIT'],
    redact: ['password'],
    actions: [{
      id: 'SUBMIT',
      label: 'Submit',
      request: { recordId: 'record-1', password: 'fictional-secret', amount: 1 },
      args: [
        {
          source: 'mockRecord',
          collection: 'records',
          matchField: 'id',
          matchSource: { source: 'scenario', path: 'recordId' },
        },
        { source: 'request' },
        { source: 'now' },
      ],
      effects: [{
        collection: 'records',
        matchField: 'id',
        matchSource: { source: 'scenario', path: 'recordId' },
        fields: { count: 'count' },
      }],
      assertions: [{
        path: 'secure',
        operator: 'equals',
        expected: true,
        id: 'secure-decision',
        message: 'Backend did not enforce the policy.',
      }],
    }],
  },
}

const state = {
  now: 1000,
  mockDatabase: { records: [{ id: 'record-1', count: 0 }] },
}

test('builds runtime arguments from declarative trusted sources', () => {
  const args = createSimulationArgs({ exercise, state, action: { type: 'SUBMIT' } })
  assert.deepEqual(args, [
    { id: 'record-1', count: 0 },
    { recordId: 'record-1', password: 'fictional-secret', amount: 1 },
    1000,
  ])
})

test('applies declared output effects and reports interactive findings', () => {
  const result = applySimulationOutput({
    exercise,
    state,
    action: { type: 'SUBMIT' },
    output: { count: 1, secure: false, status: 200 },
  })

  assert.equal(result.mockDatabase.records[0].count, 1)
  assert.equal(result.trace.request.password, '[REDACTED]')
  assert.equal(result.trace.securityFindings[0].id, 'secure-decision')
  assert.equal(result.trace.response.status, 200)
})

test('keeps the source state isolated and rejects unknown actions', () => {
  const before = structuredClone(state)
  applySimulationOutput({
    exercise,
    state,
    action: { type: 'SUBMIT' },
    output: { count: 2, secure: true },
  })
  assert.deepEqual(state, before)
  assert.throws(
    () => createSimulationArgs({ exercise, state, action: { type: 'UNKNOWN' } }),
    /Unsupported simulation action/,
  )
})

test('registry fails closed for unknown adapters', () => {
  assert.equal(getSimulationAdapter('declarative').createArgs, createSimulationArgs)
  assert.throws(() => getSimulationAdapter('unknown-adapter'), /Unknown simulation adapter/)
})
