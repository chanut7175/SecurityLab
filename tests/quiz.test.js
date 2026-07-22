import test from 'node:test'
import assert from 'node:assert/strict'

import { labs } from '../src/data/course.js'
import { createQuizModel } from '../src/quiz.js'

test('marks four correct answers as passed without locking Labs', () => {
  const correct = new Set(labs[0].quiz.slice(0, 4).map((question) => question.id))
  assert.deepEqual(createQuizModel(labs[0], correct), {
    bestScore: 4,
    passed: true,
    labLocked: false,
  })
})

test('counts only question IDs that belong to the selected island', () => {
  const correct = new Set([
    labs[0].quiz[0].id,
    labs[1].quiz[0].id,
    'unknown-question',
  ])
  assert.deepEqual(createQuizModel(labs[0], correct), {
    bestScore: 1,
    passed: false,
    labLocked: false,
  })
})
