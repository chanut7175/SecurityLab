import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GOAL_COMPANION_KEY,
  readGoalCompanionCollapsed,
  writeGoalCompanionCollapsed,
} from '../src/goal-companion.js'

function createStorage(initialValue = null) {
  let value = initialValue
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

test('reads only the exact collapsed value and otherwise defaults expanded', () => {
  assert.equal(readGoalCompanionCollapsed(createStorage('true')), true)
  assert.equal(readGoalCompanionCollapsed(createStorage('false')), false)
  assert.equal(readGoalCompanionCollapsed(createStorage(null)), false)
  assert.equal(readGoalCompanionCollapsed(createStorage('1')), false)
  assert.equal(readGoalCompanionCollapsed(createStorage('{bad json')), false)
})

test('writes only boolean collapsed preferences', () => {
  const storage = createStorage()

  assert.equal(writeGoalCompanionCollapsed(true, storage), true)
  assert.equal(storage.value(), 'true')
  assert.equal(writeGoalCompanionCollapsed(false, storage), true)
  assert.equal(storage.value(), 'false')
  assert.equal(writeGoalCompanionCollapsed('true', storage), false)
  assert.equal(storage.value(), 'false')
})

test('survives missing or inaccessible storage', () => {
  const blockedStorage = {
    getItem() {
      throw new Error('blocked')
    },
    setItem() {
      throw new Error('blocked')
    },
  }

  assert.equal(readGoalCompanionCollapsed(null), false)
  assert.equal(readGoalCompanionCollapsed(blockedStorage), false)
  assert.equal(writeGoalCompanionCollapsed(true, null), false)
  assert.equal(writeGoalCompanionCollapsed(true, blockedStorage), false)
})
