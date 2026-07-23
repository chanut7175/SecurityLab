import test from 'node:test'
import assert from 'node:assert/strict'

import { glossary, labs } from '../src/data/course.js'
import { createExerciseIndex, resolveRelatedLab } from '../src/data/glossary-navigation.js'

test('resolves an internal exercise ID to the exact mission and derives its label', () => {
  const exerciseIndex = createExerciseIndex(labs)
  const target = resolveRelatedLab('config-2-error', exerciseIndex)

  assert.ok(target)
  assert.equal(labs[target.labIndex].exercises[target.exerciseIndex].id, 'config-2-error')
  assert.equal(
    target.label,
    `Lab ${labs[target.labIndex].number} · Mission ${target.exerciseIndex + 1} — ${labs[target.labIndex].exercises[target.exerciseIndex].title}`,
  )
  assert.equal(resolveRelatedLab('missing-exercise', exerciseIndex), null)
})

test('derives a renamed mission label without changing the glossary entry', () => {
  const fixtureLabs = [{
    number: 5,
    exercises: [{ id: 'config-2-error', title: 'ชื่อ Mission ใหม่' }],
  }]
  const glossaryEntry = { relatedLabs: ['config-2-error'] }
  const target = resolveRelatedLab(glossaryEntry.relatedLabs[0], createExerciseIndex(fixtureLabs))

  assert.equal(target.label, 'Lab 5 · Mission 1 — ชื่อ Mission ใหม่')
  assert.deepEqual(glossaryEntry, { relatedLabs: ['config-2-error'] })
})

test('every Glossary Related Lab points to a real mission with a metadata-derived label', () => {
  const exerciseIndex = createExerciseIndex(labs)

  glossary.forEach((entry) => {
    entry.relatedLabs.forEach((exerciseId) => {
      const target = resolveRelatedLab(exerciseId, exerciseIndex)

      assert.ok(target, `${entry.term}: ${exerciseId}`)
      const mission = labs[target.labIndex].exercises[target.exerciseIndex]
      assert.equal(mission.id, exerciseId)
      assert.equal(
        target.label,
        `Lab ${labs[target.labIndex].number} · Mission ${target.exerciseIndex + 1} — ${mission.title}`,
      )
    })
  })
})
