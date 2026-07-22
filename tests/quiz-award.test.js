import test from 'node:test'
import assert from 'node:assert/strict'

import { shouldAwardQuizAnswer } from '../src/quiz.js'

const question = { id: 'quiz-1', correctChoiceId: 'a' }

test('awards only a first correct answer', () => {
  assert.equal(shouldAwardQuizAnswer(question, 'a', new Set()), true)
  assert.equal(shouldAwardQuizAnswer(question, 'a', new Set(['quiz-1'])), false)
  assert.equal(shouldAwardQuizAnswer(question, 'b', new Set()), false)
})
