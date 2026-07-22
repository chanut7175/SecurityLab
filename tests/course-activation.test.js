import test from 'node:test'
import assert from 'node:assert/strict'

import { finalProject, labs, totalLabExercises } from '../src/data/course.js'
import { courseGuides } from '../src/data/course-guides.js'
import { validateCourse } from '../src/data/course-schema.js'
import { validateCourseGuides } from '../src/guide-validator.js'

test('activates the five redesigned island modules in the approved order', () => {
  assert.deepEqual(labs.map((lab) => lab.id), [
    'untrusted-input',
    'authentication',
    'access-control',
    'session-security',
    'secure-configuration',
  ])
  assert.equal(totalLabExercises, 25)
  assert.equal(labs.flatMap((lab) => lab.quiz).length, 25)
  assert.deepEqual(validateCourse(labs), [])
})

test('uses embedded guides for all redesigned Labs and preserves Final guide', () => {
  assert.equal(Object.keys(courseGuides).length, 26)
  assert.deepEqual(validateCourseGuides(labs, finalProject, courseGuides), [])
  for (const lab of labs) {
    for (const exercise of lab.exercises) {
      assert.equal(courseGuides[exercise.id], exercise.guide)
    }
  }
})
