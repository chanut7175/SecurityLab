import test from 'node:test'
import assert from 'node:assert/strict'

import { createV3Concept } from '../src/data/curriculum-v3/create-concept.js'
import { EXERCISE_STAGES, validateV3Concept } from '../src/data/curriculum-v3/schema.js'
import { rateLimitingConcept } from '../src/data/curriculum-v3/index.js'

function makeConcept() {
  const scenarios = rateLimitingConcept.exercises.map((exercise, index) => ({
    id: `factory-${index + 1}`,
    exercise,
    fixture: { identity: `factory-${index + 1}` },
  }))
  const concept = createV3Concept({
    id: 'factory-concept',
    chapterId: 'authentication',
    title: 'Factory Concept',
    simulationAdapter: 'rate-limiting',
    scenarios,
    createExercise({ scenario, stage }) {
      const exercise = structuredClone(scenario.exercise)
      return {
        ...exercise,
        id: scenario.id,
        stage,
        mockDatabase: {
          ...exercise.mockDatabase,
          seed: { attempts: [{ ...scenario.fixture, failures: 0, lockedUntil: 0 }] },
        },
      }
    },
  })
  return { concept, scenarios }
}

test('creates one isolated exercise for each ordered learning stage', () => {
  const { concept, scenarios } = makeConcept()
  assert.deepEqual(concept.exercises.map((exercise) => exercise.stage), EXERCISE_STAGES)
  assert.equal(concept.exercises.length, 5)
  assert.deepEqual(validateV3Concept(concept), [])

  scenarios[0].fixture.identity = 'changed-after-build'
  assert.equal(concept.exercises[0].mockDatabase.seed.attempts[0].identity, 'factory-1')
})

test('normalizes concept and exercise ownership fields', () => {
  const { concept } = makeConcept()
  assert.equal(concept.id, 'factory-concept')
  assert.equal(concept.chapterId, 'authentication')
  assert.ok(concept.exercises.every((exercise) => exercise.conceptId === concept.id))
  assert.ok(concept.exercises.every((exercise) => exercise.chapterId === concept.chapterId))
})

test('rejects a scenario count other than five', () => {
  assert.throws(() => createV3Concept({
    id: 'broken',
    chapterId: 'authentication',
    title: 'Broken',
    simulationAdapter: 'generic',
    scenarios: [{}],
    createExercise() { return {} },
  }), /exactly five scenarios/)
})
