# Full-stack Lab Rate Limiting Pilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the reusable Full-stack Lab foundation and deliver five complete Rate Limiting exercises as the first end-to-end concept slice.

**Architecture:** Keep the current course as the default while exposing the new slice at `?curriculum=v3&concept=rate-limiting`. New curriculum data, runtime, session state, and UI live in isolated modules. `BrowserWorkerRuntime` compiles syntax-valid learner code into an Active Build even when security tests fail, then dispatches interactive Login actions against an isolated in-memory Mock DB.

**Tech Stack:** React 18, JavaScript ES modules, Vite 6, CodeMirror 6, Node test runner, Web Worker, existing pixel CSS tokens.

## Global Constraints

- Do not run `git add`, `git commit`, or `git push`; the user will review and commit all code.
- Never stage or modify `SKILL.md` or the existing dirty design document.
- The current 25-exercise course remains the default during this phase.
- The preview route is exactly `?curriculum=v3&concept=rate-limiting`.
- Both Frontend and Backend tabs are always visible; the pilot Frontend is read-only and Backend is editable.
- Syntax-valid insecure code must become the Active Build and drive the App Preview.
- Syntax-invalid, forbidden, and timed-out candidates must leave the previous Active Build active.
- Every database record, credential result, identity, and timestamp is fictional fixture data.
- No external database, network request, DOM execution, browser storage access from learner code, or server-side learner-code evaluation.
- Exercise 1 starts secure, remains editable, contains `WHAT`, `WHY`, and `TRY`, and can be reset to the passing reference.
- Exercises 2–5 use the same `handleAttempt(record, request, now, policy)` decision shape with progressively less guidance.
- Existing typography floors, theme behavior, reduced motion, and the 390×844 no-overflow contract remain in force.
- Every task ends with verification and a diff review checkpoint, never a commit.

---

### Task 1: Define and validate the v3 curriculum contract

**Files:**
- Create: `src/data/curriculum-v3/schema.js`
- Create: `tests/curriculum-v3-schema.test.js`

**Interfaces:**
- Produces: `EXERCISE_STAGES`, `validateV3Exercise(exercise)`, and `validateV3Concept(concept)`.
- Consumes: plain JavaScript curriculum objects only.

- [ ] **Step 1: Write the failing schema tests**

Create `tests/curriculum-v3-schema.test.js`:

```js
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
```

- [ ] **Step 2: Run the test and confirm the missing module failure**

Run:

```powershell
node --test tests/curriculum-v3-schema.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/data/curriculum-v3/schema.js`.

- [ ] **Step 3: Implement the schema validator**

Create `src/data/curriculum-v3/schema.js`:

```js
export const EXERCISE_STAGES = Object.freeze([
  'worked-example',
  'guided-copy',
  'reduced-guidance',
  'edge-cases',
  'independent-adaptation',
])

const text = (value) => typeof value === 'string' && value.trim().length > 0
const object = (value) => value && typeof value === 'object' && !Array.isArray(value)

export function validateV3Exercise(exercise) {
  const errors = []
  if (!object(exercise)) return ['exercise must be an object']

  for (const key of [
    'id',
    'chapterId',
    'conceptId',
    'stage',
    'title',
    'story',
    'securityDecision',
    'protectedAsset',
    'threat',
  ]) {
    if (!text(exercise[key])) errors.push(`${key} is required`)
  }
  if (!EXERCISE_STAGES.includes(exercise.stage)) errors.push('stage must be supported')
  if (!Array.isArray(exercise.rules) || exercise.rules.length < 2) errors.push('rules requires at least 2 items')

  for (const layer of ['frontend', 'backend']) {
    const file = exercise.files?.[layer]
    if (!object(file) || file.language !== 'javascript' || !text(file.source) || typeof file.editable !== 'boolean') {
      errors.push(`files.${layer} requires javascript source and editable`)
    }
  }
  const editableCount = ['frontend', 'backend'].filter((layer) => exercise.files?.[layer]?.editable).length
  if (editableCount < 1) errors.push('at least one file must be editable')
  if (!text(exercise.entrypoints?.backend)) errors.push('entrypoints.backend is required')
  if (!object(exercise.mockDatabase?.schema)) errors.push('mockDatabase.schema is required')
  if (!object(exercise.mockDatabase?.seed)) errors.push('mockDatabase.seed is required')
  if (!text(exercise.simulation?.adapter)) errors.push('simulation.adapter is required')
  if (!object(exercise.simulation?.scenario)) errors.push('simulation.scenario is required')
  if (!Array.isArray(exercise.simulation?.supportedActions) || exercise.simulation.supportedActions.length === 0) {
    errors.push('simulation.supportedActions requires at least one action')
  }
  if (!Array.isArray(exercise.behaviorTests) || exercise.behaviorTests.length === 0) {
    errors.push('behaviorTests requires at least one test')
  }
  if (!Array.isArray(exercise.securityTests) || exercise.securityTests.length === 0) {
    errors.push('securityTests requires at least one test')
  }
  if (!object(exercise.officialSolution) || !text(exercise.officialSolution.frontend) || !text(exercise.officialSolution.backend)) {
    errors.push('officialSolution requires frontend and backend source')
  }

  if (exercise.stage === 'worked-example') {
    for (const marker of ['WHAT:', 'WHY:', 'TRY:']) {
      if (!exercise.files?.backend?.source?.includes(marker) && !exercise.files?.frontend?.source?.includes(marker)) {
        errors.push(`worked example requires ${marker.replace(':', '')}`)
      }
    }
  }
  return errors
}

export function validateV3Concept(concept) {
  const errors = []
  if (!object(concept)) return ['concept must be an object']
  if (!text(concept.id)) errors.push('concept.id is required')
  if (!text(concept.chapterId)) errors.push('concept.chapterId is required')
  if (!text(concept.simulationAdapter)) errors.push('concept.simulationAdapter is required')
  if (!Array.isArray(concept.exercises) || concept.exercises.length !== 5) {
    errors.push('concept requires exactly 5 exercises')
  }
  const stages = (concept.exercises ?? []).map((exercise) => exercise?.stage)
  if (new Set(stages).size !== stages.length) errors.push('concept requires a unique stage per exercise')
  if (EXERCISE_STAGES.some((stage) => !stages.includes(stage))) {
    errors.push('concept must include every ordered stage')
  }
  for (const exercise of concept.exercises ?? []) {
    for (const error of validateV3Exercise(exercise)) errors.push(`${exercise?.id ?? 'exercise'}: ${error}`)
    if (exercise?.conceptId !== concept.id) errors.push(`${exercise?.id}: conceptId must match concept`)
  }
  return errors
}
```

- [ ] **Step 4: Run the schema tests**

Run:

```powershell
node --test tests/curriculum-v3-schema.test.js
```

Expected: 5 tests pass.

- [ ] **Step 5: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/data/curriculum-v3/schema.js tests/curriculum-v3-schema.test.js
git status --short
```

Expected: no whitespace errors; only the two task files plus pre-existing user changes appear.

---

### Task 2: Author the five Rate Limiting exercises

**Files:**
- Create: `src/data/curriculum-v3/chapters/authentication/rate-limiting.js`
- Create: `src/data/curriculum-v3/index.js`
- Create: `tests/rate-limiting-curriculum.test.js`

**Interfaces:**
- Consumes: `validateV3Concept(concept)`.
- Produces: `rateLimitingConcept` and `v3PilotConcepts`.
- The Backend entrypoint signature is `(record, request, now, policy)`.

- [ ] **Step 1: Write curriculum contract tests**

Create `tests/rate-limiting-curriculum.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'

import { executeLabCompile } from '../src/lab-runtime/lab-runtime-engine.js'
import { validateV3Concept } from '../src/data/curriculum-v3/schema.js'
import { rateLimitingConcept } from '../src/data/curriculum-v3/chapters/authentication/rate-limiting.js'

test('defines a valid five-stage Rate Limiting concept', () => {
  assert.deepEqual(validateV3Concept(rateLimitingConcept), [])
  assert.deepEqual(rateLimitingConcept.exercises.map((exercise) => exercise.stage), [
    'worked-example',
    'guided-copy',
    'reduced-guidance',
    'edge-cases',
    'independent-adaptation',
  ])
})

test('keeps the same backend entrypoint shape across all five scenarios', () => {
  for (const exercise of rateLimitingConcept.exercises) {
    assert.equal(exercise.files.frontend.editable, false)
    assert.equal(exercise.files.backend.editable, true)
    assert.match(exercise.files.backend.source, new RegExp(`function ${exercise.entrypoints.backend}\\(record, request, now, policy\\)`))
    assert.equal(exercise.simulation.adapter, 'rate-limiting')
  }
})

test('worked example passes and includes the three experiment comments', () => {
  const example = rateLimitingConcept.exercises[0]
  const result = executeLabCompile({
    files: example.files,
    entrypoint: example.entrypoints.backend,
    behaviorTests: example.behaviorTests,
    securityTests: example.securityTests,
  })
  assert.equal(result.accepted, true)
  assert.equal(result.secure, true)
  assert.match(example.files.backend.source, /WHAT:/)
  assert.match(example.files.backend.source, /WHY:/)
  assert.match(example.files.backend.source, /TRY:/)
})

test('practice starters compile but fail the intended lock security test', () => {
  for (const exercise of rateLimitingConcept.exercises.slice(1)) {
    const result = executeLabCompile({
      files: exercise.files,
      entrypoint: exercise.entrypoints.backend,
      behaviorTests: exercise.behaviorTests,
      securityTests: exercise.securityTests,
    })
    assert.equal(result.accepted, true, exercise.id)
    assert.equal(result.secure, false, exercise.id)
    assert.ok(result.securityResults.some((item) => !item.passed), exercise.id)
  }
})

test('all five official backend solutions pass behavior and security tests', () => {
  for (const exercise of rateLimitingConcept.exercises) {
    const result = executeLabCompile({
      files: {
        frontend: exercise.files.frontend,
        backend: { ...exercise.files.backend, source: exercise.officialSolution.backend },
      },
      entrypoint: exercise.entrypoints.backend,
      behaviorTests: exercise.behaviorTests,
      securityTests: exercise.securityTests,
    })
    assert.equal(result.accepted, true, exercise.id)
    assert.equal(result.behaviorPassed, true, exercise.id)
    assert.equal(result.secure, true, exercise.id)
  }
})
```

- [ ] **Step 2: Run the test and confirm missing curriculum/runtime modules**

Run:

```powershell
node --test tests/rate-limiting-curriculum.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Add the concept factory and five scenario records**

