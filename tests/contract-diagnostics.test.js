import test from 'node:test'
import assert from 'node:assert/strict'
import { diagnoseContractPaths } from '../src/contract-diagnostics.js'

const dataContract = {
  schemaVersion: 1,
  parameters: [
    {
      name: 'input',
      fields: [
        { path: 'input.name' },
        { path: 'input.age' },
      ],
    },
    {
      name: 'request',
      fields: [
        { path: 'request.body.email' },
      ],
    },
  ],
}

test('accepts declared dot, literal bracket, nested, and prototype accesses', () => {
  const diagnostics = diagnoseContractPaths({
    code: `function read(input, request) {
      return [input.age, input['name'].trim(), input.name.length, request.body.email]
    }`,
    dataContract,
  })

  assert.deepEqual(diagnostics, [])
})

test('reports a direct missing property as undefined', () => {
  const [diagnostic] = diagnoseContractPaths({
    code: 'function read(input) { return input.old }',
    dataContract,
  })

  assert.equal(diagnostic.kind, 'unknown-direct')
  assert.equal(diagnostic.expression, 'input.old')
  assert.equal(diagnostic.valueBehavior, 'undefined')
  assert.deepEqual(diagnostic.availablePaths, ['input.age', 'input.name'])
})

test('reports a missing intermediate path as a runtime error risk', () => {
  const [diagnostic] = diagnoseContractPaths({
    code: 'function read(input) { return input.user.name }',
    dataContract,
  })

  assert.equal(diagnostic.kind, 'unknown-intermediate')
  assert.equal(diagnostic.missingPath, 'input.user')
  assert.equal(diagnostic.valueBehavior, 'runtime-error-risk')
})

test('reports dynamic access without guessing the computed key', () => {
  const [diagnostic] = diagnoseContractPaths({
    code: 'function read(input, key) { return input[key] }',
    dataContract,
  })

  assert.equal(diagnostic.kind, 'dynamic-access')
  assert.equal(diagnostic.expression, 'input[key]')
  assert.deepEqual(diagnostic.availablePaths, ['input.age', 'input.name'])
})

test('returns a syntax diagnostic instead of throwing', () => {
  const diagnostics = diagnoseContractPaths({
    code: 'function read( {',
    dataContract,
  })

  assert.equal(diagnostics.length, 1)
  assert.equal(diagnostics[0].kind, 'syntax')
  assert.equal(typeof diagnostics[0].message, 'string')
})
