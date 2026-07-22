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