Create `src/data/curriculum-v3/chapters/authentication/rate-limiting.js` with these exported fixtures and source generators:

```js
const SECURE_DECISION = `  const failures = Number.isInteger(record?.failures) ? record.failures : 0
  const lockedUntil = Number.isFinite(record?.lockedUntil) ? record.lockedUntil : 0

  if (now < lockedUntil) {
    return { allowed: false, status: 429, reason: 'LOCKED', failures, lockedUntil }
  }
  if (request.credentialsValid === true) {
    return { allowed: true, status: 200, reason: 'AUTHENTICATED', failures: 0, lockedUntil: 0 }
  }

  const nextFailures = failures + 1
  const shouldLock = nextFailures >= policy.maxFailures
  return {
    allowed: false,
    status: shouldLock ? 429 : 401,
    reason: shouldLock ? 'LIMIT_REACHED' : 'INVALID_CREDENTIALS',
    failures: nextFailures,
    lockedUntil: shouldLock ? now + policy.lockMs : 0
  }`

function secureBackend(functionName, comments = '') {
  return `function ${functionName}(record, request, now, policy) {
${comments}${SECURE_DECISION}
}`
}

function insecureBackend(functionName, stage) {
  const guidance = {
    'guided-copy': `  // WHAT: ต้องล็อกเมื่อ nextFailures ถึง maxFailures
  // EDIT(rate-policy): แทน false ด้วยเงื่อนไขจากตัวอย่างข้อ 1
`,
    'reduced-guidance': `  // Requirement: shouldLock เป็น true เมื่อถึงจำนวนครั้งที่ policy กำหนด
`,
    'edge-cases': `  // ต้องรองรับ record ที่ไม่มี failures/lockedUntil และ boundary now === lockedUntil
`,
    'independent-adaptation': '',
  }[stage]
  return `function ${functionName}(record, request, now, policy) {
  const failures = Number.isInteger(record?.failures) ? record.failures : 0
  const lockedUntil = Number.isFinite(record?.lockedUntil) ? record.lockedUntil : 0

  if (now < lockedUntil) {
    return { allowed: false, status: 429, reason: 'LOCKED', failures, lockedUntil }
  }
  if (request.credentialsValid === true) {
    return { allowed: true, status: 200, reason: 'AUTHENTICATED', failures: 0, lockedUntil: 0 }
  }

  const nextFailures = failures + 1
${guidance}  const shouldLock = false
  return {
    allowed: false,
    status: shouldLock ? 429 : 401,
    reason: shouldLock ? 'LIMIT_REACHED' : 'INVALID_CREDENTIALS',
    failures: nextFailures,
    lockedUntil: shouldLock ? now + policy.lockMs : 0
  }
}`
}

function frontendSource(formName, identityLabel) {
  return `function submit${formName}(form) {
  // Frontend รวบรวมข้อมูล แต่ Backend เป็นผู้ตัดสิน Rate Limit
  return {
    type: 'LOGIN_FAILURE',
    identity: String(form.${identityLabel} ?? '').trim().toLowerCase()
  }
}`
}

const scenarios = [
  {
    id: 'rate-1-customer-login',
    stage: 'worked-example',
    title: 'ตัวอย่าง: จำกัดการ Login ของลูกค้า',
    story: 'ร้านค้าออนไลน์หยุดการเดารหัสผ่านของบัญชีลูกค้า',
    functionName: 'handleCustomerLoginAttempt',
    formName: 'CustomerLogin',
    identityLabel: 'email',
    identity: 'learner@example.test',
    maxFailures: 3,
    lockMs: 30000,
  },
  {
    id: 'rate-2-admin-portal',
    stage: 'guided-copy',
    title: 'ฝึกตาม: ป้องกันหน้า Admin Portal',
    story: 'หน้า Admin ต้องล็อก Username ที่ลองผิดซ้ำ',
    functionName: 'handleAdminLoginAttempt',
    formName: 'AdminLogin',
    identityLabel: 'username',
    identity: 'ops-admin',
    maxFailures: 3,
    lockMs: 45000,
  },
  {
    id: 'rate-3-otp-check',
    stage: 'reduced-guidance',
    title: 'ลดคำใบ้: จำกัดการกรอก OTP',
    story: 'ระบบ OTP จำกัดการเดารหัสหกหลัก',
    functionName: 'handleOtpAttempt',
    formName: 'OtpCheck',
    identityLabel: 'phone',
    identity: '+66000000000',
    maxFailures: 4,
    lockMs: 60000,
  },
  {
    id: 'rate-4-coupon-redemption',
    stage: 'edge-cases',
    title: 'Edge Cases: จำกัดการเดา Coupon',
    story: 'ระบบ Coupon ต้องรองรับ record ใหม่และเวลาพอดีกับจุดปลดล็อก',
    functionName: 'handleCouponAttempt',
    formName: 'CouponCheck',
    identityLabel: 'accountId',
    identity: 'account-101',
    maxFailures: 2,
    lockMs: 20000,
  },
  {
    id: 'rate-5-api-key-console',
    stage: 'independent-adaptation',
    title: 'ประยุกต์: ป้องกัน API Key Console',
    story: 'Developer Console จำกัดการลอง API Key ที่ไม่ถูกต้อง',
    functionName: 'handleApiKeyAttempt',
    formName: 'ApiKeyCheck',
    identityLabel: 'developerId',
    identity: 'developer-7',
    maxFailures: 5,
    lockMs: 90000,
  },
]

function tests(policy) {
  return {
    behaviorTests: [
      {
        id: 'failure-counts',
        label: 'Login ผิดเพิ่มจำนวนครั้งหนึ่งครั้ง',
        args: [{ failures: 0, lockedUntil: 0 }, { credentialsValid: false }, 1000, policy],
        expected: { allowed: false, status: 401, reason: 'INVALID_CREDENTIALS', failures: 1, lockedUntil: 0 },
      },
      {
        id: 'success-resets',
        label: 'Login สำเร็จล้างตัวนับ',
        args: [{ failures: 2, lockedUntil: 0 }, { credentialsValid: true }, 1000, policy],
        expected: { allowed: true, status: 200, reason: 'AUTHENTICATED', failures: 0, lockedUntil: 0 },
      },
    ],
    securityTests: [
      {
        id: 'threshold-locks',
        label: 'ครั้งที่ถึงขีดจำกัดถูกล็อก',
        args: [{ failures: policy.maxFailures - 1, lockedUntil: 0 }, { credentialsValid: false }, 1000, policy],
        expected: {
          allowed: false,
          status: 429,
          reason: 'LIMIT_REACHED',
          failures: policy.maxFailures,
          lockedUntil: 1000 + policy.lockMs,
        },
      },
      {
        id: 'active-lock-blocks',
        label: 'ช่วงที่ยังล็อกปฏิเสธ Request ใหม่',
        args: [{ failures: policy.maxFailures, lockedUntil: 5000 }, { credentialsValid: true }, 4999, policy],
        expected: {
          allowed: false,
          status: 429,
          reason: 'LOCKED',
          failures: policy.maxFailures,
          lockedUntil: 5000,
        },
      },
    ],
  }
}

function makeExercise(scenario) {
  const policy = { maxFailures: scenario.maxFailures, lockMs: scenario.lockMs }
  const comments = scenario.stage === 'worked-example'
    ? `  // WHAT: Backend นับ Login ที่ล้มเหลวและล็อกเมื่อถึงขีดจำกัด
  // WHY: Client แก้ตัวนับของตัวเองได้ จึงเชื่อถือไม่ได้
  // TRY: เปลี่ยน shouldLock ให้เป็น false แล้วกด Login ผิดเกิน ${scenario.maxFailures} ครั้ง
`
    : ''
  const solution = secureBackend(scenario.functionName, comments)
  const starter = scenario.stage === 'worked-example'
    ? solution
    : insecureBackend(scenario.functionName, scenario.stage)
  const frontend = frontendSource(scenario.formName, scenario.identityLabel)
  const splitTests = tests(policy)

  return {
    id: scenario.id,
    chapterId: 'authentication',
    conceptId: 'rate-limiting',
    stage: scenario.stage,
    title: scenario.title,
    story: scenario.story,
    securityDecision: 'Backend ล็อก identity เมื่อจำนวนครั้งที่ล้มเหลวถึง policy.maxFailures',
    protectedAsset: 'บัญชีและช่องทางยืนยันตัวตนจำลอง',
    threat: 'Brute Force และ credential guessing',
    rules: ['นับความล้มเหลวที่ Backend', 'ใช้เวลาและ policy ที่ Server ควบคุม', 'ปฏิเสธระหว่างช่วงล็อก'],
    files: {
      frontend: { language: 'javascript', source: frontend, editable: false },
      backend: { language: 'javascript', source: starter, editable: true },
    },
    entrypoints: { backend: scenario.functionName },
    mockDatabase: {
      schema: { attempts: ['identity', 'failures', 'lockedUntil'] },
      seed: { attempts: [{ identity: scenario.identity, failures: 0, lockedUntil: 0 }] },
    },
    simulation: {
      adapter: 'rate-limiting',
      scenario: {
        identity: scenario.identity,
        identityLabel: scenario.identityLabel,
        now: 1000,
        policy,
      },
      supportedActions: ['LOGIN_FAILURE', 'LOGIN_SUCCESS', 'ADVANCE_TIME'],
    },
    ...splitTests,
    experimentPrompts: [
      `กด Login ผิด ${scenario.maxFailures} ครั้ง`,
      'ลอง Login อีกครั้งระหว่างถูกล็อก',
      'เลื่อนเวลาให้พ้น lockedUntil แล้วลองใหม่',
    ],
    officialSolution: { frontend, backend: solution },
  }
}

export const rateLimitingConcept = Object.freeze({
  id: 'rate-limiting',
  chapterId: 'authentication',
  title: 'Rate Limiting',
  simulationAdapter: 'rate-limiting',
  exercises: scenarios.map(makeExercise),
})
```

Create `src/data/curriculum-v3/index.js`:

```js
import { rateLimitingConcept } from './chapters/authentication/rate-limiting.js'

export const v3PilotConcepts = Object.freeze([rateLimitingConcept])
export { rateLimitingConcept }
```

- [ ] **Step 4: Leave the curriculum test red only because the runtime is not implemented**

Run:

```powershell
node --test tests/rate-limiting-curriculum.test.js
```

Expected: the only module failure names `src/lab-runtime/lab-runtime-engine.js`.

