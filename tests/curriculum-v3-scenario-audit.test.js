import test from 'node:test'
import assert from 'node:assert/strict'

import { curriculumV3 } from '../src/data/curriculum-v3/index.js'
import {
  partitionScenarioCases,
  scenarioPolicySignature,
  validateScenarioPolicy,
} from '../src/data/curriculum-v3/scenario-policy.js'

test('every policy-driven V3 exercise has a complete Scenario Policy and six executable cases', () => {
  const exercises = curriculumV3.chapters.flatMap((chapter) => (
    chapter.concepts.flatMap((concept) => concept.exercises)
  ))
  const policyExercises = exercises.filter((exercise) => exercise.scenarioPolicy)
  assert.equal(policyExercises.length, 120)
  for (const exercise of policyExercises) {
    assert.deepEqual(validateScenarioPolicy(exercise.scenarioPolicy), [], exercise.id)
    const { accepted, rejected } = partitionScenarioCases(exercise.scenarioPolicy)
    assert.ok(accepted.length >= 2, `${exercise.id} requires accepted cases`)
    assert.ok(rejected.length >= 4, `${exercise.id} requires rejected cases`)
    assert.equal(exercise.behaviorTests.length, accepted.length, `${exercise.id} maps accepted cases`)
    assert.equal(exercise.securityTests.length, rejected.length, `${exercise.id} maps rejected cases`)
  }
})

test('policy-driven concepts have distinct scenario signatures', () => {
  for (const chapter of curriculumV3.chapters) {
    for (const concept of chapter.concepts) {
      const policyExercises = concept.exercises.filter((exercise) => exercise.scenarioPolicy)
      if (policyExercises.length === 0) continue
      const signatures = policyExercises.map((exercise) => (
        JSON.stringify(scenarioPolicySignature(exercise.scenarioPolicy))
      ))
      assert.equal(new Set(signatures).size, 5, concept.id)
    }
  }
})
