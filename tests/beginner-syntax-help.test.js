import test from 'node:test'
import assert from 'node:assert/strict'

import { getSyntaxDiagnostic } from '../src/beginner/syntax-help.js'
import { evaluateBeginnerCode } from '../src/beginner/evaluator.js'

const unfinished = `function longEnoughPassword(password) {
  if (typeof password === "string" && password.length >= 12) {
    return true
  } else {
    return false
  }
`

test('points to the opening brace when the learner forgets the final function brace', () => {
  const warning = getSyntaxDiagnostic(unfinished)
  assert.equal(warning.line, 1)
  assert.equal(unfinished.slice(warning.from, warning.to), '{')
  assert.match(warning.message, /ยังขาด \}/)
})

test('does not mistake braces inside a string for code braces', () => {
  const warning = getSyntaxDiagnostic('function show() { return "{"')
  assert.equal(warning.line, 1)
  assert.match(warning.message, /ยังขาด \}/)
})

test('returns no warning for complete code', () => {
  assert.equal(getSyntaxDiagnostic(`${unfinished}}`), null)
})

test('the answer checker gives a useful line and missing character', () => {
  const result = evaluateBeginnerCode({
    source: unfinished,
    functionName: 'longEnoughPassword',
    cases: [{ label: 'ครบ 12 ตัว', args: ['abcdefghijkl'], expected: true }],
  })
  assert.equal(result.passed, false)
  assert.match(result.error, /บรรทัด 1/)
  assert.match(result.error, /ยังขาด \}/)
})
