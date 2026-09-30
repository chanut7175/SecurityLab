import test from 'node:test'
import assert from 'node:assert/strict'

import {
  createLabSession,
  isSecureCompletion,
  reduceLabSession,
} from '../src/lab-session/lab-session.js'

const exercise = {
  id: 'policy-1',
  files: {
    frontend: { source: 'front', editable: false },
    backend: { source: 'backend', editable: true },
  },
  mockDatabase: { seed: { records: [] } },
  simulation: { scenario: { now: 1000 } },
}

test('marks edited source dirty and keeps simulator stale until a successful recompile', () => {
  const compiled = reduceLabSession(createLabSession(exercise), {
    type: 'COMPILE_RESULT',
    result: {
      accepted: true,
      behaviorPassed: true,
      secure: true,
      buildId: 'build-1',
    },
  })
  assert.equal(compiled.sourceDirty, false)

  const edited = reduceLabSession(compiled, {
    type: 'EDIT_FILE',
    layer: 'backend',
    source: 'changed backend',
  })
  assert.equal(edited.sourceDirty, true)
  assert.equal(edited.lastCompile, null)
  assert.equal(edited.lastTrace, null)

  const rejected = reduceLabSession(
    reduceLabSession(edited, { type: 'COMPILE_START' }),
    {
      type: 'COMPILE_RESULT',
      result: { accepted: false, errorKind: 'syntax', error: 'bad syntax' },
    },
  )
  assert.equal(rejected.sourceDirty, true)

  const recompiled = reduceLabSession(rejected, {
    type: 'COMPILE_RESULT',
    result: {
      accepted: true,
      behaviorPassed: false,
      secure: true,
      buildId: 'build-2',
    },
  })
  assert.equal(recompiled.sourceDirty, false)
  assert.equal(recompiled.buildStatus, 'insecure')
})

test('requires compile acceptance, correct behavior, and security before completion', () => {
  assert.equal(isSecureCompletion({
    accepted: true,
    behaviorPassed: true,
    secure: true,
  }), true)
  assert.equal(isSecureCompletion({
    accepted: true,
    behaviorPassed: false,
    secure: true,
  }), false)
  assert.equal(isSecureCompletion({
    accepted: true,
    behaviorPassed: true,
    secure: false,
  }), false)
  assert.equal(isSecureCompletion({
    accepted: false,
    behaviorPassed: true,
    secure: true,
  }), false)
})

test('resetting code invalidates the compiled simulator and old outcome', () => {
  const changed = {
    ...createLabSession(exercise),
    activeBuildId: 'build-1',
    sourceDirty: false,
    lastCompile: { accepted: true },
    lastTrace: { ui: { state: 'success' } },
    lastOutcome: { passed: true },
  }
  const reset = reduceLabSession(changed, { type: 'RESET_CODE', exercise })
  assert.equal(reset.sourceDirty, true)
  assert.equal(reset.lastCompile, null)
  assert.equal(reset.lastTrace, null)
  assert.equal(reset.lastOutcome, null)
})
