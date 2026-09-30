import test from 'node:test'
import assert from 'node:assert/strict'

import { finalProject, labs } from '../src/data/course.js'
import { curriculumV3 } from '../src/data/curriculum-v3/index.js'
import {
  createV3IslandProgress,
  resolveV3ConceptLocation,
  v3Islands,
} from '../src/data/curriculum-v3/island-course.js'
import { createProgressModel } from '../src/progress.js'
import { createV3Progress } from '../src/progress-v3.js'

test('maps the five v3 chapters onto the five existing islands', () => {
  assert.equal(v3Islands.length, 5)
  assert.deepEqual(
    v3Islands.map((island) => island.id),
    labs.map((island) => island.id),
  )
  assert.deepEqual(
    v3Islands.map((island) => island.chapterId),
    curriculumV3.chapters.map((chapter) => chapter.id),
  )

  for (const island of v3Islands) {
    assert.equal(island.concepts.length, 5)
    assert.equal(island.exercises.length, 25)
    assert.deepEqual(
      island.exercises,
      island.concepts.flatMap((concept) => concept.exercises),
    )
  }
})

test('merges v3 lab progress with existing quiz and Final Boss progress', () => {
  const firstExercise = v3Islands[0].exercises[0]
  const v3Progress = createV3Progress(curriculumV3, [firstExercise.id])
  const quizProgress = createProgressModel({
    completedLabs: [finalProject.id],
    correctQuizQuestions: ['input-quiz-1'],
    quizBestScores: { 'untrusted-input': 1 },
  })

  const progress = createV3IslandProgress(v3Progress, quizProgress)

  assert.equal(progress.completed.has(firstExercise.id), true)
  assert.equal(progress.completed.has(finalProject.id), true)
  assert.equal(progress.correctQuizQuestionSet.has('input-quiz-1'), true)
  assert.equal(progress.quizBestScores['untrusted-input'], 1)
  assert.equal(progress.cleared, 2)
  assert.equal(progress.total, 126)
  assert.equal(progress.xp, 610)
})

test('resolves known concept links to their island and rejects unknown IDs', () => {
  assert.deepEqual(resolveV3ConceptLocation('?concept=rate-limiting'), {
    conceptId: 'rate-limiting',
    islandIndex: 1,
  })
  assert.deepEqual(resolveV3ConceptLocation('?concept=csrf&source=bookmark'), {
    conceptId: 'csrf',
    islandIndex: 3,
  })
  assert.equal(resolveV3ConceptLocation('?concept=not-real'), null)
  assert.equal(resolveV3ConceptLocation(''), null)
})
