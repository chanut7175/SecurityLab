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
test('uses Thai labels for every learner-facing runner test', () => {
  const activities = [...labs.flatMap((lab) => lab.exercises), finalProject]

  for (const activity of activities) {
    for (const testCase of activity.tests) {
      assert.match(testCase.label, /[\u0E00-\u0E7F]/, `${activity.id}: ${testCase.label}`)
    }
  }
})

test('keeps the Final starter operationally aligned with its seven guide steps', () => {
  const todoNumbers = [...finalProject.starterCode.matchAll(/TODO (\d+):/g)].map((match) => Number(match[1]))
  const beforeFirstTodo = finalProject.starterCode.slice(0, finalProject.starterCode.indexOf('// TODO 1:'))

  assert.deepEqual(todoNumbers, [1, 2, 3, 4, 5, 6, 7])
  assert.equal(courseGuides['final-project'].steps.length, 7)
  assert.equal(finalProject.tests.length, 7)
  assert.doesNotMatch(beforeFirstTodo, /const\s*\{\s*session,\s*now,\s*user,\s*document,\s*action\s*\}\s*=\s*request/)
  assert.match(courseGuides['final-project'].steps[0].syntax, /const\s*\{\s*session,\s*now,\s*user,\s*document,\s*action\s*\}\s*=\s*request/)
})