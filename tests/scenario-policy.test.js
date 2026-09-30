import test from 'node:test'
import assert from 'node:assert/strict'

import {
  getPreviewCases,
  partitionScenarioCases,
  scenarioPolicySignature,
  validateScenarioPolicy,
} from '../src/data/curriculum-v3/scenario-policy.js'

function validPolicy() {
  return {
    id: 'profile-policy',
    context: 'Profile API',
    story: 'ตรวจข้อมูลโปรไฟล์จำลอง',
    fields: [
      { name: 'name', type: 'string' },
      { name: 'age', type: 'number' },
    ],
    secureExpression: "typeof input.name === 'string' && input.name.trim().length >= 2 && Number.isInteger(input.age) && input.age >= 13",
    requirements: [
      { id: 'name-minimum', text: 'name ต้องยาวอย่างน้อย 2 ตัวอักษร' },
      { id: 'age-minimum', text: 'age ต้องเป็นจำนวนเต็มตั้งแต่ 13 ขึ้นไป' },
    ],
    cases: [
      {
        id: 'valid-boundary',
        label: 'อายุที่ขอบล่าง',
        input: { name: 'AB', age: 13 },
        expectedAllowed: true,
        covers: ['name-minimum', 'age-minimum'],
        kind: 'boundary-equal',
        previewRole: 'valid',
      },
      {
        id: 'valid-normal',
        label: 'ข้อมูลปกติ',
        input: { name: 'Mock Learner', age: 20 },
        expectedAllowed: true,
        covers: ['name-minimum', 'age-minimum'],
        kind: 'normal-valid',
      },
      {
        id: 'age-below',
        label: 'อายุต่ำกว่าขอบ',
        input: { name: 'Mock Learner', age: 12 },
        expectedAllowed: false,
        covers: ['age-minimum'],
        kind: 'boundary-below',
        previewRole: 'denied',
        feedback: 'Backend ยอมรับ age 12 แต่โจทย์กำหนดขั้นต่ำ 13',
      },
      {
        id: 'wrong-type',
        label: 'ชนิดข้อมูลผิด',
        input: { name: 'Mock Learner', age: '20' },
        expectedAllowed: false,
        covers: ['age-minimum'],
        kind: 'wrong-type',
      },
      {
        id: 'missing-name',
        label: 'ไม่มี name',
        input: { age: 20 },
        expectedAllowed: false,
        covers: ['name-minimum'],
        kind: 'missing-field',
      },
      {
        id: 'blank-name',
        label: 'ชื่อเป็นช่องว่าง',
        input: { name: ' ', age: 20 },
        expectedAllowed: false,
        covers: ['name-minimum'],
        kind: 'policy-bypass',
      },
    ],
  }
}

test('accepts a complete policy and exposes its executable case groups', () => {
  const policy = validPolicy()
  assert.deepEqual(validateScenarioPolicy(policy), [])
  const groups = partitionScenarioCases(policy)
  assert.equal(groups.accepted.length, 2)
  assert.equal(groups.rejected.length, 4)
  assert.equal(getPreviewCases(policy).valid.id, 'valid-boundary')
  assert.equal(getPreviewCases(policy).denied.id, 'age-below')
})

test('rejects insufficient cases and duplicate preview roles', () => {
  const policy = validPolicy()
  policy.cases = [policy.cases[0], policy.cases[2], policy.cases[3]]
  policy.cases[1].previewRole = 'valid'
  const errors = validateScenarioPolicy(policy)
  assert.ok(errors.includes('scenario policy requires at least 2 accepted cases'))
  assert.ok(errors.includes('scenario policy requires at least 4 rejected cases'))
  assert.ok(errors.includes('scenario policy requires exactly one valid preview case'))
})

test('rejects uncovered and unknown requirements', () => {
  const policy = validPolicy()
  policy.requirements.push({ id: 'country-required', text: 'country is required' })
  policy.cases[0].covers.push('unknown-rule')
  const errors = validateScenarioPolicy(policy)
  assert.ok(errors.includes('case valid-boundary covers unknown requirement unknown-rule'))
  assert.ok(errors.includes('requirement country-required is not covered by an accepted case'))
  assert.ok(errors.includes('requirement country-required is not covered by a rejected case'))
})

test('creates stable signatures from context, fields, and policy', () => {
  assert.deepEqual(scenarioPolicySignature(validPolicy()), {
    context: 'Profile API',
    fields: 'age:number|name:string',
    policy: "typeof input.name === 'string' && input.name.trim().length >= 2 && Number.isInteger(input.age) && input.age >= 13",
  })
})
