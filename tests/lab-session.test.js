import test from 'node:test'
import assert from 'node:assert/strict'

import { createLabSession, reduceLabSession } from '../src/lab-session/lab-session.js'

const exercise = {
  id: 'rate-1',
  files: {
    frontend: { source: 'front', editable: false },
    backend: { source: 'secure backend', editable: true },
  },
  mockDatabase: {
    seed: { attempts: [{ identity: 'u1', failures: 0, lockedUntil: 0 }] },
  },
  simulation: { scenario: { now: 1000 } },
}

test('creates isolated source, build, database, and history state', () => {
  const state = createLabSession(exercise)
  assert.deepEqual(state.sources, { frontend: 'front', backend: 'secure backend' })
  assert.equal(state.activeBuildId, null)
  assert.deepEqual(state.mockDatabase, exercise.mockDatabase.seed)
  assert.deepEqual(state.history, [])
})

test('accepts an insecure compile result as the active build', () => {
  const state = createLabSession(exercise)
  const next = reduceLabSession(state, {
    type: 'COMPILE_RESULT',
    result: { accepted: true, secure: false, buildId: 'build-1' },
  })
  assert.equal(next.activeBuildId, 'build-1')
  assert.equal(next.buildStatus, 'insecure')
})

test('keeps the previous build after rejected syntax', () => {
  const active = {
    ...createLabSession(exercise),
    activeBuildId: 'build-1',
    buildStatus: 'secure',
  }
  const next = reduceLabSession(active, {
    type: 'COMPILE_RESULT',
    result: { accepted: false, errorKind: 'syntax', error: 'bad syntax' },
  })
  assert.equal(next.activeBuildId, 'build-1')
  assert.equal(next.buildStatus, 'secure')
  assert.equal(next.lastCompile.errorKind, 'syntax')
})

test('resets simulation independently from source and resets code independently from database', () => {
  const changed = {
    ...createLabSession(exercise),
    sources: { frontend: 'front', backend: 'changed' },
    mockDatabase: { attempts: [{ identity: 'u1', failures: 3, lockedUntil: 4000 }] },
    history: [{ action: 'LOGIN_FAILURE' }],
  }
  const simulationReset = reduceLabSession(changed, {
    type: 'RESET_SIMULATION',
    exercise,
  })
  assert.equal(simulationReset.sources.backend, 'changed')
  assert.deepEqual(simulationReset.mockDatabase, exercise.mockDatabase.seed)
  assert.deepEqual(simulationReset.history, [])

  const codeReset = reduceLabSession(changed, { type: 'RESET_CODE', exercise })
  assert.equal(codeReset.sources.backend, 'secure backend')
  assert.equal(codeReset.mockDatabase.attempts[0].failures, 3)
})

test('guidance reveal never mutates source and apply needs explicit confirmation', () => {
  const initial = createLabSession(exercise)
  const hinted = reduceLabSession(initial, { type: 'REVEAL_HINT', hintCount: 2 })
  assert.equal(hinted.guidance.revealedHints, 1)
  assert.deepEqual(hinted.sources, initial.sources)

  const requested = reduceLabSession(hinted, { type: 'REQUEST_SOLUTION_APPLY' })
  assert.equal(requested.guidance.applyPending, true)
  assert.deepEqual(requested.sources, initial.sources)

  const applied = reduceLabSession(requested, {
    type: 'CONFIRM_SOLUTION_APPLY',
    exercise: {
      ...exercise,
      officialSolution: { frontend: 'front answer', backend: 'backend answer' },
    },
  })
  assert.equal(applied.sources.backend, 'backend answer')
  assert.equal(applied.sources.frontend, 'front')
  assert.equal(applied.guidance.applyPending, false)
})

test('reset all closes guidance and reset code keeps the revealed learning support', () => {
  const changed = reduceLabSession(createLabSession(exercise), {
    type: 'REVEAL_HINT',
    hintCount: 2,
  })
  const codeReset = reduceLabSession(changed, { type: 'RESET_CODE', exercise })
  assert.equal(codeReset.guidance.revealedHints, 1)
  const allReset = reduceLabSession(changed, { type: 'RESET_ALL', exercise })
  assert.deepEqual(allReset.guidance, {
    revealedHints: 0,
    solutionOpen: false,
    applyPending: false,
  })
})