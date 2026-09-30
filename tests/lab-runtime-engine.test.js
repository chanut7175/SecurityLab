import test from 'node:test'
import assert from 'node:assert/strict'

import { executeLabCompile, executeLabDispatch } from '../src/lab-runtime/lab-runtime-engine.js'

const frontend = { language: 'javascript', source: 'function submit() {}', editable: false }
const testCase = {
  id: 'returns-false',
  label: 'คืน false',
  args: [],
  expected: false,
}

function payload(source) {
  return {
    files: {
      frontend,
      backend: { language: 'javascript', source, editable: true },
    },
    entrypoint: 'decision',
    behaviorTests: [testCase],
    securityTests: [testCase],
  }
}

test('rejects syntax errors without accepting a build', () => {
  const result = executeLabCompile(payload('function decision( {'))
  assert.equal(result.accepted, false)
  assert.equal(result.errorKind, 'syntax')
  assert.match(result.error, /Unexpected|Parse|token|Invalid/i)
})

test('rejects blocked capabilities separately from syntax', () => {
  const result = executeLabCompile(payload('function decision() { return fetch("/api") }'))
  assert.equal(result.accepted, false)
  assert.equal(result.errorKind, 'sandbox')
  assert.match(result.error, /network/)
})

test('accepts syntactically valid insecure code', () => {
  const result = executeLabCompile(payload('function decision() { return true }'))
  assert.equal(result.accepted, true)
  assert.equal(result.secure, false)
  assert.equal(result.behaviorPassed, false)
  assert.equal(result.securityResults[0].passed, false)
})

test('marks a passing candidate secure', () => {
  const result = executeLabCompile(payload('function decision() { return false }'))
  assert.equal(result.accepted, true)
  assert.equal(result.behaviorPassed, true)
  assert.equal(result.secure, true)
})

test('dispatches an action through the compiled entrypoint', () => {
  const result = executeLabDispatch({
    source: 'function decision(record, request) { return { failures: record.failures + request.increment } }',
    entrypoint: 'decision',
    args: [{ failures: 1 }, { increment: 1 }],
  })
  assert.deepEqual(result, { ok: true, output: { failures: 2 } })
})

test('returns an action runtime error without throwing', () => {
  const result = executeLabDispatch({
    source: 'function decision() { throw new Error("action failed") }',
    entrypoint: 'decision',
    args: [],
  })
  assert.deepEqual(result, { ok: false, error: 'action failed' })
})