- [ ] **Step 5: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/data/curriculum-v3 tests/rate-limiting-curriculum.test.js
git status --short
```

Expected: no whitespace errors.

---

### Task 3: Implement the pure compile and dispatch engine

**Files:**
- Create: `src/lab-runtime/lab-runtime-engine.js`
- Create: `tests/lab-runtime-engine.test.js`
- Modify: `tests/rate-limiting-curriculum.test.js`

**Interfaces:**
- Produces: `executeLabCompile(payload)` and `executeLabDispatch(payload)`.
- Compile result: `{ accepted, secure, behaviorPassed, behaviorResults, securityResults, errorKind?, error? }`.
- Dispatch result: `{ ok, output?, error? }`.

- [ ] **Step 1: Write focused engine tests**

Create `tests/lab-runtime-engine.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'

import { executeLabCompile, executeLabDispatch } from '../src/lab-runtime/lab-runtime-engine.js'

const frontend = { language: 'javascript', source: 'function submit() {}', editable: false }
const testCase = {
  id: 'returns-false',
  label: 'คืน false',
  args: [],
  expected: false,
}

function payload(source) {
  return {
    files: {
      frontend,
      backend: { language: 'javascript', source, editable: true },
    },
    entrypoint: 'decision',
    behaviorTests: [testCase],
    securityTests: [testCase],
  }
}

test('rejects syntax errors without accepting a build', () => {
  const result = executeLabCompile(payload('function decision( {'))
  assert.equal(result.accepted, false)
  assert.equal(result.errorKind, 'syntax')
  assert.match(result.error, /Unexpected|Parse|token/i)
})

test('rejects blocked capabilities separately from syntax', () => {
  const result = executeLabCompile(payload('function decision() { return fetch("/api") }'))
  assert.equal(result.accepted, false)
  assert.equal(result.errorKind, 'sandbox')
  assert.match(result.error, /network/)
})

test('accepts syntactically valid insecure code', () => {
  const result = executeLabCompile(payload('function decision() { return true }'))
  assert.equal(result.accepted, true)
  assert.equal(result.secure, false)
  assert.equal(result.behaviorPassed, false)
  assert.equal(result.securityResults[0].passed, false)
})

test('marks a passing candidate secure', () => {
  const result = executeLabCompile(payload('function decision() { return false }'))
  assert.equal(result.accepted, true)
  assert.equal(result.behaviorPassed, true)
  assert.equal(result.secure, true)
})

test('dispatches an action through the compiled entrypoint', () => {
  const result = executeLabDispatch({
    source: 'function decision(record, request) { return { failures: record.failures + request.increment } }',
    entrypoint: 'decision',
    args: [{ failures: 1 }, { increment: 1 }],
  })
  assert.deepEqual(result, { ok: true, output: { failures: 2 } })
})

test('returns an action runtime error without throwing', () => {
  const result = executeLabDispatch({
    source: 'function decision() { throw new Error("action failed") }',
    entrypoint: 'decision',
    args: [],
  })
  assert.deepEqual(result, { ok: false, error: 'action failed' })
})
```

- [ ] **Step 2: Run engine and curriculum tests to confirm failure**

Run:

```powershell
node --test tests/lab-runtime-engine.test.js tests/rate-limiting-curriculum.test.js
```

Expected: FAIL because the engine exports do not exist.

- [ ] **Step 3: Implement the pure engine**

Create `src/lab-runtime/lab-runtime-engine.js`:

```js
const BLOCKED = [
  [/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|importScripts|indexedDB|caches)\b/, 'network/storage API'],
  [/\b(?:Worker|SharedWorker|BroadcastChannel)\b/, 'worker or cross-context API'],
  [/\b(?:globalThis|self|postMessage|navigator|location|document|window)\b/, 'browser global API'],
  [/\b(?:eval|Function|constructor|__proto__|prototype)\b/, 'dynamic code API'],
  [/\bwhile\b|\bfor\s*\(/, 'unbounded loop'],
]

const clone = (value) => JSON.parse(JSON.stringify(value))
const normalize = (value) => {
  if (Array.isArray(value)) return value.map(normalize)
  if (value && typeof value === 'object') {
    return Object.keys(value).sort().reduce((result, key) => {
      result[key] = normalize(value[key])
      return result
    }, {})
  }
  return value
}
const same = (actual, expected) => JSON.stringify(normalize(actual)) === JSON.stringify(normalize(expected))

function policyError(source) {
  if (typeof source !== 'string' || source.length === 0 || source.length > 12000) {
    return 'source length is outside the Lab Runtime boundary'
  }
  const blocked = BLOCKED.find(([pattern]) => pattern.test(source))
  return blocked ? `Lab Runtime blocks ${blocked[1]}` : null
}

function createTarget(source, entrypoint) {
  if (typeof entrypoint !== 'string' || !/^[A-Za-z_$][\w$]*$/.test(entrypoint)) {
    throw new SyntaxError('invalid backend entrypoint')
  }
  const factory = new Function(
    `"use strict";\n${source}\n` +
    `if (typeof ${entrypoint} !== "function") throw new Error("ไม่พบฟังก์ชัน ${entrypoint}");\n` +
    `return ${entrypoint};`,
  )
  return factory()
}

function runCases(target, cases) {
  return cases.map((item) => {
    try {
      const actual = target(...clone(item.args))
      if (actual && typeof actual.then === 'function') throw new Error('รองรับเฉพาะ synchronous function')
      return {
        id: item.id,
        label: item.label,
        passed: same(actual, item.expected),
        expected: normalize(item.expected),
        actual: normalize(actual),
      }
    } catch (error) {
      return {
        id: item.id,
        label: item.label,
        passed: false,
        expected: normalize(item.expected),
        actual: { error: error.message },
      }
    }
  })
}

export function executeLabCompile({
  files,
  entrypoint,
  behaviorTests = [],
  securityTests = [],
}) {
  const source = files?.backend?.source
  const blocked = policyError(source)
  if (blocked) return { accepted: false, secure: false, behaviorPassed: false, errorKind: 'sandbox', error: blocked }

  try {
    const target = createTarget(source, entrypoint)
    const behaviorResults = runCases(target, behaviorTests)
    const securityResults = runCases(target, securityTests)
    const behaviorPassed = behaviorResults.every((item) => item.passed)
    const secure = securityResults.every((item) => item.passed)
    return { accepted: true, secure, behaviorPassed, behaviorResults, securityResults }
  } catch (error) {
    return {
      accepted: false,
      secure: false,
      behaviorPassed: false,
      errorKind: error instanceof SyntaxError ? 'syntax' : 'runtime',
      error: error.message,
    }
  }
}

export function executeLabDispatch({ source, entrypoint, args = [] }) {
  const blocked = policyError(source)
  if (blocked) return { ok: false, error: blocked }
  try {
    const target = createTarget(source, entrypoint)
    const output = target(...clone(args))
    if (output && typeof output.then === 'function') throw new Error('รองรับเฉพาะ synchronous function')
    return { ok: true, output: normalize(output) }
  } catch (error) {
    return { ok: false, error: error.message }
  }
}
```

- [ ] **Step 4: Run engine, schema, and curriculum tests**

Run:

```powershell
node --test tests/lab-runtime-engine.test.js tests/curriculum-v3-schema.test.js tests/rate-limiting-curriculum.test.js
```

Expected: all focused tests pass, including all five official Rate Limiting solutions.

- [ ] **Step 5: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/lab-runtime tests/lab-runtime-engine.test.js tests/rate-limiting-curriculum.test.js
git status --short
```

Expected: no whitespace errors.

---

### Task 4: Add BrowserWorkerRuntime and Active Build retention

**Files:**
- Create: `src/lab-runtime/lab-runtime.worker.js`
- Create: `src/lab-runtime/worker-client.js`
- Create: `src/lab-runtime/browser-worker-runtime.js`
- Create: `tests/browser-worker-runtime.test.js`

**Interfaces:**
- Produces: `createBrowserWorkerRuntime(dependencies?)`.
- Runtime methods: `compile({ files, exercise })`, `dispatch({ buildId, args })`, and `dispose()`.
- An accepted compile is retained in an in-memory build map; a rejected compile does not replace `activeBuildId`.

- [ ] **Step 1: Write Active Build lifecycle tests**

Create `tests/browser-worker-runtime.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'

import { createBrowserWorkerRuntime } from '../src/lab-runtime/browser-worker-runtime.js'

const exercise = {
  id: 'rate-1',
  entrypoints: { backend: 'decision' },
  behaviorTests: [{ id: 'behavior', label: 'false', args: [], expected: false }],
  securityTests: [{ id: 'security', label: 'false', args: [], expected: false }],
}

const files = (source) => ({
  frontend: { source: 'function submit() {}', editable: false },
  backend: { source, editable: true },
})

test('retains syntax-valid insecure source as an active build', async () => {
  const execute = async (message) => message.type === 'compile'
    ? { accepted: true, secure: false, behaviorPassed: false, behaviorResults: [], securityResults: [] }
    : { ok: true, output: { value: true } }
  const runtime = createBrowserWorkerRuntime({ execute })

  const compile = await runtime.compile({
    files: files('function decision() { return true }'),
    exercise,
  })
  assert.equal(compile.accepted, true)
  assert.equal(compile.secure, false)
  assert.match(compile.buildId, /^lab-build-/)
  assert.equal(runtime.getActiveBuildId(), compile.buildId)

  assert.deepEqual(await runtime.dispatch({ buildId: compile.buildId, args: [] }), {
    ok: true,
    output: { value: true },
  })
})

test('keeps the previous active build after a rejected candidate', async () => {
  let calls = 0
  const runtime = createBrowserWorkerRuntime({
    execute: async () => {
      calls += 1
      return calls === 1
        ? { accepted: true, secure: true, behaviorPassed: true, behaviorResults: [], securityResults: [] }
        : { accepted: false, secure: false, behaviorPassed: false, errorKind: 'syntax', error: 'bad syntax' }
    },
  })
  const first = await runtime.compile({ files: files('function decision() { return false }'), exercise })
  const rejected = await runtime.compile({ files: files('function decision( {'), exercise })

  assert.equal(rejected.accepted, false)
  assert.equal(runtime.getActiveBuildId(), first.buildId)
})

test('rejects dispatch for an unknown build', async () => {
  const runtime = createBrowserWorkerRuntime({ execute: async () => ({ ok: true }) })
  assert.deepEqual(await runtime.dispatch({ buildId: 'missing', args: [] }), {
    ok: false,
    error: 'ไม่พบ Active Build',
  })
})
```

- [ ] **Step 2: Run the test and confirm missing runtime**

Run:

```powershell
node --test tests/browser-worker-runtime.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement the worker protocol**

Create `src/lab-runtime/lab-runtime.worker.js`:

```js
import { executeLabCompile, executeLabDispatch } from './lab-runtime-engine.js'

