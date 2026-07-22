import test from 'node:test'
import assert from 'node:assert/strict'

import { finalProject, labs } from '../src/data/course.js'
import { labIds, quizQuestionIds } from '../src/data/islands/index.js'
import {
  canonicalizeProgress,
  completeFinal,
  completeLab,
  createEmptyProgress,
  createProgressModel,
  readProgress,
  recordCorrectQuizAnswer,
  writeProgress,
} from '../src/progress.js'

test('awards every Quiz question, Lab, and Final exactly once', () => {
  let progress = createEmptyProgress()
  progress = recordCorrectQuizAnswer(progress, quizQuestionIds[0], labs[0].id)
  progress = recordCorrectQuizAnswer(progress, quizQuestionIds[0], labs[0].id)
  progress = completeLab(progress, labIds[0])
  progress = completeLab(progress, labIds[0])

  assert.equal(createProgressModel(progress).xp, 110)

  const complete = canonicalizeProgress({
    version: 2,
    completedLabs: [...labIds, finalProject.id, finalProject.id],
    correctQuizQuestions: [...quizQuestionIds, quizQuestionIds[0]],
    quizBestScores: Object.fromEntries(labs.map((island) => [island.id, 5])),
  })
  assert.equal(createProgressModel(complete).xp, 3250)
})

test('rejects unknown IDs and keeps Final completion separate from Lab completion', () => {
  let progress = completeLab(createEmptyProgress(), 'unknown-lab')
  progress = completeLab(progress, finalProject.id)
  progress = recordCorrectQuizAnswer(progress, 'unknown-quiz', labs[0].id)
  assert.deepEqual(progress, createEmptyProgress())

  progress = completeFinal(progress)
  assert.deepEqual(progress.completedLabs, [finalProject.id])
})

test('persists canonical v2 progress and survives malformed storage', () => {
  let stored
  const storage = {
    getItem: () => stored ?? null,
    setItem: (_key, value) => { stored = value },
  }
  const progress = recordCorrectQuizAnswer(
    completeLab(createEmptyProgress(), labIds[0]),
    quizQuestionIds[0],
    labs[0].id,
  )

  assert.equal(writeProgress(progress, storage), true)
  assert.deepEqual(readProgress(storage), progress)
  stored = '{broken'
  assert.deepEqual(readProgress(storage), createEmptyProgress())
})

