import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { labs } from '../src/data/course.js'
import { labIds, quizQuestionIds } from '../src/data/islands/index.js'
import {
  canonicalizeProgress,
  completeLab,
  createEmptyProgress,
  createProgressModel,
  readProgress,
  recordCorrectQuizAnswer,
  writeProgress,
} from '../src/progress.js'

test('canonicalizes structured progress and ignores unknown identifiers', () => {
  const model = createProgressModel({
    version: 2,
    completedLabs: [labIds[0], labIds[0], 'unknown-lab'],
    correctQuizQuestions: [quizQuestionIds[0], quizQuestionIds[0], 'unknown-quiz'],
    quizBestScores: { [labs[0].id]: 99, unknown: 5 },
  })
  assert.deepEqual(model.completedLabs, [labIds[0]])
  assert.deepEqual(model.correctQuizQuestions, [quizQuestionIds[0]])
  assert.deepEqual(model.quizBestScores, { [labs[0].id]: 5 })
  assert.equal(model.xp, 110)
  assert.deepEqual(canonicalizeProgress('not-an-object'), createEmptyProgress())
})

test('reads missing or malformed progress as empty and catches read failures', () => {
  assert.deepEqual(readProgress({ getItem: () => null }), createEmptyProgress())
  assert.deepEqual(readProgress({ getItem: () => '{broken json' }), createEmptyProgress())
  assert.deepEqual(readProgress({ getItem: () => JSON.stringify([]) }), createEmptyProgress())
  assert.deepEqual(readProgress({ getItem: () => { throw new Error('blocked') } }), createEmptyProgress())
  assert.deepEqual(readProgress(null), createEmptyProgress())
})

test('persists only canonical v2 progress and catches quota failures', () => {
  let stored
  const writable = { setItem: (key, value) => { stored = [key, value] } }
  const progress = recordCorrectQuizAnswer(
    completeLab(createEmptyProgress(), labIds[0]),
    quizQuestionIds[0],
    labs[0].id,
  )
  assert.equal(writeProgress(progress, writable), true)
  assert.equal(stored[0], 'secure-quest-progress-session-v2')
  assert.deepEqual(JSON.parse(stored[1]), progress)
  assert.equal(writeProgress(progress, { setItem: () => { throw new Error('quota') } }), false)
  assert.equal(writeProgress(progress, null), false)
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
    const progress = completeLab(createEmptyProgress(), labIds[0])
    assert.equal(writeProgress(progress), true)
    assert.deepEqual(readProgress(), progress)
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
  assert.match(app, /const quizProgress = useMemo\(\(\) => createProgressModel\(/)
  assert.match(app, /createV3IslandProgress\(v3Progress, quizProgress\)/)
  assert.match(app, /<GameShell[\s\S]*progress=\{progress\}/)
  assert.match(shell, /function GameShell\(\{ view, setView, progress,/)
  assert.match(map, /function WorldMap\(\{ labs, progress,/)
})

test('App wires the shared guarded navigation boundary and guarded Project render', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /const bossUnlocked = isBossUnlocked\(v3Islands, completed\)/)
  assert.match(app, /const guardedView = guardProjectView\(view, bossUnlocked\)/)
  assert.match(app, /function navigate\(nextView\)[\s\S]*setView\(guardProjectView\(nextView, bossUnlocked\)\)/)
  assert.match(app, /<GameShell[\s\S]*setView=\{navigate\}[\s\S]*bossUnlocked=\{bossUnlocked\}/)
  assert.match(app, /\{guardedView === 'project' && <ProjectPage/)
})
