import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  GOAL_COMPANION_KEY,
  applyGoalCompanionCollapsed,
} from '../src/goal-companion.js'

const component = readFileSync(new URL('../src/components/game/GoalCompanion.jsx', import.meta.url), 'utf8')

function createStorage() {
  let value = null
  return {
    getItem(key) {
      assert.equal(key, GOAL_COMPANION_KEY)
      return value
    },
    setItem(key, nextValue) {
      assert.equal(key, GOAL_COMPANION_KEY)
      value = nextValue
    },
    value() {
      return value
    },
  }
}

test('applies close and reopen actions to component state and persisted preference', () => {
  const storage = createStorage()
  const states = []

  assert.equal(applyGoalCompanionCollapsed(true, (value) => states.push(value), storage), true)
  assert.equal(storage.value(), 'true')
  assert.equal(applyGoalCompanionCollapsed(false, (value) => states.push(value), storage), true)
  assert.equal(storage.value(), 'false')
  assert.deepEqual(states, [true, false])
})

test('the stateful component delegates every preference change to the tested interaction helper', () => {
  assert.match(component, /applyGoalCompanionCollapsed\(nextCollapsed,\s*setCollapsed,\s*storage\)/)
})

test('objective and security concept sections have programmatic headings', () => {
  assert.match(component, /<section aria-labelledby=\{objectiveHeadingId\}>/)
  assert.match(component, /<h3 id=\{objectiveHeadingId\}>เป้าหมาย<\/h3>/)
  assert.match(component, /<section aria-labelledby=\{conceptHeadingId\}>/)
  assert.match(component, /<h3 id=\{conceptHeadingId\}>แนวคิด Security<\/h3>/)
})

test('the Coach task list has a programmatic heading between existing sections', () => {
  assert.match(component, /<GoalCompanionTasks challengeId=\{challenge\.id\} tasks=\{tasks\} \/>/)
  assert.match(component, /objective[\s\S]*GoalCompanionTasks[\s\S]*concept/)
})
