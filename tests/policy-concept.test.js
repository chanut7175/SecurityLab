import test from 'node:test'
import assert from 'node:assert/strict'
import { createPolicyConcept } from '../src/data/curriculum-v3/policy-concept.js'
import { validateV3Concept } from '../src/data/curriculum-v3/schema.js'
import { executeLabCompile } from '../src/lab-runtime/lab-runtime-engine.js'

const concept = createPolicyConcept({
  id: 'sample-policy',
  chapterId: 'authentication',
  title: 'Sample Policy',
  functionBase: 'checkSamplePolicy',
  secureExpression: 'input.trusted === true',
  allowInput: { trusted: true },
  denyInput: { trusted: false },
  previewFamily: 'form-database',
  terms: ['Policy'],
  threat: 'Bypass',
  protectedAsset: 'Mock record',
  decision: 'Deny untrusted input',
  boundary: 'Backend',
  contexts: ['Customer', 'Admin', 'Partner', 'Support', 'Developer'],
})

function compile(exercise, source) {
  return executeLabCompile({
    files: { backend: { source } },
    entrypoint: exercise.entrypoints.backend,
    behaviorTests: exercise.behaviorTests,
    securityTests: exercise.securityTests,
  })
}

test('creates a valid five-stage runnable concept from a policy definition', () => {
  assert.deepEqual(validateV3Concept(concept), [])
  assert.equal(concept.exercises.length, 5)
  assert.match(concept.exercises[0].files.backend.source, /WHAT:/)
  assert.equal(compile(concept.exercises[0], concept.exercises[0].files.backend.source).secure, true)
})

test('keeps practice starters runnable but insecure and every solution secure', () => {
  for (const exercise of concept.exercises.slice(1)) {
    const starter = compile(exercise, exercise.files.backend.source)
    assert.equal(starter.accepted, true)
    assert.equal(starter.secure, false)
  }
  for (const exercise of concept.exercises) {
    const solution = compile(exercise, exercise.officialSolution.backend)
    assert.equal(solution.accepted, true)
    assert.equal(solution.behaviorPassed, true)
    assert.equal(solution.secure, true)
  }
})