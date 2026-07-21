import test from 'node:test'
import assert from 'node:assert/strict'
import { labs, finalProject, totalLabExercises } from '../src/data/course.js'
import { courseGuides } from '../src/data/course-guides.js'
import { validateCourseGuides } from '../src/guide-validator.js'

test('provides a valid guide for all 25 exercises and the Final Project', () => {
  assert.equal(totalLabExercises, 25)
  assert.equal(Object.keys(courseGuides).length, 26)
  assert.deepEqual(validateCourseGuides(labs, finalProject, courseGuides), [])
})

test('uses detailed progression by lab', () => {
  for (const lab of labs) {
    for (const exercise of lab.exercises) {
      const guide = courseGuides[exercise.id]
      assert.equal(guide.mode, exercise.example ? 'walkthrough' : 'practice')
      if (lab.number <= 2) assert.ok(guide.steps.length >= 5)
      if (lab.number >= 4) assert.ok(guide.steps.length <= 5)
    }
  }
  assert.ok(courseGuides['final-project'].steps.length >= 6)
})

test('keeps every official solution passing its test cases', () => {
  const activities = [...labs.flatMap((lab) => lab.exercises), finalProject]
  for (const activity of activities) {
    const solutionFunction = new Function(
      `${activity.solution}; return ${activity.functionName};`,
    )()
    for (const testCase of activity.tests) {
      const actual = solutionFunction(...structuredClone(testCase.args))
      assert.deepEqual(actual, testCase.expected, `${activity.id}: ${testCase.label}`)
    }
  }
})
