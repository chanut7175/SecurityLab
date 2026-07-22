import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component = readFileSync(new URL('../src/components/game/GoalCompanion.jsx', import.meta.url), 'utf8')
const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')

test('scrolls bubble content without turning the speech tail into horizontal overflow', () => {
  const bubbleRule = lab.match(/\.goal-companion-bubble\s*\{([^}]*)\}/)?.[1] ?? ''
  const bodyRule = lab.match(/\.goal-companion-bubble-body\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(component, /className="goal-companion-bubble-body"/)
  assert.match(bubbleRule, /overflow:\s*visible/)
  assert.match(bodyRule, /max-height:\s*min\(48vh,\s*360px\)/)
  assert.match(bodyRule, /overflow-y:\s*auto/)
  assert.match(bodyRule, /overflow-x:\s*hidden/)
})
