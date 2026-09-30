import test from 'node:test'
import assert from 'node:assert/strict'

import { curriculumV3 } from '../src/data/curriculum-v3/index.js'

const exercises = curriculumV3.chapters
  .flatMap((chapter) => chapter.concepts)
  .flatMap((concept) => concept.exercises)

test('every V3 exercise publishes a complete learner-facing data contract', () => {
  assert.equal(exercises.length, 125)

  for (const exercise of exercises) {
    const contract = exercise.learnerContract
    assert.ok(contract, `${exercise.id}: learnerContract is required`)
    assert.match(contract.functionSignature, /^function \w+\(/, `${exercise.id}: function signature`)
    assert.match(contract.returnShape, /allowed/, `${exercise.id}: return shape`)
    assert.ok(contract.inputs.length > 0, `${exercise.id}: input fields`)
    assert.ok(contract.rules.length > 0, `${exercise.id}: decision rules`)
    assert.ok(contract.acceptedExample, `${exercise.id}: accepted example`)
    assert.ok(contract.rejectedExample, `${exercise.id}: rejected example`)
  }
})

test('Input Validation publishes exact allowlists and Rate Limiting publishes exact boundaries', () => {
  const contracts = new Map(exercises.map((exercise) => [exercise.id, exercise.learnerContract]))

  assert.match(contracts.get('input-validation-4').rules.join('\n'), /partner-a.*partner-b/)
  assert.match(contracts.get('input-validation-5').rules.join('\n'), /status.*health.*version/)
  assert.match(contracts.get('rate-3-otp-check').rules.join('\n'), /4 ครั้ง/)
  assert.match(contracts.get('rate-3-otp-check').rules.join('\n'), /60000/)
})
