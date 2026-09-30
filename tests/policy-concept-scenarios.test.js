import test from 'node:test'
import assert from 'node:assert/strict'
import { createPolicyConcept } from '../src/data/curriculum-v3/policy-concept.js'
import { validateV3Concept } from '../src/data/curriculum-v3/schema.js'
import { executeLabCompile } from '../src/lab-runtime/lab-runtime-engine.js'

function policy(index) {
  const field = `score${index}`
  const threshold = index * 10
  const requirementId = `minimum-${index}`
  return {
    id: `scenario-${index}`,
    context: `Scenario ${index}`,
    story: `ตรวจ ${field} ให้มีค่าตั้งแต่ ${threshold}`,
    fields: [{ name: field, type: 'number' }],
    secureExpression: `Number.isInteger(input.${field}) && input.${field} >= ${threshold}`,
    requirements: [{
      id: requirementId,
      text: `${field} ต้องเป็นจำนวนเต็มและมีค่าตั้งแต่ ${threshold}`,
    }],
    cases: [
      {
        id: `valid-${index}`,
        label: 'ค่าปกติที่ถูกต้อง',
        kind: 'normal-valid',
        input: { [field]: threshold + 1 },
        expectedAllowed: true,
        covers: [requirementId],
        previewRole: 'valid',
      },
      {
        id: `boundary-${index}`,
        label: 'ค่าที่ขอบเขต',
        kind: 'boundary-equal',
        input: { [field]: threshold },
        expectedAllowed: true,
        covers: [requirementId],
      },
      {
        id: `below-${index}`,
        label: 'ค่าต่ำกว่าขอบเขต',
        kind: 'boundary-below',
        input: { [field]: threshold - 1 },
        expectedAllowed: false,
        covers: [requirementId],
        previewRole: 'denied',
      },
      {
        id: `wrong-type-${index}`,
        label: 'ชนิดข้อมูลผิด',
        kind: 'wrong-type',
        input: { [field]: String(threshold) },
        expectedAllowed: false,
        covers: [requirementId],
      },
      {
        id: `missing-${index}`,
        label: 'ไม่มี field',
        kind: 'missing-field',
        input: {},
        expectedAllowed: false,
        covers: [requirementId],
      },
      {
        id: `bypass-${index}`,
        label: 'ค่าพยายาม bypass',
        kind: 'policy-bypass',
        input: { [field]: Number.POSITIVE_INFINITY },
        expectedAllowed: false,
        covers: [requirementId],
      },
    ],
  }
}

const concept = createPolicyConcept({
  id: 'scenario-policy-sample',
  chapterId: 'authentication',
  title: 'Scenario Policy Sample',
  functionBase: 'checkScenarioPolicy',
  previewFamily: 'form-database',
  terms: ['Policy'],
  threat: 'Bypass',
  protectedAsset: 'Mock record',
  decision: 'ตรวจค่าตาม policy ของแต่ละสถานการณ์',
  boundary: 'Backend',
  scenarios: [1, 2, 3, 4, 5].map(policy),
})

function compile(exercise, source) {
  return executeLabCompile({
    files: { backend: { source } },
    entrypoint: exercise.entrypoints.backend,
    behaviorTests: exercise.behaviorTests,
    securityTests: exercise.securityTests,
  })
}

test('generates each exercise from its own scenario policy', () => {
  assert.deepEqual(validateV3Concept(concept), [])
  assert.equal(concept.exercises.length, 5)

  concept.exercises.forEach((exercise, index) => {
    assert.equal(exercise.scenarioPolicy.id, `scenario-${index + 1}`)
    assert.equal(exercise.behaviorTests.length, 2)
    assert.equal(exercise.securityTests.length, 4)
    assert.match(exercise.rules.join(' '), new RegExp(`score${index + 1}`))
    assert.deepEqual(
      exercise.simulation.actions.map((action) => action.request),
      [
        { [`score${index + 1}`]: (index + 1) * 10 + 1 },
        { [`score${index + 1}`]: (index + 1) * 10 - 1 },
      ],
    )
  })
})

test('keeps starters runnable but requires every declared case for a secure solution', () => {
  for (const exercise of concept.exercises.slice(1)) {
    const starter = compile(exercise, exercise.files.backend.source)
    assert.equal(starter.accepted, true)
    assert.equal(starter.secure, false)
  }

  for (const exercise of concept.exercises) {
    const solution = compile(exercise, exercise.officialSolution.backend)
    assert.equal(solution.accepted, true)
    assert.equal(solution.behaviorPassed, true)
    assert.equal(solution.secure, true)
  }
})
