import test from 'node:test'
import assert from 'node:assert/strict'

import { executeLabCompile } from '../src/lab-runtime/lab-runtime-engine.js'
import { validateV3Concept } from '../src/data/curriculum-v3/schema.js'
import { rateLimitingConcept } from '../src/data/curriculum-v3/chapters/authentication/rate-limiting.js'

test('defines a valid five-stage Rate Limiting concept', () => {
  assert.deepEqual(validateV3Concept(rateLimitingConcept), [])
  assert.deepEqual(rateLimitingConcept.exercises.map((exercise) => exercise.stage), [
    'worked-example',
    'guided-copy',
    'reduced-guidance',
    'edge-cases',
    'independent-adaptation',
  ])
})

test('keeps the same backend entrypoint shape across all five scenarios', () => {
  for (const exercise of rateLimitingConcept.exercises) {
    assert.equal(exercise.files.frontend.editable, false)
    assert.equal(exercise.files.backend.editable, true)
    assert.match(
      exercise.files.backend.source,
      new RegExp(`function ${exercise.entrypoints.backend}\\(record, request, now, policy\\)`),
    )
    assert.equal(exercise.simulation.adapter, 'rate-limiting')
  }
})

test('worked example passes and includes the three experiment comments', () => {
  const example = rateLimitingConcept.exercises[0]
  const result = executeLabCompile({
    files: example.files,
    entrypoint: example.entrypoints.backend,
    behaviorTests: example.behaviorTests,
    securityTests: example.securityTests,
  })
  assert.equal(result.accepted, true)
  assert.equal(result.secure, true)
  assert.match(example.files.backend.source, /WHAT:/)
  assert.match(example.files.backend.source, /WHY:/)
  assert.match(example.files.backend.source, /TRY:/)
})

test('practice starters compile but fail the intended lock security test', () => {
  for (const exercise of rateLimitingConcept.exercises.slice(1)) {
    const result = executeLabCompile({
      files: exercise.files,
      entrypoint: exercise.entrypoints.backend,
      behaviorTests: exercise.behaviorTests,
      securityTests: exercise.securityTests,
    })
    assert.equal(result.accepted, true, exercise.id)
    assert.equal(result.secure, false, exercise.id)
    assert.ok(result.securityResults.some((item) => !item.passed), exercise.id)
  }
})

test('all five official backend solutions pass behavior and security tests', () => {
  for (const exercise of rateLimitingConcept.exercises) {
    const result = executeLabCompile({
      files: {
        frontend: exercise.files.frontend,
        backend: { ...exercise.files.backend, source: exercise.officialSolution.backend },
      },
      entrypoint: exercise.entrypoints.backend,
      behaviorTests: exercise.behaviorTests,
      securityTests: exercise.securityTests,
    })
    assert.equal(result.accepted, true, exercise.id)
    assert.equal(result.behaviorPassed, true, exercise.id)
    assert.equal(result.secure, true, exercise.id)
  }
})
