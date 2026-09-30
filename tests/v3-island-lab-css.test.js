import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(
  new URL('../src/styles/full-stack-lab.css', import.meta.url),
  'utf8',
)

test('lays out five island concepts as responsive touch-friendly cards', () => {
  assert.match(
    css,
    /\.v3-island-concept-grid\s*\{[^}]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/,
  )
  assert.match(
    css,
    /\.v3-island-concept-grid button\s*\{[^}]*min-height:\s*120px/,
  )
  assert.match(
    css,
    /@media \(max-width:\s*900px\)[\s\S]*\.v3-island-concept-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/,
  )
  assert.match(
    css,
    /@media \(max-width:\s*480px\)[\s\S]*\.v3-island-concept-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
  )
})
