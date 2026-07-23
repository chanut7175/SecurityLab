import test from 'node:test'
import assert from 'node:assert/strict'

import { untrustedInputIsland } from '../src/data/islands/untrusted-input.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

function solutionFor(exercise) {
  return new Function(`${exercise.solution}; return ${exercise.functionName};`)()
}

test('defines the approved Untrusted Input curriculum', () => {
  assert.equal(untrustedInputIsland.id, 'untrusted-input')
  assert.deepEqual(untrustedInputIsland.exercises.map((exercise) => exercise.functionName), [
    'validateProfileRequest',
    'allowlistedSort',
    'renderCommentText',
    'buildUserLookup',
    'resolveDownloadPath',
  ])
  assert.deepEqual(untrustedInputIsland.exercises.map((exercise) => exercise.layer), [
    'server', 'server', 'browser', 'server', 'server',
  ])
  assert.ok(untrustedInputIsland.theory.sections.some(
    (section) => section.title === 'Validation vs Sanitization vs Encoding',
  ))
})

test('ships secure official solutions for all five Untrusted Input Labs', () => {
  const [validate, sort, render, query, path] = untrustedInputIsland.exercises.map(solutionFor)

  assert.deepEqual(validate({ name: '  Nut  ', age: '18' }), {
    ok: true,
    value: { name: 'Nut', age: 18 },
  })
  assert.deepEqual(validate({ name: ' A ', age: 12 }), {
    ok: false,
    value: { name: 'A', age: 12 },
  })
  assert.deepEqual(sort({ query: { sort: 'popular' } }), { ok: true, sort: 'popular' })
  assert.deepEqual(sort({ query: { sort: 'name; DROP TABLE users' } }), { ok: false, sort: 'newest' })
  assert.deepEqual(render({ comment: '<script>alert(1)</script>' }), {
    sink: 'textContent',
    text: '<script>alert(1)</script>',
  })
  assert.deepEqual(query({ body: { email: ' NUT@EXAMPLE.COM ' } }), {
    text: 'SELECT id, email FROM users WHERE email = ?',
    values: ['nut@example.com'],
  })
  assert.deepEqual(path('/srv/downloads', { query: { filename: 'guide.pdf' } }), {
    ok: true,
    path: '/srv/downloads/guide.pdf',
  })
  assert.deepEqual(path('/srv/downloads', { query: { filename: '../secret.txt' } }), { ok: false, path: null })
})

test('gives every Island 1 Quiz choice explanatory feedback', () => {
  assert.equal(untrustedInputIsland.quiz.length, 5)
  for (const question of untrustedInputIsland.quiz) {
    assert.equal(question.choices.length, 4)
    assert.ok(question.choices.every((choice) => choice.feedback.length > 0))
  }
})

test('keeps every Untrusted Input mission focused on a beginner Security decision', () => {
  untrustedInputIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})
