import test from 'node:test'
import assert from 'node:assert/strict'
import { labs } from '../src/data/course.js'
import * as mapModel from '../src/components/game/map-model.js'

const {
  MAP_NODE_LAYOUT,
  getBossState,
  getMissionState,
  isBossUnlocked,
} = mapModel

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

test('guards every requested project view at the shared navigation boundary', () => {
  assert.equal(mapModel.guardProjectView?.('project', false), 'map')
  assert.equal(mapModel.guardProjectView?.('project', true), 'project')
  assert.equal(mapModel.guardProjectView?.('glossary', false), 'glossary')
})

test('routes the final Lab next path to the map while locked and project when unlocked', () => {
  assert.equal(mapModel.getNextLabView?.(3, labs.length, false), 'lab')
  assert.equal(mapModel.getNextLabView?.(4, labs.length, false), 'map')
  assert.equal(mapModel.getNextLabView?.(4, labs.length, true), 'project')
})

test('Lab 5 Next Mission controller blocks locked Boss entry and enters when unlocked', () => {
  const lockedActions = []
  const lockedNext = mapModel.createNextMissionHandler?.({
    labIndex: labs.length - 1,
    labCount: labs.length,
    bossUnlocked: false,
    openLab: (...args) => lockedActions.push(['lab', ...args]),
    navigate: (view) => lockedActions.push(['view', view]),
  })

  assert.equal(typeof lockedNext, 'function')
  lockedNext()
  assert.deepEqual(lockedActions, [['view', 'map']])

  const unlockedActions = []
  const unlockedNext = mapModel.createNextMissionHandler?.({
    labIndex: labs.length - 1,
    labCount: labs.length,
    bossUnlocked: true,
    openLab: (...args) => unlockedActions.push(['lab', ...args]),
    navigate: (view) => unlockedActions.push(['view', view]),
  })

  assert.equal(typeof unlockedNext, 'function')
  unlockedNext()
  assert.deepEqual(unlockedActions, [['view', 'project']])
})
