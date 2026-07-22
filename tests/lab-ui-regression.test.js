import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const labCss = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')

test('uses semantic theme tokens for a visible selected exercise', () => {
  assert.match(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*background:\s*var\(--pixel-accent\)/)
  assert.match(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*color:\s*var\(--pixel-on-bright\)/)
  assert.match(labCss, /\.exercise-stepper button:focus-visible\s*\{[^}]*outline:/)
  assert.doesNotMatch(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*var\(--lab-color\)/)
})

test('stacks learning tools at stable full width and contains long solution code', () => {
  assert.match(labCss, /\.learning-tools\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/)
  assert.match(labCss, /\.learning-tools\s*>\s*\*\s*\{[^}]*min-width:\s*0/)
  assert.match(labCss, /\.solution-code\s*\{[^}]*max-width:\s*100%/)
  assert.match(labCss, /\.solution-code pre\s*\{[^}]*max-width:\s*100%[^}]*overflow-x:\s*auto/)
})
