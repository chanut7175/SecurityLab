import test from 'node:test'
import assert from 'node:assert/strict'

import {
  EXERCISE_STAGES,
  validateV3Concept,
  validateV3Exercise,
} from '../src/data/curriculum-v3/schema.js'

const secureBackend = `function handleAttempt(record, request, now, policy) {
  // WHAT: ตรวจจำนวนครั้งที่ Backend
  // WHY: Client เปลี่ยนจำนวนครั้งเองได้
  // TRY: เปลี่ยน shouldLock เป็น false แล้วลองซ้ำ
  const failures = record.failures + 1
  const shouldLock = failures >= policy.maxFailures
  return { failures, lockedUntil: shouldLock ? now + policy.lockMs : 0 }
}`

function validExercise(stage = 'worked-example') {
  return {
    id: `rate-${stage}`,
    chapterId: 'authentication',
    conceptId: 'rate-limiting',
    stage,
    title: 'จำกัดการลอง Login',
    story: 'ระบบจำลองตรวจการ Login ซ้ำ',
    securityDecision: 'Backend ล็อก identity เมื่อพยายามเกินกำหนด',
    protectedAsset: 'Account',
    threat: 'Brute Force',
    trustBoundary: 'Backend',
    relatedTerms: ['Rate Limiting'],
    learnerContract: {
      functionSignature: 'function handleAttempt(record, request, now, policy)',
      returnShape: '{ allowed: boolean }',
      inputs: [{ path: 'request.credentialsValid', type: 'boolean', required: true, description: 'ผลตรวจข้อมูลเข้าสู่ระบบ' }],
      normalization: [],
      rules: ['ล็อกเมื่อถึงขีดจำกัด'],
      acceptedExample: { credentialsValid: true },
      rejectedExample: { credentialsValid: false },
    },
    guidance: {
      hints: ['Check the Backend counter.', 'Compare it with the limit.'],
      strategy: 'Keep the decision on the Backend.',
      solutionExplanation: 'The threshold comparison enforces the policy.',
    },
    rules: ['นับที่ Backend', 'ใช้ trusted time'],
    files: {
      frontend: { language: 'javascript', source: 'function submitLogin() {}', editable: false },
      backend: { language: 'javascript', source: secureBackend, editable: true },
    },
    entrypoints: { backend: 'handleAttempt' },
    mockDatabase: {
      schema: { attempts: ['identity', 'failures', 'lockedUntil'] },
      seed: { attempts: [{ identity: 'learner@example.test', failures: 0, lockedUntil: 0 }] },
    },
    simulation: {
      adapter: 'rate-limiting',
      previewFamily: 'form-database',
      actions: [
        { id: 'LOGIN_FAILURE', label: 'Login failed' },
        { id: 'LOGIN_SUCCESS', label: 'Login succeeds' },
        { id: 'ADVANCE_TIME', label: 'Advance time' },
      ],
      scenario: { identity: 'learner@example.test', now: 1000 },
      supportedActions: ['LOGIN_FAILURE', 'LOGIN_SUCCESS', 'ADVANCE_TIME'],
    },
    behaviorTests: [{ id: 'count', label: 'นับความล้มเหลว', args: [], expected: {} }],
    securityTests: [{ id: 'lock', label: 'ล็อกเมื่อถึง limit', args: [], expected: {} }],
    experimentPrompts: ['ลองปิด shouldLock'],
    officialSolution: { frontend: 'function submitLogin() {}', backend: secureBackend },
  }
}

test('declares the five ordered exercise stages', () => {
  assert.deepEqual(EXERCISE_STAGES, [
    'worked-example',
    'guided-copy',
    'reduced-guidance',
    'edge-cases',
    'independent-adaptation',
  ])
})

test('accepts a complete worked example and a five-exercise concept', () => {
  const exercises = EXERCISE_STAGES.map(validExercise)
  assert.deepEqual(validateV3Exercise(exercises[0]), [])
  assert.deepEqual(validateV3Concept({
    id: 'rate-limiting',
    chapterId: 'authentication',
    simulationAdapter: 'rate-limiting',
    exercises,
  }), [])
})

test('requires two files, one editable decision layer, mock data, actions, and split tests', () => {
  const broken = validExercise()
  broken.files.frontend = null
  broken.files.backend.editable = false
  broken.mockDatabase.seed = null
  broken.simulation.supportedActions = []
  broken.securityTests = []

  const errors = validateV3Exercise(broken)
  assert.ok(errors.some((error) => error.includes('files.frontend')))
  assert.ok(errors.some((error) => error.includes('editable')))
  assert.ok(errors.some((error) => error.includes('mockDatabase.seed')))
  assert.ok(errors.some((error) => error.includes('supportedActions')))
  assert.ok(errors.some((error) => error.includes('securityTests')))
})

test('requires WHAT WHY TRY only on a worked example', () => {
  const broken = validExercise()
  broken.files.backend.source = 'function handleAttempt() { return true }'
  const errors = validateV3Exercise(broken)
  assert.ok(errors.some((error) => error.includes('WHAT')))
  assert.ok(errors.some((error) => error.includes('WHY')))
  assert.ok(errors.some((error) => error.includes('TRY')))

  const practice = validExercise('guided-copy')
  practice.files.backend.source = 'function handleAttempt() { return true }'
  assert.deepEqual(validateV3Exercise(practice), [])
})

test('rejects duplicate stages and a concept with fewer than five exercises', () => {
  const concept = {
    id: 'rate-limiting',
    chapterId: 'authentication',
    simulationAdapter: 'rate-limiting',
    exercises: [validExercise(), validExercise()],
  }
  const errors = validateV3Concept(concept)
  assert.ok(errors.some((error) => error.includes('exactly 5 exercises')))
  assert.ok(errors.some((error) => error.includes('unique stage')))
})

test('validates a supplied scenario policy through the exercise schema', () => {
  const exercise = validExercise('guided-copy')
  exercise.scenarioPolicy = {
    id: '',
    fields: [],
    requirements: [],
    cases: [],
  }
  const errors = validateV3Exercise(exercise)
  assert.ok(errors.some((error) => error.includes('scenario policy id is required')))
  assert.ok(errors.some((error) => error.includes('at least 2 accepted cases')))
})