globalThis.addEventListener('message', (event) => {
  const result = event.data.type === 'compile'
    ? executeLabCompile(event.data.payload)
    : executeLabDispatch(event.data.payload)
  globalThis.postMessage(result)
})
```

Create `src/lab-runtime/worker-client.js`:

```js
export function executeWorkerMessage(message, dependencies = {}) {
  return new Promise((resolve) => {
    const WorkerConstructor = dependencies.Worker
    const createWorker = () => WorkerConstructor
      ? new WorkerConstructor(new URL('./lab-runtime.worker.js', import.meta.url), { type: 'module' })
      : new Worker(new URL('./lab-runtime.worker.js', import.meta.url), { type: 'module' })
    const setTimer = dependencies.setTimeout ?? globalThis.setTimeout
    const clearTimer = dependencies.clearTimeout ?? globalThis.clearTimeout
    const timeout = dependencies.timeout ?? 1500
    let worker
    let timer
    let settled = false

    const finish = (result) => {
      if (settled) return
      settled = true
      if (timer !== undefined) clearTimer(timer)
      worker?.terminate()
      resolve(result)
    }

    try {
      worker = createWorker()
      timer = setTimer(() => finish({
        accepted: false,
        ok: false,
        errorKind: 'timeout',
        error: `Lab Runtime เกิน ${timeout / 1000} วินาที`,
      }), timeout)
      worker.addEventListener('message', (event) => finish(event.data))
      worker.addEventListener('error', (event) => finish({
        accepted: false,
        ok: false,
        errorKind: 'worker',
        error: event?.message || 'Worker ส่ง error โดยไม่มีรายละเอียด',
      }))
      worker.postMessage(message)
    } catch (error) {
      finish({ accepted: false, ok: false, errorKind: 'worker', error: error.message })
    }
  })
}
```

Create `src/lab-runtime/browser-worker-runtime.js`:

```js
import { executeWorkerMessage } from './worker-client.js'

export function createBrowserWorkerRuntime(dependencies = {}) {
  const builds = new Map()
  const execute = dependencies.execute ?? ((message) => executeWorkerMessage(message, dependencies))
  let activeBuildId = null
  let sequence = 0

  return {
    async compile({ files, exercise }) {
      const result = await execute({
        type: 'compile',
        payload: {
          files,
          entrypoint: exercise.entrypoints.backend,
          behaviorTests: exercise.behaviorTests,
          securityTests: exercise.securityTests,
        },
      })
      if (!result.accepted) return result
      const buildId = `lab-build-${exercise.id}-${++sequence}`
      builds.set(buildId, {
        source: files.backend.source,
        entrypoint: exercise.entrypoints.backend,
      })
      activeBuildId = buildId
      return { ...result, buildId }
    },

    async dispatch({ buildId, args }) {
      const build = builds.get(buildId)
      if (!build) return { ok: false, error: 'ไม่พบ Active Build' }
      return execute({
        type: 'dispatch',
        payload: { ...build, args },
      })
    },

    getActiveBuildId() {
      return activeBuildId
    },

    dispose() {
      builds.clear()
      activeBuildId = null
    },
  }
}
```

- [ ] **Step 4: Run runtime tests and a production build**

Run:

```powershell
node --test tests/browser-worker-runtime.test.js tests/lab-runtime-engine.test.js
npm run build
```

Expected: tests pass; Vite emits a bundled `lab-runtime.worker-*.js` asset without a relative import to `lab-runtime-engine.js`.

- [ ] **Step 5: Inspect the generated worker and restore generated tracked output**

Run:

```powershell
Get-ChildItem dist\assets\lab-runtime.worker-*.js | Select-Object Name,Length
Select-String -Path dist\assets\lab-runtime.worker-*.js -Pattern "lab-runtime-engine.js"
git restore --source=HEAD --worktree -- dist/index.html
git status --short
```

Expected: the worker asset is larger than the source wrapper; `Select-String` finds no relative engine import; only source/test files and pre-existing user changes remain.

---

### Task 5: Add v3 draft storage and the pure Lab session reducer

**Files:**
- Create: `src/lab-session/v3-drafts.js`
- Create: `src/lab-session/lab-session.js`
- Create: `tests/v3-drafts.test.js`
- Create: `tests/lab-session.test.js`

**Interfaces:**
- Produces: `readV3Draft`, `writeV3Draft`, `clearV3Draft`, `createLabSession`, and `reduceLabSession`.
- Draft key: `secure-quest-drafts-v3`.
- Reducer actions: `EDIT_FILE`, `COMPILE_START`, `COMPILE_RESULT`, `SIMULATION_RESULT`, `ADVANCE_TIME`, `RESET_SIMULATION`, `RESET_CODE`, and `RESET_ALL`.

- [ ] **Step 1: Write storage isolation and reducer tests**

Create `tests/v3-drafts.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'

import { clearV3Draft, readV3Draft, V3_DRAFTS_KEY, writeV3Draft } from '../src/lab-session/v3-drafts.js'

function storage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

test('stores two-file drafts under the v3 namespace only', () => {
  const target = storage()
  target.setItem('secure-quest-drafts-v1', JSON.stringify({ old: 'legacy code' }))
  assert.equal(writeV3Draft('rate-1', { frontend: 'front', backend: 'back' }, target), true)
  assert.deepEqual(readV3Draft('rate-1', target), { frontend: 'front', backend: 'back' })
  assert.equal(JSON.parse(target.getItem('secure-quest-drafts-v1')).old, 'legacy code')
  assert.match(target.getItem(V3_DRAFTS_KEY), /rate-1/)
  assert.equal(clearV3Draft('rate-1', target), true)
  assert.equal(readV3Draft('rate-1', target), null)
})
```

Create `tests/lab-session.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'

import { createLabSession, reduceLabSession } from '../src/lab-session/lab-session.js'

const exercise = {
  id: 'rate-1',
  files: {
    frontend: { source: 'front', editable: false },
    backend: { source: 'secure backend', editable: true },
  },
  mockDatabase: {
    seed: { attempts: [{ identity: 'u1', failures: 0, lockedUntil: 0 }] },
  },
  simulation: { scenario: { now: 1000 } },
}

test('creates isolated source, build, database, and history state', () => {
  const state = createLabSession(exercise)
  assert.deepEqual(state.sources, { frontend: 'front', backend: 'secure backend' })
  assert.equal(state.activeBuildId, null)
  assert.deepEqual(state.mockDatabase, exercise.mockDatabase.seed)
  assert.deepEqual(state.history, [])
})

test('accepts an insecure compile result as the active build', () => {
  const state = createLabSession(exercise)
  const next = reduceLabSession(state, {
    type: 'COMPILE_RESULT',
    result: { accepted: true, secure: false, buildId: 'build-1' },
  })
  assert.equal(next.activeBuildId, 'build-1')
  assert.equal(next.buildStatus, 'insecure')
})

test('keeps the previous build after rejected syntax', () => {
  const active = {
    ...createLabSession(exercise),
    activeBuildId: 'build-1',
    buildStatus: 'secure',
  }
  const next = reduceLabSession(active, {
    type: 'COMPILE_RESULT',
    result: { accepted: false, errorKind: 'syntax', error: 'bad syntax' },
  })
  assert.equal(next.activeBuildId, 'build-1')
  assert.equal(next.buildStatus, 'secure')
  assert.equal(next.lastCompile.errorKind, 'syntax')
})

test('resets simulation independently from source and resets code independently from database', () => {
  const changed = {
    ...createLabSession(exercise),
    sources: { frontend: 'front', backend: 'changed' },
    mockDatabase: { attempts: [{ identity: 'u1', failures: 3, lockedUntil: 4000 }] },
    history: [{ action: 'LOGIN_FAILURE' }],
  }
  const simulationReset = reduceLabSession(changed, { type: 'RESET_SIMULATION', exercise })
  assert.equal(simulationReset.sources.backend, 'changed')
  assert.deepEqual(simulationReset.mockDatabase, exercise.mockDatabase.seed)
  assert.deepEqual(simulationReset.history, [])

  const codeReset = reduceLabSession(changed, { type: 'RESET_CODE', exercise })
  assert.equal(codeReset.sources.backend, 'secure backend')
  assert.equal(codeReset.mockDatabase.attempts[0].failures, 3)
})
```

- [ ] **Step 2: Run tests and confirm missing modules**

Run:

```powershell
node --test tests/v3-drafts.test.js tests/lab-session.test.js
```

Expected: FAIL with two `ERR_MODULE_NOT_FOUND` errors.

- [ ] **Step 3: Implement v3 storage**

Create `src/lab-session/v3-drafts.js`:

```js
export const V3_DRAFTS_KEY = 'secure-quest-drafts-v3'

const targetStorage = (storage) => storage === undefined ? globalThis.sessionStorage : storage

