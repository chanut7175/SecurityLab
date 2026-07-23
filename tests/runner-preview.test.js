import test from 'node:test'
import assert from 'node:assert/strict'

import { executeChallenge } from '../src/runner-engine.js'

test('returns a normalized structured preview without changing test pass rules', () => {
  const result = executeChallenge({
    code: 'function normalizeName(value) { return String(value).trim() }',
    functionName: 'normalizeName',
    tests: [{ label: 'ตัดช่องว่าง', args: [' Nut '], expected: 'Nut' }],
    preview: {
      args: [' <script>alert(1)</script> '],
      expected: '<script>alert(1)</script>',
    },
  })

  assert.equal(result.ok, true)
  assert.equal(result.passed, true)
  assert.deepEqual(result.preview, {
    passed: true,
    expected: '<script>alert(1)</script>',
    actual: '<script>alert(1)</script>',
  })
})

test('blocks network APIs and reports a safe failure from the engine', () => {
  const result = executeChallenge({
    code: 'function unsafe() { return fetch("https://example.com") }',
    functionName: 'unsafe',
    tests: [],
  })

  assert.equal(result.ok, false)
  assert.match(result.error, /network\/storage API/)
})

test('preserves simulation IDs, expected branches, and normalized raw values', () => {
  const result = executeChallenge({
    code: 'function policy(input) { return { ok: input.allowed } }',
    functionName: 'policy',
    tests: [{
      id: 'denied-request',
      label: 'ปฏิเสธ request',
      args: [{ allowed: false }],
      expectedBranchId: 'rejected',
      expected: { ok: false },
    }],
  })

  assert.deepEqual(result.results[0], {
    id: 'denied-request',
    label: 'ปฏิเสธ request',
    expectedBranchId: 'rejected',
    passed: true,
    expected: '{\n  "ok": false\n}',
    actual: '{\n  "ok": false\n}',
    expectedValue: { ok: false },
    actualValue: { ok: false },
  })
})

test('preserves case identity when learner code throws at runtime', () => {
  const result = executeChallenge({
    code: 'function policy() { throw new Error("broken") }',
    functionName: 'policy',
    tests: [{
      id: 'runtime-case',
      label: 'ตรวจ runtime',
      args: [],
      expectedBranchId: 'accepted',
      expected: { ok: true },
    }],
  })

  assert.equal(result.results[0].id, 'runtime-case')
  assert.equal(result.results[0].expectedBranchId, 'accepted')
  assert.deepEqual(result.results[0].expectedValue, { ok: true })
  assert.equal(result.results[0].actualValue, undefined)
  assert.match(result.results[0].actual, /Error: broken/)
})

