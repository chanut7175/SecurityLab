import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')

test('keeps Goal Companion CSS blocks balanced around the inner scroller', () => {
  const openBraces = (lab.match(/\{/g) ?? []).length
  const closeBraces = (lab.match(/\}/g) ?? []).length

  assert.equal(closeBraces, openBraces)
  assert.match(lab, /\.goal-companion-bubble-body\s*\{[^}]*overflow-y:\s*auto;\s*\}\s*\.goal-companion-bubble::before/)
})
