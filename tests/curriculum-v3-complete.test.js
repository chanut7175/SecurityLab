import test from 'node:test'
import assert from 'node:assert/strict'
import { curriculumV3 } from '../src/data/curriculum-v3/index.js'
import { validateV3Curriculum } from '../src/data/curriculum-v3/schema.js'
import { executeLabCompile } from '../src/lab-runtime/lab-runtime-engine.js'

const concepts = curriculumV3.chapters.flatMap((chapter) => chapter.concepts)
const exercises = concepts.flatMap((concept) => concept.exercises)

function compile(exercise, backend) {
  return executeLabCompile({
    files: { backend: { source: backend } },
    entrypoint: exercise.entrypoints.backend,
    behaviorTests: exercise.behaviorTests,
    securityTests: exercise.securityTests,
  })
}

test('real v3 portfolio contains five complete chapters and 125 valid exercises', () => {
  assert.deepEqual(validateV3Curriculum(curriculumV3), [])
  assert.equal(curriculumV3.chapters.length, 5)
  assert.equal(concepts.length, 25)
  assert.equal(exercises.length, 125)
  for (const chapter of curriculumV3.chapters) {
    assert.equal(chapter.concepts.length, 5)
    assert.equal(chapter.concepts.flatMap((concept) => concept.exercises).length, 25)
  }
})

test('25 worked examples and all 125 official solutions pass', () => {
  let workedExamples = 0
  let secureSolutions = 0
  for (const exercise of exercises) {
    const solution = compile(exercise, exercise.officialSolution.backend)
    assert.equal(solution.accepted, true, `${exercise.id} solution compiles`)
    assert.equal(solution.behaviorPassed, true, `${exercise.id} solution behavior passes`)
    assert.equal(solution.secure, true, `${exercise.id} solution security passes`)
    secureSolutions += 1
    if (exercise.stage === 'worked-example') {
      const starter = compile(exercise, exercise.files.backend.source)
      assert.equal(starter.behaviorPassed, true, `${exercise.id} example behavior passes`)
      assert.equal(starter.secure, true, `${exercise.id} example security passes`)
      workedExamples += 1
    }
  }
  assert.equal(workedExamples, 25)
  assert.equal(secureSolutions, 125)
})

test('100 practice starters compile but fail their intended security policy', () => {
  const practice = exercises.filter((exercise) => exercise.stage !== 'worked-example')
  assert.equal(practice.length, 100)
  for (const exercise of practice) {
    const result = compile(exercise, exercise.files.backend.source)
    assert.equal(result.accepted, true, `${exercise.id} starter compiles`)
    assert.equal(result.secure, false, `${exercise.id} starter remains intentionally insecure`)
  }
})

test('portfolio uses fictional fixtures and bounded safe APIs', () => {
  const forbidden = /\b(?:fetch|XMLHttpRequest|WebSocket|document|window|indexedDB|localStorage|sessionStorage|require\s*\(|process\.)\b/
  for (const exercise of exercises) {
    const serialized = JSON.stringify(exercise.mockDatabase.seed)
    assert.match(serialized, /mock|fictional|example\.test|learner/i, `${exercise.id} uses mock fixtures`)
    assert.doesNotMatch(exercise.files.backend.source, forbidden, `${exercise.id} starter is bounded`)
    assert.doesNotMatch(exercise.officialSolution.backend, forbidden, `${exercise.id} solution is bounded`)
  }
})