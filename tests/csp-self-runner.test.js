import test from 'node:test'
import assert from 'node:assert/strict'

import { executeChallenge } from '../src/runner-engine.js'

test("allows CSP 'self' source text while still blocking the worker global", () => {
  const csp = executeChallenge({
    code: `function makePolicy() { return "default-src 'self'" }`,
    functionName: 'makePolicy',
    tests: [{ label: 'สร้าง CSP', args: [], expected: "default-src 'self'" }],
  })

  assert.equal(csp.ok, true)
  assert.equal(csp.passed, true)

  const globalAccess = executeChallenge({
    code: 'function unsafe() { return self.location }',
    functionName: 'unsafe',
    tests: [],
  })

  assert.equal(globalAccess.ok, false)
  assert.match(globalAccess.error, /global browser API/)
})
