import test from 'node:test'
import assert from 'node:assert/strict'

import { evaluateBeginnerCode } from '../src/beginner/evaluator.js'

const cases = [
  { label: 'เจ้าของเปิดเอกสารได้', args: ['may', { ownerId: 'may' }], expected: true },
  { label: 'คนอื่นเปิดเอกสารไม่ได้', args: ['may', { ownerId: 'nut' }], expected: false },
  { label: 'ไม่มีเอกสารต้องปฏิเสธ', args: ['may', null], expected: false },
]

test('accepts different JavaScript implementations with the same safe behavior', () => {
  const direct = evaluateBeginnerCode({
    source: 'function canRead(userId, record) { return record !== null && userId === record.ownerId }',
    functionName: 'canRead',
    cases,
  })
  const withIf = evaluateBeginnerCode({
    source: 'function canRead(userId, record) { if (record === null) { return false } if (userId === record.ownerId) { return true } return false }',
    functionName: 'canRead',
    cases,
  })

  assert.equal(direct.passed, true)
  assert.equal(withIf.passed, true)
})

test('reports the input, actual result, and expected result for a wrong answer', () => {
  const result = evaluateBeginnerCode({
    source: 'function canRead(userId, record) { return true }',
    functionName: 'canRead',
    cases,
  })

  assert.equal(result.passed, false)
  assert.deepEqual(result.results[1].args, ['may', { ownerId: 'nut' }])
  assert.equal(result.results[1].actual, true)
  assert.equal(result.results[1].expected, false)
})

test('rejects browser globals and unsupported calls without running them', () => {
  globalThis.__beginnerRuntimeTouched = false
  const result = evaluateBeginnerCode({
    source: 'function canRead(userId, record) { globalThis.__beginnerRuntimeTouched = true; return true }',
    functionName: 'canRead',
    cases,
  })
  assert.equal(result.ok, false)
  assert.equal(globalThis.__beginnerRuntimeTouched, false)
  delete globalThis.__beginnerRuntimeTouched
})

test('stops code outside the supported beginner syntax', () => {
  const result = evaluateBeginnerCode({
    source: 'function canRead(userId, record) { while (true) {} }',
    functionName: 'canRead',
    cases,
  })
  assert.equal(result.ok, false)
  assert.match(result.error, /บทเรียนนี้|ใช้ได้/)
})
