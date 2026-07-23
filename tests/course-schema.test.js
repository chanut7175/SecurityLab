import test from 'node:test'
import assert from 'node:assert/strict'

import {
  getLabIds,
  getQuizQuestionIds,
  validateCourse,
} from '../src/data/course-schema.js'
import { labs } from '../src/data/course.js'

const validQuestion = {
  id: 'quiz-1-1',
  prompt: 'ส่วนใดต้องตรวจ request?',
  choices: [
    { id: 'a', text: 'Backend', feedback: 'ถูกต้อง' },
    { id: 'b', text: 'CSS', feedback: 'CSS ไม่ได้ตรวจ request' },
    { id: 'c', text: 'รูปภาพ', feedback: 'รูปภาพไม่ใช่ trust boundary' },
    { id: 'd', text: 'Font', feedback: 'Font ไม่ได้ตรวจ request' },
  ],
  correctChoiceId: 'a',
  explanation: 'Backend ต้องตรวจทุก request แม้ frontend จะตรวจแล้ว',
}

const validLab = {
  id: 'lab-1-1',
  layer: 'server',
  title: 'ตรวจ input',
  functionName: 'validateInput',
  guide: {
    mode: 'walkthrough',
    beforeYouCode: { input: 'request', output: 'ผลตรวจ', example: 'input → output' },
    steps: [],
  },
  learningContract: {
    securityDecision: 'ตรวจ input ด้วย allowlist',
    editablePoints: 1,
    starterCompleteness: 'guided',
    introducedSyntax: ['Array.includes()'],
    insecureBehavior: 'Starter ยอมรับค่าที่อยู่นอก allowlist',
    secureBehavior: 'ค่าที่ไม่อยู่ใน allowlist ถูกปฏิเสธ',
  },
  simulation: {
    kind: 'request',    preview: { args: ['  Nut  '], expected: 'Nut' },
  },
}

const validIsland = {
  id: 'untrusted-input',
  number: 1,
  worldName: 'Untrusted Input',
  overview: 'ข้อมูลจากผู้ใช้เชื่อถือไม่ได้',
  theory: {
    sections: [{ id: 'trust', title: 'Never Trust Input', body: ['ตรวจทุก request'] }],
  },
  commonMistakes: [
    { id: 'frontend-only', title: 'ตรวจเฉพาะ frontend', explanation: 'ยิง API ตรงได้' },
  ],
  quiz: Array.from({ length: 5 }, (_, index) => ({
    ...validQuestion,
    id: `quiz-1-${index + 1}`,
  })),
  exercises: Array.from({ length: 5 }, (_, index) => ({
    ...validLab,
    id: `lab-1-${index + 1}`,
  })),
}

function createValidCourse() {
  return structuredClone(labs)
}

test('accepts five complete islands and returns canonical IDs', () => {
  const islands = createValidCourse()

  assert.deepEqual(validateCourse(islands), [])
  assert.equal(getQuizQuestionIds(islands).length, 25)
  assert.equal(getLabIds(islands).length, 25)
})

test('rejects wrong counts and invalid lab layers', () => {
  const broken = [{ ...validIsland, exercises: [{ ...validLab, layer: 'database' }] }]
  const errors = validateCourse(broken)

  assert.ok(errors.some((error) => error.includes('exactly 5 islands')))
  assert.ok(errors.some((error) => error.includes('exactly 5 Labs')))
  assert.ok(errors.some((error) => error.includes('layer')))
})

test('rejects incomplete quiz choices and duplicate IDs', () => {
  const islands = createValidCourse()
  islands[0].quiz[0] = {
    ...islands[0].quiz[0],
    id: islands[0].quiz[1].id,
    choices: [{ id: 'a', text: 'Backend', feedback: '' }],
  }

  const errors = validateCourse(islands)

  assert.ok(errors.some((error) => error.includes('exactly 4 choices')))
  assert.ok(errors.some((error) => error.includes('feedback')))
  assert.ok(errors.some((error) => error.includes('unique')))
})

test('treats malformed course input as validation errors instead of throwing', () => {
  assert.doesNotThrow(() => validateCourse(null))
  assert.ok(validateCourse(null).length > 0)
  assert.deepEqual(getQuizQuestionIds(null), [])
  assert.deepEqual(getLabIds(null), [])
})

test('rejects incomplete beginner learning contracts', () => {
  const missingDecision = createValidCourse()
  delete missingDecision[0].exercises[0].learningContract.securityDecision

  const tooManyEdits = createValidCourse()
  tooManyEdits[0].exercises[0].learningContract.editablePoints = 5

  const unsupportedCompleteness = createValidCourse()
  unsupportedCompleteness[0].exercises[0].learningContract.starterCompleteness = 'advanced'

  assert.ok(validateCourse(missingDecision).some(
    (error) => error.includes('learningContract.securityDecision'),
  ))
  assert.ok(validateCourse(tooManyEdits).some(
    (error) => error.includes('learningContract.editablePoints'),
  ))
  assert.ok(validateCourse(unsupportedCompleteness).some(
    (error) => error.includes('learningContract.starterCompleteness'),
  ))
})

test('validates data contracts on exercises that have migrated', () => {
  const islands = createValidCourse()
  islands[0].exercises[0].dataContract = { schemaVersion: 2 }

  assert.ok(validateCourse(islands).some(
    (error) => error.includes('unsupported schemaVersion 2'),
  ))
})

test('requires a versioned data contract on every exercise', () => {
  const islands = createValidCourse()
  delete islands[0].exercises[0].dataContract

  assert.ok(validateCourse(islands).some(
    (error) => error.includes('dataContract is required'),
  ))
})

test('enforces the five-step progression and marker counts', () => {
  const wrongLevel = createValidCourse()
  wrongLevel[0].exercises[1].progressionLevel = 'guided'

  const wrongCount = createValidCourse()
  wrongCount[0].exercises[4].learningContract.editablePoints = 2

  assert.ok(validateCourse(wrongLevel).some(
    (error) => error.includes('progressionLevel must be supported'),
  ))
  assert.ok(validateCourse(wrongCount).some(
    (error) => error.includes('editablePoints must equal'),
  ))
})
