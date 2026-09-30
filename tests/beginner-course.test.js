import test from 'node:test'
import assert from 'node:assert/strict'

import { beginnerCourse, beginnerLessons } from '../src/beginner/course.js'
import { evaluateBeginnerCode } from '../src/beginner/evaluator.js'
import { completeLesson, readLearningState, saveLearningState } from '../src/beginner/progress.js'

test('the first course teaches code basics before security decisions', () => {
  assert.equal(beginnerCourse.length, 5)
  assert.equal(beginnerLessons.length, 15)
  assert.equal(beginnerLessons[0].id, 'first-function')
  assert.deepEqual(beginnerCourse.map((module) => module.lessons.length), [3, 3, 3, 3, 3])
  assert.equal(new Set(beginnerLessons.map((lesson) => lesson.id)).size, beginnerLessons.length)
  for (const lesson of beginnerLessons) {
    assert.ok(lesson.story && lesson.task && lesson.why && lesson.syntax && lesson.hint && lesson.takeaway)
    assert.ok(lesson.example && lesson.example.args && Object.hasOwn(lesson.example, 'expected'))
    assert.ok(lesson.cases.length >= 5, lesson.id)
    assert.equal(evaluateBeginnerCode({ source: lesson.solution, functionName: lesson.functionName, cases: lesson.cases }).passed, true, lesson.id)
    assert.equal(evaluateBeginnerCode({ source: lesson.starterCode, functionName: lesson.functionName, cases: lesson.cases }).passed, false, lesson.id)
  }
})

test('input and permission lessons check values beyond the examples', () => {
  const names = beginnerLessons.find((lesson) => lesson.id === 'check-name')
  const owner = beginnerLessons.find((lesson) => lesson.id === 'check-owner')
  assert.equal(evaluateBeginnerCode({
    source: 'function validName(name) { return name === "มะลิ" }',
    functionName: names.functionName,
    cases: names.cases,
  }).passed, false)
  assert.equal(evaluateBeginnerCode({
    source: 'function canRead(userId, record) { return userId === "may" }',
    functionName: owner.functionName,
    cases: owner.cases,
  }).passed, false)
})

test('permission lessons deny missing identities and missing records', () => {
  for (const id of ['check-owner', 'check-edit']) {
    const lesson = beginnerLessons.find((item) => item.id === id)
    const result = evaluateBeginnerCode({ source: lesson.solution, functionName: lesson.functionName, cases: lesson.cases })
    assert.equal(result.passed, true, id)
  }
  const owner = beginnerLessons.find((item) => item.id === 'check-owner')
  assert.ok(owner.cases.some((item) => item.args[0] === null && item.args[1]?.ownerId === null && item.expected === false))
  assert.ok(owner.cases.some((item) => item.args[1] === undefined && item.expected === false))
})

test('login lesson shows why a nonempty string is not the boolean true', () => {
  const login = beginnerLessons.find((lesson) => lesson.id === 'generic-login')
  const misleadingInput = login.cases.find((item) => item.args[0] === 'true' && item.args[1] === true)
  assert.ok(misleadingInput)
  assert.match(login.task, /ข้อความ "true"/)
  assert.ok(login.extraExamples?.some((item) => item.args[0] === 'true' && item.args[1] === true && item.expected === misleadingInput.expected))

  const learnerCode = 'function loginMessage(userFound, passwordMatches) { if (userFound && passwordMatches === true) { return "เข้าสู่ระบบสำเร็จ" } return "อีเมลหรือรหัสผ่านไม่ถูกต้อง" }'
  const result = evaluateBeginnerCode({ source: learnerCode, functionName: login.functionName, cases: login.cases })
  assert.equal(result.passed, false)
  assert.equal(result.results.find((item) => item.args[0] === 'true').actual, 'เข้าสู่ระบบสำเร็จ')
})

test('completed lessons and drafts survive a reload on the same browser', () => {
  const memory = new Map()
  const storage = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  }
  const first = readLearningState(storage)
  const updated = completeLesson({ ...first, drafts: { 'first-function': 'edited code' } }, 'first-function')
  saveLearningState(updated, storage)
  const restored = readLearningState(storage)
  assert.deepEqual(restored.completed, ['first-function'])
  assert.equal(restored.drafts['first-function'], 'edited code')
  assert.equal(completeLesson(restored, 'first-function').completed.length, 1)
})
