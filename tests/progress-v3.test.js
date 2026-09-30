import test from 'node:test'
import assert from 'node:assert/strict'
import { curriculumV3 } from '../src/data/curriculum-v3/index.js'
import {
  V3_PROGRESS_KEY,
  createV3Progress,
  recordV3Completion,
  readV3Progress,
  writeV3Progress,
} from '../src/progress-v3.js'

function memoryStorage(seed = {}) {
  const values = new Map(Object.entries(seed))
  return {
    getItem(key) { return values.get(key) ?? null },
    setItem(key, value) { values.set(key, value) },
  }
}

test('starts at zero and never reads legacy progress keys', () => {
  const storage = memoryStorage({ 'secure-quest-progress': JSON.stringify({ completed: ['legacy-1'] }) })
  const progress = readV3Progress(curriculumV3, storage)
  assert.equal(progress.completed.size, 0)
  assert.equal(progress.total, 125)
  assert.equal(progress.bossUnlocked, false)
})

test('awards only known exercises after an accepted secure compile', () => {
  const progress = createV3Progress(curriculumV3)
  const id = curriculumV3.chapters[0].concepts[0].exercises[0].id
  const insecure = recordV3Completion(progress, id, { accepted: true, secure: false })
  assert.equal(insecure.completed.size, 0)
  const unknown = recordV3Completion(progress, 'unknown', { accepted: true, secure: true })
  assert.equal(unknown.completed.size, 0)
  const secure = recordV3Completion(progress, id, { accepted: true, secure: true })
  assert.deepEqual([...secure.completed], [id])
})

test('persists only to the v3 session key and reports chapter totals', () => {
  const storage = memoryStorage()
  const progress = createV3Progress(curriculumV3)
  writeV3Progress(progress, storage)
  assert.match(storage.getItem(V3_PROGRESS_KEY), /"completed"/)
  assert.equal(progress.chapterTotals['untrusted-input'].total, 25)
  assert.equal(progress.chapterTotals.authentication.total, 25)
})