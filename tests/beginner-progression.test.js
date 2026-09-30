import test from 'node:test'
import assert from 'node:assert/strict'

import { beginnerLessons } from '../src/beginner/course.js'
import { getCourseRoute } from '../src/beginner/progression.js'

test('a new learner starts with only the first stage unlocked', () => {
  const route = getCourseRoute(beginnerLessons, [], beginnerLessons[7].id)
  assert.deepEqual([...route.unlockedIds], [beginnerLessons[0].id])
  assert.equal(route.activeLessonId, beginnerLessons[0].id)
  assert.equal(route.recommendedLessonId, beginnerLessons[0].id)
})

test('passing a stage unlocks the next while completed stages stay replayable', () => {
  const route = getCourseRoute(beginnerLessons, [beginnerLessons[0].id], beginnerLessons[0].id)
  assert.deepEqual([...route.unlockedIds], [beginnerLessons[0].id, beginnerLessons[1].id])
  assert.equal(route.activeLessonId, beginnerLessons[0].id)
  assert.equal(route.recommendedLessonId, beginnerLessons[1].id)
})

test('existing out-of-order progress is preserved when the game path is introduced', () => {
  const route = getCourseRoute(beginnerLessons, [beginnerLessons[4].id], beginnerLessons[4].id)
  assert.equal(route.unlockedIds.has(beginnerLessons[4].id), true)
  assert.equal(route.unlockedIds.has(beginnerLessons[5].id), true)
  assert.equal(route.unlockedIds.has(beginnerLessons[6].id), false)
  assert.equal(route.activeLessonId, beginnerLessons[4].id)
})

test('finishing every stage leaves the full course open', () => {
  const route = getCourseRoute(beginnerLessons, beginnerLessons.map((lesson) => lesson.id), beginnerLessons[14].id)
  assert.equal(route.unlockedIds.size, beginnerLessons.length)
  assert.equal(route.recommendedLessonId, null)
})
