import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeJavaScript, collectMemberAccesses } from '../src/javascript-analysis.js'

test('analyzeJavaScript returns source ranges and comments', () => {
  const analysis = analyzeJavaScript('function read(input) { return input.age // marker\n }')

  assert.equal(analysis.ok, true)
  assert.equal(analysis.comments[0].value.trim(), 'marker')
  assert.equal(typeof analysis.ast.body[0].start, 'number')
  assert.equal(typeof analysis.ast.body[0].end, 'number')
})

test('analyzeJavaScript returns a stable syntax diagnostic', () => {
  const analysis = analyzeJavaScript('function read( {')

  assert.equal(analysis.ok, false)
  assert.equal(typeof analysis.error.message, 'string')
  assert.equal(analysis.error.line, 1)
  assert.equal(typeof analysis.error.column, 'number')
})

test('collectMemberAccesses distinguishes static and dynamic paths', () => {
  const analysis = analyzeJavaScript(`
    function read(input, request, key) {
      return [input.age, input['name'], request.body.email, input[key]]
    }
  `)

  assert.equal(analysis.ok, true)
  const accesses = collectMemberAccesses(analysis.ast)

  assert.deepEqual(
    accesses.map(({ path, root, dynamic }) => ({ path, root, dynamic })),
    [
      { path: 'input.age', root: 'input', dynamic: false },
      { path: 'input.name', root: 'input', dynamic: false },
      { path: 'request.body.email', root: 'request', dynamic: false },
      { path: null, root: 'input', dynamic: true },
    ],
  )
  assert.ok(accesses.every(({ start, end }) => Number.isInteger(start) && end > start))
})