function readAll(storage) {
  try {
    const target = targetStorage(storage)
    const parsed = JSON.parse(target?.getItem(V3_DRAFTS_KEY) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function writeAll(value, storage) {
  try {
    const target = targetStorage(storage)
    if (!target?.setItem) return false
    target.setItem(V3_DRAFTS_KEY, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function readV3Draft(exerciseId, storage) {
  const draft = readAll(storage)[exerciseId]
  return draft &&
    typeof draft.frontend === 'string' &&
    typeof draft.backend === 'string'
    ? { frontend: draft.frontend, backend: draft.backend }
    : null
}

export function writeV3Draft(exerciseId, files, storage) {
  if (!exerciseId || typeof files?.frontend !== 'string' || typeof files?.backend !== 'string') return false
  return writeAll({ ...readAll(storage), [exerciseId]: files }, storage)
}

export function clearV3Draft(exerciseId, storage) {
  const drafts = readAll(storage)
  delete drafts[exerciseId]
  return writeAll(drafts, storage)
}
```

- [ ] **Step 4: Implement the pure session reducer**

Create `src/lab-session/lab-session.js`:

```js
const clone = (value) => JSON.parse(JSON.stringify(value))

export function createLabSession(exercise, draft = null) {
  return {
    exerciseId: exercise.id,
    sources: draft ?? {
      frontend: exercise.files.frontend.source,
      backend: exercise.files.backend.source,
    },
    activeBuildId: null,
    buildStatus: 'not-applied',
    compiling: false,
    lastCompile: null,
    mockDatabase: clone(exercise.mockDatabase.seed),
    now: exercise.simulation.scenario.now,
    history: [],
    lastTrace: null,
  }
}

export function reduceLabSession(state, action) {
  switch (action.type) {
    case 'EDIT_FILE':
      return { ...state, sources: { ...state.sources, [action.layer]: action.source } }
    case 'COMPILE_START':
      return { ...state, compiling: true, lastCompile: null }
    case 'COMPILE_RESULT':
      return action.result.accepted
        ? {
            ...state,
            compiling: false,
            lastCompile: action.result,
            activeBuildId: action.result.buildId,
            buildStatus: action.result.secure ? 'secure' : 'insecure',
          }
        : { ...state, compiling: false, lastCompile: action.result }
    case 'SIMULATION_RESULT':
      return {
        ...state,
        mockDatabase: clone(action.mockDatabase),
        lastTrace: clone(action.trace),
        history: [...state.history, clone(action.trace)],
      }
    case 'ADVANCE_TIME':
      return { ...state, now: state.now + action.milliseconds }
    case 'RESET_SIMULATION':
      return {
        ...state,
        mockDatabase: clone(action.exercise.mockDatabase.seed),
        now: action.exercise.simulation.scenario.now,
        history: [],
        lastTrace: null,
      }
    case 'RESET_CODE':
      return {
        ...state,
        sources: {
          frontend: action.exercise.files.frontend.source,
          backend: action.exercise.files.backend.source,
        },
        lastCompile: null,
      }
    case 'RESET_ALL':
      return createLabSession(action.exercise)
    default:
      return state
  }
}
```

- [ ] **Step 5: Run focused tests**

Run:

```powershell
node --test tests/v3-drafts.test.js tests/lab-session.test.js
```

Expected: all tests pass.

- [ ] **Step 6: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/lab-session tests/v3-drafts.test.js tests/lab-session.test.js
git status --short
```

Expected: no whitespace errors.

---

### Task 6: Implement the Rate Limiting simulation model

**Files:**
- Create: `src/lab-simulations/rate-limiting-model.js`
- Create: `tests/rate-limiting-model.test.js`

**Interfaces:**
- Produces: `createRateLimitArgs({ exercise, state, action })` and `applyRateLimitOutput({ exercise, state, action, output })`.
- The model alone mutates Mock DB snapshots; learner code only returns the decision result.

- [ ] **Step 1: Write state-transition tests**

Create `tests/rate-limiting-model.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  applyRateLimitOutput,
  createRateLimitArgs,
} from '../src/lab-simulations/rate-limiting-model.js'

const exercise = {
  simulation: {
    scenario: {
      identity: 'u1',
      identityLabel: 'email',
      now: 1000,
      policy: { maxFailures: 3, lockMs: 30000 },
    },
  },
}
const state = {
  now: 1000,
  mockDatabase: {
    attempts: [{ identity: 'u1', failures: 2, lockedUntil: 0 }],
  },
}

test('builds runtime args from trusted scenario policy and current mock record', () => {
  assert.deepEqual(createRateLimitArgs({
    exercise,
    state,
    action: { type: 'LOGIN_FAILURE' },
  }), [
    { identity: 'u1', failures: 2, lockedUntil: 0 },
    { credentialsValid: false },
    1000,
    { maxFailures: 3, lockMs: 30000 },
  ])
})

test('applies learner output to Mock DB and creates the full system trace', () => {
  const next = applyRateLimitOutput({
    exercise,
    state,
    action: { type: 'LOGIN_FAILURE' },
    output: {
      allowed: false,
      status: 429,
      reason: 'LIMIT_REACHED',
      failures: 3,
      lockedUntil: 31000,
    },
  })
  assert.equal(next.mockDatabase.attempts[0].failures, 3)
  assert.equal(next.trace.browser.action, 'LOGIN_FAILURE')
  assert.equal(next.trace.request.identity, 'u1')
  assert.equal(next.trace.backendDecision.reason, 'LIMIT_REACHED')
  assert.equal(next.trace.databaseChanges.after.lockedUntil, 31000)
  assert.equal(next.trace.response.status, 429)
  assert.equal(next.trace.ui.state, 'locked')
  assert.deepEqual(next.trace.securityFindings, [])
})

test('labels an insecure threshold response without blocking interaction', () => {
  const next = applyRateLimitOutput({
    exercise,
    state,
    action: { type: 'LOGIN_FAILURE' },
    output: {
      allowed: false,
      status: 401,
      reason: 'INVALID_CREDENTIALS',
      failures: 3,
      lockedUntil: 0,
    },
  })
  assert.equal(next.trace.ui.state, 'ready')
  assert.ok(next.trace.securityFindings.some((finding) => finding.id === 'threshold-not-locked'))
})
```

- [ ] **Step 2: Run tests and confirm the missing model**

Run:

```powershell
node --test tests/rate-limiting-model.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement the model and trace**

Create `src/lab-simulations/rate-limiting-model.js`:

```js
const clone = (value) => JSON.parse(JSON.stringify(value))

function currentRecord(exercise, state) {
  const identity = exercise.simulation.scenario.identity
  return state.mockDatabase.attempts.find((item) => item.identity === identity) ?? {
    identity,
    failures: 0,
    lockedUntil: 0,
  }
}

export function createRateLimitArgs({ exercise, state, action }) {
  return [
    clone(currentRecord(exercise, state)),
    { credentialsValid: action.type === 'LOGIN_SUCCESS' },
    state.now,
    clone(exercise.simulation.scenario.policy),
  ]
}

export function applyRateLimitOutput({ exercise, state, action, output }) {
  const before = currentRecord(exercise, state)
  const after = {
    identity: before.identity,
    failures: Number.isInteger(output.failures) ? output.failures : before.failures,
    lockedUntil: Number.isFinite(output.lockedUntil) ? output.lockedUntil : before.lockedUntil,
  }
  const attempts = [
    ...state.mockDatabase.attempts.filter((item) => item.identity !== before.identity),
    after,
  ]
  const policy = exercise.simulation.scenario.policy
  const securityFindings = []
  if (
    action.type === 'LOGIN_FAILURE' &&
    after.failures >= policy.maxFailures &&
    after.lockedUntil <= state.now
  ) {
    securityFindings.push({
      id: 'threshold-not-locked',
      severity: 'danger',
      message: 'จำนวนครั้งถึงขีดจำกัดแล้ว แต่ Backend ยังไม่สร้างช่วงล็อก',
    })
  }
  if (state.now < before.lockedUntil && output.allowed === true) {
    securityFindings.push({
      id: 'active-lock-bypassed',
      severity: 'danger',
      message: 'Request ผ่านได้ทั้งที่ identity ยังอยู่ในช่วงล็อก',
    })
  }

  return {
    mockDatabase: { ...clone(state.mockDatabase), attempts },
    trace: {
      browser: { action: action.type },
      request: { identity: before.identity, credentialsValid: action.type === 'LOGIN_SUCCESS' },
      backendDecision: {
        allowed: output.allowed === true,
        reason: String(output.reason ?? 'UNKNOWN'),
        now: state.now,
        policy,
      },
      databaseChanges: { before: clone(before), after: clone(after) },
      response: { status: Number(output.status ?? 500) },
      ui: {
        state: after.lockedUntil > state.now ? 'locked' : output.allowed ? 'authenticated' : 'ready',
      },
      securityFindings,
    },
  }
}
```

- [ ] **Step 4: Run model tests**

Run:

```powershell
node --test tests/rate-limiting-model.test.js
```

Expected: all tests pass.

- [ ] **Step 5: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/lab-simulations/rate-limiting-model.js tests/rate-limiting-model.test.js
git status --short
```

Expected: no whitespace errors.

---

### Task 7: Build the reusable editor, checks, and inspector UI

**Files:**
- Modify: `src/components/game/JavaScriptCodeEditor.jsx`
- Create: `src/components/labs/FullStackEditor.jsx`
- Create: `src/components/labs/LabChecks.jsx`
- Create: `src/components/labs/SystemInspector.jsx`
- Create: `tests/full-stack-editor.test.js`
- Create: `tests/lab-checks.test.js`
- Create: `tests/system-inspector.test.js`
- Modify: `tests/javascript-code-editor.test.js`

**Interfaces:**
- `JavaScriptCodeEditor` adds `readOnly = false` and `ariaLabel = 'JavaScript code'`.
- `FullStackEditor({ exercise, sources, activeLayer, onLayerChange, onSourceChange })`.
- `LabChecks({ compileResult, buildStatus })`.
- `SystemInspector({ trace, history })`.

- [ ] **Step 1: Write accessible markup tests**

Add to `tests/javascript-code-editor.test.js`:

```js
test('supports an explicit read-only state and accessible label', () => {
  const source = readFileSync(editorUrl, 'utf8')
  assert.match(source, /readOnly\s*=\s*false/)
  assert.match(source, /ariaLabel\s*=\s*'JavaScript code'/)
  assert.match(source, /editable=\{!readOnly\}/)
  assert.match(source, /EditorView\.contentAttributes\.of\(\{\s*'aria-label': ariaLabel/s)
})
```

Create `tests/full-stack-editor.test.js`:

```js
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let FullStackEditor
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: FullStackEditor } = await server.ssrLoadModule('/src/components/labs/FullStackEditor.jsx'))
})
after(async () => server?.close())

test('always renders Frontend and Backend tabs with editability labels', () => {
  const exercise = {
    files: {
      frontend: { editable: false },
      backend: { editable: true },
    },
  }
  const html = renderToStaticMarkup(React.createElement(FullStackEditor, {
    exercise,
    sources: { frontend: 'front', backend: 'back' },
    activeLayer: 'backend',
    onLayerChange() {},
    onSourceChange() {},
  }))
  assert.match(html, /role="tablist"/)
  assert.match(html, /Frontend/)
  assert.match(html, /Backend/)
  assert.match(html, /อ่านอย่างเดียว/)
  assert.match(html, /แก้โค้ดฝั่งนี้/)
  assert.match(html, /aria-selected="true"/)
})
```

Create `tests/lab-checks.test.js` and `tests/system-inspector.test.js` using the existing Vite SSR test setup. Assert:

```js
assert.match(html, /1\. Syntax Check/)
assert.match(html, /2\. Runtime & Sandbox Check/)
assert.match(html, /3\. Behavior Tests/)
assert.match(html, /4\. Security Tests/)
assert.match(html, /ทดลองได้ แต่ยังไม่ปลอดภัย/)
```

and:

```js
assert.match(html, /Browser/)
assert.match(html, /Request/)
assert.match(html, /Backend Decision/)
assert.match(html, /Mock Database/)
assert.match(html, /Response/)
assert.doesNotMatch(html, /dangerouslySetInnerHTML/)
```

- [ ] **Step 2: Run UI tests and confirm missing APIs/components**

Run:

```powershell
node --test tests/javascript-code-editor.test.js tests/full-stack-editor.test.js tests/lab-checks.test.js tests/system-inspector.test.js
```

Expected: FAIL for the missing components and missing editor props.

- [ ] **Step 3: Extend JavaScriptCodeEditor**

Change the component signature and extension construction in `src/components/game/JavaScriptCodeEditor.jsx`:

```jsx
export default function JavaScriptCodeEditor({
  value,
  onChange,
  jumpToEditablePoint,
  readOnly = false,
  ariaLabel = 'JavaScript code',
}) {
  const editorExtensions = [
    javascript(),
    indentUnit.of('  '),
    keymap.of([indentWithTab]),
    EditorView.editable.of(!readOnly),
    EditorView.contentAttributes.of({
      'aria-label': ariaLabel,
      spellcheck: 'false',
      autocapitalize: 'off',
      autocomplete: 'off',
    }),
  ]
```

Remove the module-level `editorExtensions` constant so `readOnly` and `ariaLabel` cannot become stale. Keep the existing controlled value, basic setup, jump behavior, and `onCreateEditor`.

- [ ] **Step 4: Implement FullStackEditor**

Create `src/components/labs/FullStackEditor.jsx`:

```jsx
import JavaScriptCodeEditor from '../game/JavaScriptCodeEditor'

const LABELS = { frontend: 'Frontend', backend: 'Backend' }

export default function FullStackEditor({
  exercise,
  sources,
  activeLayer,
  onLayerChange,
  onSourceChange,
}) {
  const file = exercise.files[activeLayer]
  return (
    <section className="full-stack-editor pixel-frame" aria-labelledby="full-stack-editor-title">
      <header>
        <div>
          <span>FULL-STACK EDITOR</span>
          <h2 id="full-stack-editor-title">ดูการเชื่อมต่อ Frontend และ Backend</h2>
        </div>
        <strong>{file.editable ? 'แก้โค้ดฝั่งนี้' : 'อ่านอย่างเดียว'}</strong>
      </header>
      <div className="full-stack-editor__tabs" role="tablist" aria-label="เลือกไฟล์โค้ด">
        {['frontend', 'backend'].map((layer) => (
          <button
            key={layer}
            type="button"
            role="tab"
            aria-selected={activeLayer === layer}
            tabIndex={activeLayer === layer ? 0 : -1}
            onClick={() => onLayerChange(layer)}
          >
            <span>{LABELS[layer]}</span>
            <small>{exercise.files[layer].editable ? 'แก้ได้' : 'อ่านอย่างเดียว'}</small>
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={`${LABELS[activeLayer]} ${file.editable ? 'แก้ได้' : 'อ่านอย่างเดียว'}`}>
        <JavaScriptCodeEditor
          value={sources[activeLayer]}
          onChange={(source) => file.editable && onSourceChange(activeLayer, source)}
          readOnly={!file.editable}
          ariaLabel={`${LABELS[activeLayer]} JavaScript ${file.editable ? 'editable' : 'read only'}`}
        />
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Implement checks and inspector**

Create `src/components/labs/LabChecks.jsx`:

```jsx
function ResultList({ items = [] }) {
  return <ul>{items.map((item) => (
    <li key={item.id} className={item.passed ? 'pass' : 'fail'}>
      <span aria-hidden="true">{item.passed ? '✓' : '✕'}</span>
      <strong>{item.label}</strong>
    </li>
  ))}</ul>
}

export default function LabChecks({ compileResult, buildStatus }) {
  const accepted = compileResult?.accepted
  return (
    <section className="lab-checks pixel-frame" aria-live="polite" aria-labelledby="lab-checks-title">
      <h2 id="lab-checks-title">ผลการ Compile & Apply</h2>
      <article><h3>1. Syntax Check</h3><p>{accepted ? '✓ Syntax ถูกต้อง' : compileResult?.errorKind === 'syntax' ? `✕ ${compileResult.error}` : 'รอตรวจ'}</p></article>
      <article><h3>2. Runtime & Sandbox Check</h3><p>{accepted ? '✓ Runtime ยอมรับ build' : compileResult?.errorKind === 'sandbox' ? `✕ ${compileResult.error}` : 'รอตรวจ'}</p></article>
      <article><h3>3. Behavior Tests</h3><ResultList items={compileResult?.behaviorResults} /></article>
      <article><h3>4. Security Tests</h3><ResultList items={compileResult?.securityResults} /></article>
      {buildStatus === 'insecure' && <strong className="lab-build-status lab-build-status--insecure">ทดลองได้ แต่ยังไม่ปลอดภัย</strong>}
      {buildStatus === 'secure' && <strong className="lab-build-status lab-build-status--secure">Build นี้ผ่าน Security Policy</strong>}
    </section>
  )
}
```

Create `src/components/labs/SystemInspector.jsx`:

```jsx
const PANELS = [
  ['Browser', 'browser'],
  ['Request', 'request'],
  ['Backend Decision', 'backendDecision'],
  ['Mock Database', 'databaseChanges'],
  ['Response', 'response'],
  ['UI', 'ui'],
]

export default function SystemInspector({ trace, history = [] }) {
  return (
    <section className="system-inspector pixel-frame" aria-labelledby="system-inspector-title">
      <header>
        <div><span>SYSTEM INSPECTOR</span><h2 id="system-inspector-title">Browser → Backend → Mock DB</h2></div>
        <small>{history.length} actions</small>
      </header>
      {!trace && <p>กด Compile & Apply แล้วทดลองหน้าเว็บเพื่อดูเส้นทางข้อมูล</p>}
      {trace && (
        <>
          <div className="system-inspector__flow">
            {PANELS.map(([label, key]) => (
              <article key={key}>
                <h3>{label}</h3>
                <pre>{JSON.stringify(trace[key], null, 2)}</pre>
              </article>
            ))}
          </div>
          <section aria-label="Security findings">
            <h3>Security Findings</h3>
            {trace.securityFindings.length === 0
              ? <p>✓ Action นี้ไม่พบ policy violation</p>
              : <ul>{trace.securityFindings.map((item) => <li key={item.id}>{item.message}</li>)}</ul>}
          </section>
        </>
      )}
    </section>
  )
}
```

- [ ] **Step 6: Run UI tests**

Run:

```powershell
node --test tests/javascript-code-editor.test.js tests/full-stack-editor.test.js tests/lab-checks.test.js tests/system-inspector.test.js
```

Expected: all tests pass.

- [ ] **Step 7: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/components tests/javascript-code-editor.test.js tests/full-stack-editor.test.js tests/lab-checks.test.js tests/system-inspector.test.js
git status --short
```

Expected: no whitespace errors.

---

### Task 8: Build the interactive Login Simulation and FullStackLabWorkspace

**Files:**
- Create: `src/components/labs/RateLimitSimulation.jsx`
- Create: `src/components/labs/FullStackLabWorkspace.jsx`
- Create: `tests/rate-limit-simulation.test.js`
- Create: `tests/full-stack-lab-workspace.test.js`

**Interfaces:**
- `RateLimitSimulation({ exercise, state, disabled, onAction, onAdvanceTime, onReset })`.
- `FullStackLabWorkspace({ exercise, runtime })`.
- The workspace uses the reducer, v3 draft storage, runtime, model, editor, checks, simulation, and inspector.

- [ ] **Step 1: Write interaction-shell tests**

Create Vite SSR tests following `tests/security-flow.test.js`.

In `tests/rate-limit-simulation.test.js`, render a state with `failures: 3` and `lockedUntil: 31000`; assert:

```js
assert.match(html, /Login Lab/)
assert.match(html, /Mock Database/)
assert.match(html, /learner@example\.test/)
assert.match(html, /3/)
assert.match(html, /31000/)
assert.match(html, /Login ผิด/)
assert.match(html, /Login สำเร็จ/)
assert.match(html, /เลื่อนเวลา/)
assert.match(html, /Reset Simulation/)
```

In `tests/full-stack-lab-workspace.test.js`, use a fake runtime and assert source-level integration plus SSR labels:

```js
assert.match(html, /Compile & Apply/)
assert.match(html, /Frontend/)
assert.match(html, /Backend/)
assert.match(html, /APP PREVIEW/)
assert.match(html, /SYSTEM INSPECTOR/)
assert.match(source, /createRateLimitArgs/)
assert.match(source, /applyRateLimitOutput/)
assert.match(source, /writeV3Draft/)
assert.match(source, /RESET_SIMULATION/)
assert.match(source, /RESET_CODE/)
assert.match(source, /RESET_ALL/)
```

- [ ] **Step 2: Run tests and confirm missing components**

Run:

```powershell
node --test tests/rate-limit-simulation.test.js tests/full-stack-lab-workspace.test.js
```

Expected: FAIL with missing component modules.

- [ ] **Step 3: Implement RateLimitSimulation**

Create `src/components/labs/RateLimitSimulation.jsx`:

```jsx
export default function RateLimitSimulation({
  exercise,
  state,
  disabled,
  onAction,
  onAdvanceTime,
  onReset,
}) {
  const scenario = exercise.simulation.scenario
  const record = state.mockDatabase.attempts.find((item) => item.identity === scenario.identity)
  const locked = record.lockedUntil > state.now
  return (
    <section className="rate-limit-simulation pixel-frame" aria-labelledby="rate-limit-preview-title">
      <header>
        <div><span>APP PREVIEW</span><h2 id="rate-limit-preview-title">Login Lab</h2></div>
        <strong>{locked ? 'ล็อกอยู่' : 'พร้อมทดลอง'}</strong>
      </header>
      <div className="rate-limit-simulation__app">
        <form onSubmit={(event) => { event.preventDefault(); onAction('LOGIN_FAILURE') }}>
          <label>
            {scenario.identityLabel}
            <input value={scenario.identity} readOnly />
          </label>
          <label>
            Password
            <input value="mock-password" readOnly type="password" />
          </label>
          <button type="submit" disabled={disabled}>Login ผิด</button>
          <button type="button" disabled={disabled} onClick={() => onAction('LOGIN_SUCCESS')}>Login สำเร็จ</button>
        </form>
        <section aria-labelledby="rate-db-title">
          <h3 id="rate-db-title">Mock Database</h3>
          <dl>
            <div><dt>identity</dt><dd>{record.identity}</dd></div>
            <div><dt>failures</dt><dd>{record.failures}</dd></div>
            <div><dt>lockedUntil</dt><dd>{record.lockedUntil}</dd></div>
            <div><dt>server now</dt><dd>{state.now}</dd></div>
          </dl>
        </section>
      </div>
      <footer>
        <button type="button" onClick={() => onAdvanceTime(10000)}>เลื่อนเวลา +10 วินาที</button>
        <button type="button" onClick={onReset}>Reset Simulation</button>
      </footer>
    </section>
  )
}
```

- [ ] **Step 4: Implement FullStackLabWorkspace**

Create `src/components/labs/FullStackLabWorkspace.jsx` with this orchestration:

```jsx
import { useEffect, useMemo, useReducer, useState } from 'react'
import FullStackEditor from './FullStackEditor'
import LabChecks from './LabChecks'
import RateLimitSimulation from './RateLimitSimulation'
import SystemInspector from './SystemInspector'
import { applyRateLimitOutput, createRateLimitArgs } from '../../lab-simulations/rate-limiting-model'
import { createLabSession, reduceLabSession } from '../../lab-session/lab-session'
import { clearV3Draft, readV3Draft, writeV3Draft } from '../../lab-session/v3-drafts'

export default function FullStackLabWorkspace({ exercise, runtime }) {
  const initialDraft = useMemo(() => readV3Draft(exercise.id), [exercise.id])
  const [state, dispatch] = useReducer(
    reduceLabSession,
    null,
    () => createLabSession(exercise, initialDraft),
  )
  const [activeLayer, setActiveLayer] = useState('backend')

  useEffect(() => {
    writeV3Draft(exercise.id, state.sources)
  }, [exercise.id, state.sources])

  useEffect(() => () => runtime.dispose(), [runtime])

  async function compileAndApply() {
    dispatch({ type: 'COMPILE_START' })
    const result = await runtime.compile({
      files: {
        frontend: { ...exercise.files.frontend, source: state.sources.frontend },
        backend: { ...exercise.files.backend, source: state.sources.backend },
      },
      exercise,
    })
    dispatch({ type: 'COMPILE_RESULT', result })
  }

  async function runAction(type) {
    if (!state.activeBuildId) return
    const action = { type }
    const args = createRateLimitArgs({ exercise, state, action })
    const result = await runtime.dispatch({ buildId: state.activeBuildId, args })
    if (!result.ok) {
      dispatch({
        type: 'SIMULATION_RESULT',
        mockDatabase: state.mockDatabase,
        trace: {
          browser: { action: type },
          request: {},
          backendDecision: { error: result.error },
          databaseChanges: { before: null, after: null },
          response: { status: 500 },
          ui: { state: 'error' },
          securityFindings: [{ id: 'runtime-error', severity: 'danger', message: result.error }],
        },
      })
      return
    }
    const next = applyRateLimitOutput({ exercise, state, action, output: result.output })
    dispatch({ type: 'SIMULATION_RESULT', ...next })
  }

  function resetCode() {
    clearV3Draft(exercise.id)
    dispatch({ type: 'RESET_CODE', exercise })
  }

  return (
    <main className="full-stack-lab-workspace">
      <section className="full-stack-lab-brief pixel-frame">
        <span>{exercise.stage}</span>
        <h1>{exercise.title}</h1>
        <p>{exercise.story}</p>
        <dl>
          <div><dt>Threat</dt><dd>{exercise.threat}</dd></div>
          <div><dt>Protected Asset</dt><dd>{exercise.protectedAsset}</dd></div>
          <div><dt>Security Decision</dt><dd>{exercise.securityDecision}</dd></div>
        </dl>
        <ul>{exercise.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </section>
      <div className="full-stack-lab-workspace__grid">
        <FullStackEditor
          exercise={exercise}
          sources={state.sources}
          activeLayer={activeLayer}
          onLayerChange={setActiveLayer}
          onSourceChange={(layer, source) => dispatch({ type: 'EDIT_FILE', layer, source })}
        />
        <div className="full-stack-lab-workspace__preview">
          <button type="button" onClick={compileAndApply} disabled={state.compiling}>
            {state.compiling ? 'กำลัง Compile…' : 'Compile & Apply'}
          </button>
          <RateLimitSimulation
            exercise={exercise}
            state={state}
            disabled={!state.activeBuildId}
            onAction={runAction}
            onAdvanceTime={(milliseconds) => dispatch({ type: 'ADVANCE_TIME', milliseconds })}
            onReset={() => dispatch({ type: 'RESET_SIMULATION', exercise })}
          />
        </div>
      </div>
      <LabChecks compileResult={state.lastCompile} buildStatus={state.buildStatus} />
      <SystemInspector trace={state.lastTrace} history={state.history} />
      <section className="full-stack-lab-resets" aria-label="Reset controls">
        <button type="button" onClick={() => dispatch({ type: 'RESET_SIMULATION', exercise })}>Reset Simulation</button>
        <button type="button" onClick={resetCode}>Reset Code</button>
        <button type="button" onClick={() => { clearV3Draft(exercise.id); dispatch({ type: 'RESET_ALL', exercise }) }}>Reset All in Exercise</button>
      </section>
    </main>
  )
}
```

- [ ] **Step 5: Run component and state tests**

Run:

```powershell
node --test tests/rate-limit-simulation.test.js tests/full-stack-lab-workspace.test.js tests/lab-session.test.js tests/rate-limiting-model.test.js
```

Expected: all tests pass.

- [ ] **Step 6: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/components/labs tests/rate-limit-simulation.test.js tests/full-stack-lab-workspace.test.js
git status --short
```

Expected: no whitespace errors.

---

### Task 9: Add the isolated v3 preview route and exercise navigation

**Files:**
- Create: `src/curriculum-mode.js`
- Create: `src/components/labs/RateLimitPilotPage.jsx`
- Modify: `src/App.jsx`
- Create: `tests/curriculum-mode.test.js`
- Create: `tests/rate-limit-pilot-page.test.js`
- Modify: `tests/course-integration.test.js`

**Interfaces:**
- Produces: `readCurriculumMode(search?)`.
- Preview route: `/?curriculum=v3&concept=rate-limiting`.
- Legacy course remains unchanged for every other URL.

- [ ] **Step 1: Write routing and pilot page tests**

Create `tests/curriculum-mode.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'

import { readCurriculumMode } from '../src/curriculum-mode.js'

test('enables only the explicit v3 Rate Limiting preview query', () => {
  assert.deepEqual(readCurriculumMode('?curriculum=v3&concept=rate-limiting'), {
    version: 'v3',
    conceptId: 'rate-limiting',
  })
  assert.deepEqual(readCurriculumMode('?curriculum=v3'), { version: 'legacy', conceptId: null })
  assert.deepEqual(readCurriculumMode(''), { version: 'legacy', conceptId: null })
})
```

Create a Vite SSR test for `RateLimitPilotPage` that asserts:

```js
assert.match(html, /หลักสูตรใหม่ · Authentication/)
assert.match(html, /Rate Limiting/)
assert.match(html, /1\/5/)
assert.match(html, /ตัวอย่าง/)
assert.match(html, /ฝึกตาม/)
assert.match(html, /Edge Cases/)
```

Add source assertions to `tests/course-integration.test.js`:

```js
assert.match(app, /readCurriculumMode/)
assert.match(app, /RateLimitPilotPage/)
assert.match(app, /mode\.version === 'v3'/)
```

- [ ] **Step 2: Run tests and confirm missing route/page**

Run:

```powershell
node --test tests/curriculum-mode.test.js tests/rate-limit-pilot-page.test.js tests/course-integration.test.js
```

Expected: FAIL for missing modules and App integration.

- [ ] **Step 3: Implement the query parser**

Create `src/curriculum-mode.js`:

```js
export function readCurriculumMode(search = globalThis.location?.search ?? '') {
  const params = new URLSearchParams(search)
  return params.get('curriculum') === 'v3' && params.get('concept') === 'rate-limiting'
    ? { version: 'v3', conceptId: 'rate-limiting' }
    : { version: 'legacy', conceptId: null }
}
```

- [ ] **Step 4: Implement the pilot page**

Create `src/components/labs/RateLimitPilotPage.jsx`:

```jsx
import { useMemo, useState } from 'react'
import { rateLimitingConcept } from '../../data/curriculum-v3'
import { createBrowserWorkerRuntime } from '../../lab-runtime/browser-worker-runtime'
import FullStackLabWorkspace from './FullStackLabWorkspace'

const STAGE_LABELS = {
  'worked-example': 'ตัวอย่าง',
  'guided-copy': 'ฝึกตาม',
  'reduced-guidance': 'ลดคำใบ้',
  'edge-cases': 'Edge Cases',
  'independent-adaptation': 'ประยุกต์',
}

export default function RateLimitPilotPage() {
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const exercise = rateLimitingConcept.exercises[exerciseIndex]
  const runtime = useMemo(() => createBrowserWorkerRuntime(), [exercise.id])

  return (
    <section className="rate-limit-pilot-page">
      <header className="rate-limit-pilot-page__header">
        <a href="/">← กลับหลักสูตรปัจจุบัน</a>
        <span>หลักสูตรใหม่ · Authentication</span>
        <h1>Rate Limiting</h1>
        <p>{exerciseIndex + 1}/5 · ฝึก Security Decision เดิมในห้าสถานการณ์</p>
      </header>
      <nav aria-label="เลือกสถานการณ์ Rate Limiting">
        {rateLimitingConcept.exercises.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-current={index === exerciseIndex ? 'step' : undefined}
            onClick={() => setExerciseIndex(index)}
          >
            <span>{index + 1}</span>
            <strong>{STAGE_LABELS[item.stage]}</strong>
            <small>{item.title}</small>
          </button>
        ))}
      </nav>
      <FullStackLabWorkspace key={exercise.id} exercise={exercise} runtime={runtime} />
    </section>
  )
}
```

- [ ] **Step 5: Integrate the preview route in App**

Add imports to `src/App.jsx`:

```js
import { readCurriculumMode } from './curriculum-mode'
import RateLimitPilotPage from './components/labs/RateLimitPilotPage'
```

At the start of `App`, compute the mode without changing legacy state:

```js
export default function App() {
  const mode = useMemo(() => readCurriculumMode(), [])
```

Immediately before the existing `return (` that renders `GameShell`, add:

```jsx
  if (mode.version === 'v3') {
    return <RateLimitPilotPage />
  }
```

All existing hooks remain unconditional and in their original order.

- [ ] **Step 6: Run route and integration tests**

Run:

```powershell
node --test tests/curriculum-mode.test.js tests/rate-limit-pilot-page.test.js tests/course-integration.test.js
```

Expected: all tests pass; legacy integration assertions remain green.

- [ ] **Step 7: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/curriculum-mode.js src/components/labs/RateLimitPilotPage.jsx src/App.jsx tests/curriculum-mode.test.js tests/rate-limit-pilot-page.test.js tests/course-integration.test.js
git status --short
```

Expected: no whitespace errors.

---

### Task 10: Add responsive pixel styling and accessibility contracts

**Files:**
- Create: `src/styles/full-stack-lab.css`
- Modify: `src/main.jsx`
- Create: `tests/full-stack-lab-css.test.js`
- Modify: `tests/typography.test.js`

**Interfaces:**
- Produces CSS classes used by Tasks 7–9.
- Imports after existing pixel styles so the lab can reuse semantic tokens without weakening legacy rules.

- [ ] **Step 1: Write CSS contract tests**

Create `tests/full-stack-lab-css.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles/full-stack-lab.css', import.meta.url), 'utf8')
const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8')

test('loads the full-stack lab styles after existing pixel styles', () => {
  assert.match(main, /pixel-responsive\.css[\s\S]*full-stack-lab\.css/)
})

test('uses a bounded two-column desktop grid and one-column mobile flow', () => {
  assert.match(css, /\.full-stack-lab-workspace__grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(320px,\s*0\.8fr\)/)
  assert.match(css, /@media \(max-width:\s*900px\)[\s\S]*\.full-stack-lab-workspace__grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/)
})

test('prevents inspector, editor, and mock database overflow', () => {
  assert.match(css, /\.full-stack-editor,[\s\S]*\.system-inspector\s*\{[^}]*min-width:\s*0/)
  assert.match(css, /\.system-inspector pre\s*\{[^}]*overflow-x:\s*auto/)
  assert.match(css, /@media \(max-width:\s*480px\)[\s\S]*max-width:\s*100%/)
})

test('defines focus, non-color status, and reduced-motion behavior', () => {
  assert.match(css, /:focus-visible\s*\{[^}]*outline:/)
  assert.match(css, /\.lab-build-status--insecure::before\s*\{[^}]*content:\s*['"]⚠['"]/)
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)/)
})
```

Extend `tests/typography.test.js` with assertions that Full-stack Lab body copy is at least 18px, editor remains 17px, controls remain 16px, and metadata remains 14px.

- [ ] **Step 2: Run CSS tests and confirm missing stylesheet**

Run:

```powershell
node --test tests/full-stack-lab-css.test.js tests/typography.test.js
```

Expected: FAIL because the stylesheet and import do not exist.

- [ ] **Step 3: Implement the stylesheet**

Create `src/styles/full-stack-lab.css` using existing tokens:

```css
.rate-limit-pilot-page,
.full-stack-lab-workspace {
  width: 100%;
  min-width: 0;
}

.rate-limit-pilot-page {
  display: grid;
  gap: 24px;
  padding: 24px;
}

.rate-limit-pilot-page__header,
.full-stack-lab-brief,
.full-stack-editor,
.rate-limit-simulation,
.lab-checks,
.system-inspector {
  min-width: 0;
}

.rate-limit-pilot-page > nav {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
}

.rate-limit-pilot-page > nav button,
.full-stack-editor__tabs button {
  min-width: 0;
  font-size: 16px;
}

.full-stack-lab-workspace {
  display: grid;
  gap: 18px;
}

.full-stack-lab-workspace__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 0.8fr);
  gap: 16px;
  align-items: stretch;
}

.full-stack-editor,
.full-stack-lab-workspace__preview,
.system-inspector {
  min-width: 0;
}

.full-stack-editor__tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.full-stack-editor__tabs button[aria-selected='true'] {
  background: var(--pixel-accent);
  color: var(--pixel-on-bright);
}

.rate-limit-simulation__app {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(220px, 0.7fr);
  gap: 16px;
}

.rate-limit-simulation input,
.rate-limit-simulation button,
.full-stack-lab-resets button {
  max-width: 100%;
  font-size: 16px;
}

.full-stack-lab-brief p,
.rate-limit-simulation p,
.system-inspector p,
.lab-checks p {
  font-size: 18px;
}

.full-stack-lab-brief small,
.full-stack-editor small,
.system-inspector small {
  font-size: 14px;
}

.lab-build-status--insecure::before {
  content: '⚠';
  margin-inline-end: 0.5ch;
}

.lab-build-status--secure::before {
  content: '✓';
  margin-inline-end: 0.5ch;
}

.system-inspector__flow {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.system-inspector pre {
  max-width: 100%;
  overflow-x: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.rate-limit-pilot-page :focus-visible {
  outline: 3px solid var(--pixel-warning);
  outline-offset: 3px;
}

@media (max-width: 900px) {
  .full-stack-lab-workspace__grid,
  .rate-limit-simulation__app,
  .system-inspector__flow {
    grid-template-columns: minmax(0, 1fr);
  }
  .rate-limit-pilot-page > nav {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .rate-limit-pilot-page {
    max-width: 100%;
    padding: 12px;
  }
  .rate-limit-pilot-page > nav {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .rate-limit-pilot-page *,
  .full-stack-lab-workspace * {
    scroll-behavior: auto;
    transition: none;
    animation: none;
  }
}
```

Add after the existing pixel style imports in `src/main.jsx`:

```js
import './styles/full-stack-lab.css'
```

- [ ] **Step 4: Run CSS and typography tests**

Run:

```powershell
node --test tests/full-stack-lab-css.test.js tests/typography.test.js
```

Expected: all tests pass.

- [ ] **Step 5: Review the task diff without staging**

Run:

```powershell
git diff --check -- src/styles/full-stack-lab.css src/main.jsx tests/full-stack-lab-css.test.js tests/typography.test.js
git status --short
```

Expected: no whitespace errors.

---

### Task 11: Complete end-to-end verification and beginner-persona review

**Files:**
- Create: `docs/reviews/2026-07-24-rate-limiting-pilot-beginner-review.md`
- Modify only if review finds an evidenced defect: files created or modified in Tasks 1–10 and their focused tests.

**Interfaces:**
- Consumes the preview URL `http://127.0.0.1:5173/?curriculum=v3&concept=rate-limiting`.
- Produces a review record with observed task completion, confusion points, and final acceptance evidence.

- [ ] **Step 1: Run every focused Phase 1 test**

Run:

```powershell
node --test tests/curriculum-v3-schema.test.js tests/rate-limiting-curriculum.test.js tests/lab-runtime-engine.test.js tests/browser-worker-runtime.test.js tests/v3-drafts.test.js tests/lab-session.test.js tests/rate-limiting-model.test.js tests/javascript-code-editor.test.js tests/full-stack-editor.test.js tests/lab-checks.test.js tests/system-inspector.test.js tests/rate-limit-simulation.test.js tests/full-stack-lab-workspace.test.js tests/curriculum-mode.test.js tests/rate-limit-pilot-page.test.js tests/full-stack-lab-css.test.js
```

Expected: all focused tests pass.

- [ ] **Step 2: Run full project verification**

Run each command separately:

```powershell
npm test
```

Expected: zero failed tests.

```powershell
npm run lint
```

Expected: zero ESLint errors.

```powershell
npm run build
```

Expected: Vite production build succeeds and emits the bundled Lab Runtime worker.

Restore generated tracked output after inspection:

```powershell
git restore --source=HEAD --worktree -- dist/index.html
```

- [ ] **Step 3: Start the app and perform the beginner path**

Open:

```text
http://127.0.0.1:5173/?curriculum=v3&concept=rate-limiting
```

Use this exact persona:

```text
ชื่อ: เมย์
พื้นฐาน: เขียน if/return ได้ แต่ยังไม่เคยทำ Backend Security
เป้าหมาย: เข้าใจว่าทำไม Rate Limit ต้องนับและล็อกที่ Backend
```

Perform:

1. Read Exercise 1 without opening any hidden solution.
2. Click Compile & Apply with the original secure code.
3. Click Login ผิด until the limit and confirm the UI locks.
4. Change `shouldLock` to `false` following the `TRY` comment.
5. Compile & Apply and confirm the build says `ทดลองได้ แต่ยังไม่ปลอดภัย`.
6. Click Login ผิด beyond the limit and observe no lock plus a Security Finding.
7. Reset Code, Compile & Apply, and confirm secure behavior returns.
8. Move to Exercises 2–5 and confirm the same mental model remains while guidance decreases.
9. Repeat at viewport 390×844 using keyboard-only navigation.

- [ ] **Step 4: Write the beginner review**

Create `docs/reviews/2026-07-24-rate-limiting-pilot-beginner-review.md` with this structure and replace each observation with evidence from the run:

```markdown
# Rate Limiting Pilot Beginner Review

## Persona

เมย์ — เขียน if/return ได้ แต่ยังไม่เคยทำ Backend Security

## Acceptance Path

- Secure example applied:
- UI locked at the configured threshold:
- Insecure syntax-valid build applied:
- Security finding matched the observed behavior:
- Reset restored the secure reference:
- Exercises 2–5 preserved the same decision pattern:

## Beginner Clarity

- What the learner understood without help:
- First point of confusion:
- Copy that removed the confusion:
- Whether Frontend read-only versus Backend editable was clear:
- Whether Mock Database versus external database was clear:

## Accessibility and Mobile

- Keyboard path:
- Status announcements:
- 390×844 overflow:
- Reduced motion:

## Final Decision

Accepted or needs revision, followed by concrete evidence.
```

- [ ] **Step 5: Fix only evidenced review defects and re-run affected tests**

For every review defect:

1. Add or update a focused failing test that reproduces the defect.
2. Run that test and observe failure.
3. Apply the smallest UI, copy, state, or CSS correction.
4. Run the focused test and observe pass.
5. Repeat the beginner path at the affected step.

- [ ] **Step 6: Run final verification after review corrections**

Run:

```powershell
npm test
npm run lint
npm run build
git restore --source=HEAD --worktree -- dist/index.html
git diff --check
git status --short
```

Expected:

- Tests, lint, and build pass.
- No generated `dist/index.html` change remains.
- `SKILL.md` and the existing dirty spec remain untouched.
- All Phase 1 source, test, style, and review files remain uncommitted for the user.

## Phase 1 Completion Gate

Phase 1 is complete only when:

- Five Rate Limiting exercises validate in the required order.
- Worked Example passes and contains `WHAT`, `WHY`, and `TRY`.
- Four practice starters compile and fail the intended lock policy.
- Five official solutions pass behavior and security tests.
- Syntax-valid insecure code becomes an Active Build.
- Rejected candidates preserve the previous Active Build.
- Login actions mutate only isolated in-memory Mock DB state.
- The Inspector shows Browser, Request, Backend Decision, Mock Database, Response, UI, and Security Findings.
- Preview route works without changing the legacy default course.
- Full tests, lint, build, beginner review, accessibility checks, and mobile checks pass.
- No Git commit, stage, or push was performed.
