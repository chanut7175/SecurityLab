import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { finalProject, labs } from '../src/data/course.js'

import {
  canonicalizeProgress,
  createProgressModel,
  readProgress,
  writeProgress,
} from '../src/progress.js'

const validIds = [...labs.flatMap((lab) => lab.exercises.map((exercise) => exercise.id)), finalProject.id]

test('canonicalizes progress to the 25 exercise IDs plus Final exactly once', () => {
  const noisy = [...validIds, validIds[0], 'unknown-mission', null, finalProject.id]
  const model = createProgressModel(noisy)

  assert.deepEqual(model.items, validIds)
  assert.deepEqual([...model.completed], validIds)
  assert.equal(model.cleared, 26)
  assert.equal(model.total, 26)
  assert.equal(model.xp, 3000)
  assert.deepEqual(canonicalizeProgress('not-an-array'), [])
})

test('reads missing or malformed progress as empty and catches read failures', () => {
  assert.deepEqual(readProgress({ getItem: () => null }), [])
  assert.deepEqual(readProgress({ getItem: () => '{broken json' }), [])
  assert.deepEqual(readProgress({ getItem: () => JSON.stringify({ id: validIds[0] }) }), [])
  assert.deepEqual(readProgress({ getItem: () => { throw new Error('blocked') } }), [])
  assert.deepEqual(readProgress(null), [])
})

test('persists only canonical progress and catches quota failures', () => {
  let stored
  const writable = { setItem: (key, value) => { stored = [key, value] } }
  assert.equal(writeProgress([validIds[0], validIds[0], 'unknown-mission'], writable), true)
  assert.equal(stored[0], 'secure-quest-progress-session-v1')
  assert.deepEqual(JSON.parse(stored[1]), [validIds[0]])
  assert.equal(writeProgress(validIds, { setItem: () => { throw new Error('quota') } }), false)
  assert.equal(writeProgress(validIds, null), false)
})

test('default progress persistence uses sessionStorage and never localStorage', () => {
  const originalSession = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  const originalLocal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const sessionValues = new Map()
  let localWrites = 0
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (key) => sessionValues.get(key) ?? null,
      setItem: (key, value) => sessionValues.set(key, value),
    },
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { setItem: () => { localWrites += 1 } },
  })

  try {
    assert.equal(writeProgress([validIds[0]]), true)
    assert.deepEqual(readProgress(), [validIds[0]])
    assert.equal(localWrites, 0)
  } finally {
    if (originalSession) Object.defineProperty(globalThis, 'sessionStorage', originalSession)
    else delete globalThis.sessionStorage
    if (originalLocal) Object.defineProperty(globalThis, 'localStorage', originalLocal)
    else delete globalThis.localStorage
  }
})

test('App, shell, and map consume the same canonical progress model', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  const shell = readFileSync(new URL('../src/components/game/GameShell.jsx', import.meta.url), 'utf8')
  const map = readFileSync(new URL('../src/components/game/WorldMap.jsx', import.meta.url), 'utf8')

  assert.match(app, /const progress = useMemo\(\(\) => createProgressModel\(completedItems\)/)
  assert.match(app, /<GameShell[\s\S]*progress=\{progress\}/)
  assert.match(shell, /function GameShell\(\{ view, setView, progress,/)
  assert.match(map, /function WorldMap\(\{ labs, progress,/)
})

test('App wires the shared guarded navigation boundary and guarded Project render', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')

  assert.match(app, /const bossUnlocked = isBossUnlocked\(labs, completed\)/)
  assert.match(app, /const guardedView = guardProjectView\(view, bossUnlocked\)/)
  assert.match(app, /function navigate\(nextView\)[\s\S]*setView\(guardProjectView\(nextView, bossUnlocked\)\)/)
  assert.match(app, /<GameShell[\s\S]*setView=\{navigate\}[\s\S]*bossUnlocked=\{bossUnlocked\}/)
  assert.match(app, /\{guardedView === 'project' && <ProjectPage/)
})
