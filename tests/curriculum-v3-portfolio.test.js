import test from 'node:test'
import assert from 'node:assert/strict'

import {
  CURRICULUM_V3_CHAPTERS,
  getV3Concept,
  getV3Exercise,
  rateLimitingConcept,
} from '../src/data/curriculum-v3/index.js'
import { validateV3Curriculum } from '../src/data/curriculum-v3/schema.js'

function syntheticExercise(source, chapterId, conceptId, exerciseIndex) {
  return {
    ...structuredClone(source),
    id: `${conceptId}-exercise-${exerciseIndex + 1}`,
    chapterId,
    conceptId,
    trustBoundary: 'Backend',
    relatedTerms: ['Deny by Default'],
    guidance: {
      hints: ['Check the trusted policy.', 'Compare the next value with the limit.'],
      strategy: 'Keep the decision on the Backend.',
      solutionExplanation: 'The secure expression enforces the declared limit.',
    },
    simulation: {
      ...structuredClone(source.simulation),
      previewFamily: 'form-database',
      actions: source.simulation.supportedActions.map((id) => ({
        id,
        label: id,
      })),
    },
  }
}

function syntheticConcept(chapterId, conceptIndex) {
  const id = `${chapterId}-concept-${conceptIndex + 1}`
  return {
    ...structuredClone(rateLimitingConcept),
    id,
    chapterId,
    exercises: rateLimitingConcept.exercises.map((exercise, exerciseIndex) => (
      syntheticExercise(exercise, chapterId, id, exerciseIndex)
    )),
  }
}

const syntheticCurriculum = {
  version: 3,
  chapters: [
    ['untrusted-input', 'Untrusted Input & Injection'],
    ['authentication', 'Authentication'],
    ['authorization', 'Authorization & Access Control'],
    ['session-integrity', 'Session & Request Integrity'],
    ['secure-delivery', 'Data Protection & Secure Delivery'],
  ].map(([id, title]) => ({
    id,
    title,
    concepts: Array.from({ length: 5 }, (_, index) => syntheticConcept(id, index)),
  })),
}

test('declares the five canonical curriculum chapters', () => {
  assert.equal(CURRICULUM_V3_CHAPTERS.length, 5)
  assert.deepEqual(
    CURRICULUM_V3_CHAPTERS.map((chapter) => chapter.id),
    syntheticCurriculum.chapters.map((chapter) => chapter.id),
  )
})

test('validates a complete synthetic 5 by 5 by 5 portfolio', () => {
  assert.deepEqual(validateV3Curriculum(syntheticCurriculum), [])
})

test('indexes the implemented pilot concept and exercise', () => {
  assert.equal(getV3Concept('rate-limiting').id, 'rate-limiting')
  assert.equal(
    getV3Exercise('rate-1-customer-login').conceptId,
    'rate-limiting',
  )
})

test('rejects duplicate IDs and incomplete portfolio counts', () => {
  const broken = structuredClone(syntheticCurriculum)
  broken.chapters[0].concepts[1].id = broken.chapters[0].concepts[0].id
  broken.chapters[1].concepts.pop()

  const errors = validateV3Curriculum(broken)
  assert.ok(errors.some((error) => error.includes('duplicate concept id')))
  assert.ok(errors.some((error) => error.includes('exactly 5 concepts')))
})
