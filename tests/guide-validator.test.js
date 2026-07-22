import test from 'node:test'
import assert from 'node:assert/strict'
import { validateCourseGuides, validateGuide } from '../src/guide-validator.js'
const validStep = {
  title: 'ประกาศตัวแปร',
  instruction: 'สร้างตัวแปรสำหรับเก็บค่าที่จัดรูปแล้ว',
  syntax: 'const normalized = ...',
  why: 'เพื่อใช้ค่าเดียวกันในการตรวจและส่งกลับ',
  checkpoint: 'normalized เป็น string ที่ไม่มีช่องว่างหัวท้าย',
}

const validGuide = {
  mode: 'practice',
  beforeYouCode: {
    input: 'รับค่าชื่อจาก parameter value',
    output: 'คืน object ที่มี ok และ value',
    example: '"  Mira  " → { ok: true, value: "Mira" }',
  },
  steps: Array.from({ length: 4 }, (_, index) => ({
    ...validStep,
    title: `${index + 1}. ${validStep.title}`,
  })),
}

test('accepts a complete practice guide', () => {
  assert.deepEqual(validateGuide(validGuide, { minSteps: 4, maxSteps: 7 }), [])
})

test('reports missing before-you-code and step fields', () => {
  const errors = validateGuide({
    mode: 'practice',
    beforeYouCode: { input: '', output: '', example: '' },
    steps: [{ title: '', instruction: '', syntax: '', why: '', checkpoint: '' }],
  }, { minSteps: 4, maxSteps: 7 })

  assert.ok(errors.some((error) => error.includes('beforeYouCode.input')))
  assert.ok(errors.some((error) => error.includes('steps must contain 4-7 items')))
  assert.ok(errors.some((error) => error.includes('steps[0].checkpoint')))
})

test('rejects an unsupported mode', () => {
  const errors = validateGuide({ ...validGuide, mode: 'locked-wizard' })
  assert.ok(errors.some((error) => error.includes('mode')))
})

test('does not require one TODO marker per guide step', () => {
  const challenge = {
    id: 'practice-one-edit',
    example: false,
    starterCode: 'function check(value) {\n  const allowed = true // TODO: ตรวจ allowlist\n  return allowed\n}',
  }
  const finalProject = {
    id: 'final-project',
    example: false,
    starterCode: 'function finalProject() {}',
  }
  const finalGuide = {
    ...validGuide,
    steps: Array.from({ length: 6 }, (_, index) => ({
      ...validStep,
      title: `${index + 1}. Final step`,
    })),
  }
  const errors = validateCourseGuides(
    [{ number: 1, exercises: [challenge] }],
    finalProject,
    { 'practice-one-edit': validGuide, 'final-project': finalGuide },
  )

  assert.deepEqual(errors, [])
})