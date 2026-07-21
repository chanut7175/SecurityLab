import test from 'node:test'
import assert from 'node:assert/strict'
import { labs } from '../src/data/course.js'
import {
  MAP_NODE_LAYOUT,
  getBossState,
  getMissionState,
  isBossUnlocked,
} from '../src/components/game/map-model.js'

const labIds = labs.flatMap((lab) => lab.exercises.map((exercise) => exercise.id))

test('maps five Labs and one Boss to a stable percentage layout', () => {
  assert.deepEqual(MAP_NODE_LAYOUT.map((node) => node.key), [
    'lab-1', 'lab-2', 'lab-3', 'lab-4', 'lab-5', 'boss',
  ])
  for (const node of MAP_NODE_LAYOUT) {
    assert.ok(node.x >= 0 && node.x <= 80)
    assert.ok(node.y >= 0 && node.y <= 50)
    assert.ok(node.size >= 18 && node.size <= 23)
  }
})

test('keeps Lab mission states open without hard locks', () => {
  const lab = labs[0]
  assert.equal(getMissionState(lab, new Set(), lab.id), 'active')
  assert.equal(getMissionState(lab, new Set(), 'other'), 'available')
  assert.equal(getMissionState(lab, new Set(lab.exercises.map((item) => item.id)), 'other'), 'completed')
})

test('unlocks Boss only after all 25 Lab exercises are complete', () => {
  assert.equal(labIds.length, 25)
  assert.equal(isBossUnlocked(labs, new Set(labIds.slice(0, 24))), false)
  assert.equal(isBossUnlocked(labs, new Set(labIds)), true)
  assert.equal(isBossUnlocked(labs, new Set([...labIds, 'unknown-id'])), true)
})

test('derives locked, available, and completed Boss states', () => {
  assert.equal(getBossState(new Set(), false), 'locked')
  assert.equal(getBossState(new Set(), true), 'available')
  assert.equal(getBossState(new Set(['final-project']), true), 'completed')
})
