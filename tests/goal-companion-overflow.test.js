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

test('bounds unsafe code inside each Coach task', () => {
  const taskRule = lab.match(/\.goal-companion-task\s*\{([^}]*)\}/)?.[1] ?? ''
  const codeRule = lab.match(/\.goal-companion-unsafe-example pre\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(taskRule, /min-width:\s*0/)
  assert.match(codeRule, /max-width:\s*100%/)
  assert.match(codeRule, /overflow-x:\s*auto/)
  assert.match(codeRule, /white-space:\s*pre-wrap/)
  assert.match(codeRule, /overflow-wrap:\s*anywhere/)
})
