import test from 'node:test'
import assert from 'node:assert/strict'
import { labs } from '../src/data/course.js'
import { buildGoalCompanionTasks } from '../src/goal-companion-tasks.js'

test('builds complete progressive Coach guidance for all 25 Missions', () => {
  const exercises = labs.flatMap((island) => island.exercises)
  assert.equal(exercises.length, 25)

  for (const exercise of exercises) {
    const tasks = buildGoalCompanionTasks(exercise)
    assert.equal(tasks.length, exercise.editableRegions.length, `${exercise.id}: task count`)
    assert.deepEqual(
      tasks.map((task) => task.id),
      exercise.editableRegions.map((region) => region.id),
      `${exercise.id}: stable edit IDs`,
    )
    assert.deepEqual(
      tasks.map((task) => task.number),
      tasks.map((_, index) => index + 1),
      `${exercise.id}: visible task numbering`,
    )
    assert.ok(tasks.every((task) => task.securityRole), `${exercise.id}: Security roles`)
    assert.ok(tasks.every((task) => task.unsafeCode), `${exercise.id}: unsafe Starter examples`)
    assert.ok(tasks.every((task) => task.prompt), `${exercise.id}: learner prompts`)
    assert.ok(
      tasks.every((task) => task.guidanceLevel === exercise.progressionLevel),
      `${exercise.id}: progression presentation`,
    )
  }
})

test('keeps exact Guided through Independent progression on every island', () => {
  const expected = ['guided', 'supported', 'applied', 'combined', 'independent']

  for (const island of labs) {
    assert.deepEqual(
      island.exercises.map((exercise) => exercise.progressionLevel),
      expected,
      `${island.id}: progression`,
    )
  }
})
