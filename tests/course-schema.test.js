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

test('accepts display-only Coach metadata for a declared editable region', () => {
  const islands = createValidCourse()
  const exercise = islands[0].exercises[0]
  const editId = exercise.editableRegions[0].id
  exercise.coach = {
    edits: {
      [editId]: {
        unsafeCode: 'const ok = true',
        prompt: 'ถ้า ok เป็น true ตลอด จะเกิดอะไรขึ้น?',
      },
    },
  }

  assert.deepEqual(validateCourse(islands), [])
})

test('rejects unknown, blank, and Contract-redefining Coach metadata', () => {
  const islands = createValidCourse()
  islands[0].exercises[0].coach = {
    edits: {
      'missing-edit': {
        unsafeCode: 'const ok = true',
        prompt: 'คำถาม',
      },
      [islands[0].exercises[0].editableRegions[0].id]: {
        unsafeCode: ' ',
        prompt: '',
        requiredPaths: ['input.secret'],
      },
    },
  }

  const errors = validateCourse(islands).join('\n')
  assert.match(errors, /missing-edit.*declared editable region/)
  assert.match(errors, /unsafeCode must contain text/)
  assert.match(errors, /prompt must contain text/)
  assert.match(errors, /requiredPaths is not supported/)
})

test('reports duplicate and unknown Starter markers through course validation', () => {
  const duplicate = createValidCourse()
  const duplicateExercise = duplicate[0].exercises[0]
  duplicateExercise.starterCode += `\nconst duplicate = true // TODO(${duplicateExercise.editableRegions[0].id}): duplicate`

  const unknown = createValidCourse()
  const unknownExercise = unknown[0].exercises[0]
  unknownExercise.starterCode = unknownExercise.starterCode.replace(
    `TODO(${unknownExercise.editableRegions[0].id})`,
    'TODO(not-declared)',
  )

  assert.ok(validateCourse(duplicate).some(
    (error) => error.includes('TODO marker IDs must be unique'),
  ))
  assert.ok(validateCourse(unknown).some(
    (error) => error.includes('editableRegions must follow stable TODO marker IDs'),
  ))
})

test('rejects Coach guide links that do not match a real step or editable region', () => {
  const islands = createValidCourse()
  const exercise = islands[0].exercises[0]
  exercise.guide.steps = [{
    id: 'prepare-input',
    title: 'เตรียมข้อมูล',
    instruction: 'อ่านข้อมูล',
    syntax: 'String(input)',
    syntaxMeaning: 'แปลง input เป็นข้อความ',
    why: 'ใช้ค่าที่คาดเดาได้',
    checkpoint: 'ได้ข้อความ',
    editablePointId: 'missing-edit',
  }]
  exercise.tests[0].guideStepId = 'missing-step'

  const errors = validateCourse(islands).join('\n')

  assert.match(errors, /editablePointId must reference a declared editable region/)
  assert.match(errors, /guideStepId must reference a declared guide step/)
})
