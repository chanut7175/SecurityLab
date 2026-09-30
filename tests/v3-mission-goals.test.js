import test from 'node:test'
import assert from 'node:assert/strict'
import { curriculumV3 } from '../src/data/curriculum-v3/index.js'

const exercises = curriculumV3.chapters
  .flatMap((chapter) => chapter.concepts)
  .flatMap((concept) => concept.exercises)

test('every policy exercise declares exact accepted and rejected mock requests', () => {
  const policyExercises = exercises.filter(
    (exercise) => exercise.conceptId !== 'rate-limiting',
  )

  assert.equal(policyExercises.length, 120)
  for (const exercise of policyExercises) {
    const rules = exercise.rules.join('\n')
    assert.match(rules, /ต้องยอมรับตัวอย่าง:/, `${exercise.id} has an accepted example`)
    assert.match(rules, /ต้องปฏิเสธตัวอย่าง:/, `${exercise.id} has a rejected example`)
  }
})

test('Input Validation tells a beginner the exact fields and boundaries for each scenario', () => {
  const expectedContracts = new Map([
    ['input-validation-1', [/input\.name/, /input\.age/, /trim\(\).*>= 2/, />= 13/]],
    ['input-validation-2', [/input\.quantity/, /input\.postalCode/, />= 1/, /<= 10/, /\\d\{5\}/]],
    ['input-validation-3', [/input\.subject/, /input\.message/, /trim\(\).*>= 5/, />= 20/, /<= 500/]],
    ['input-validation-4', [/input\.partnerId/, /input\.seatCount/, /partner-a.*partner-b/, />= 1/, /<= 50/]],
    ['input-validation-5', [/input\.command/, /input\.timeoutSeconds/, /status.*health.*version/, />= 1/, /<= 30/]],
  ])

  for (const [exerciseId, expectations] of expectedContracts) {
    const exercise = exercises.find((item) => item.id === exerciseId)
    assert.ok(exercise, `${exerciseId} exists`)
    const contractText = [
      ...exercise.learnerContract.inputs.map((input) => input.path),
      ...exercise.learnerContract.rules,
      ...exercise.learnerContract.normalization,
    ].join('\n')
    for (const expectation of expectations) assert.match(contractText, expectation, exerciseId)
  }
})
