# Secure Quest Five-Island Course Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the existing five-island lesson content with optional Theory, five-question Quizzes, and 25 backend-centric/browser-visible Labs while preserving the safe runner boundary and Lab-only Final Boss unlock.

**Architecture:** Each island becomes one validated data module containing its overview, Theory, Common Mistakes, Quiz, Labs, guides, and simulation metadata. React renders a four-tab Island Hub; learner code still runs only in the short-lived Web Worker, which returns a structured preview result for a safe Browser → Request → Server → Response visualization. Versioned `sessionStorage` progress derives XP from canonical Lab and Quiz identifiers and never trusts a saved XP total.

**Tech Stack:** React 19, JavaScript ES modules, Vite 6, Node test runner, Express 5 training API, Web Worker runner, ESLint.

## Global Constraints

- Implement Islands 1–5 only; defer Islands 6–7 and the free-play playground.
- Every island has Overview, Theory, Quiz, and Lab tabs that are freely accessible.
- Theory awards no XP and never gates Quiz, Lab, or Final Boss.
- Every island has exactly five Quiz questions and five Labs.
- Quiz awards 10 XP per question only on its first correct answer; 4/5 marks the Quiz passed.
- Every Lab awards 100 XP once; only 25/25 Labs unlock Final Boss; Final Boss awards 500 XP.
- Maximum XP is 3,250.
- Learners edit exactly one labelled Browser or Server function per Lab.
- Learner code never executes in Express and never receives network, storage, DOM, database, filesystem, or shell access.
- XSS, SQL Injection, Path Traversal, cookie, CORS, and access-control behavior must be structured simulations using mock data.
- Learner-facing copy and runner test labels remain Thai.
- Preserve the 1.5-second Lab timeout, 2-second Final timeout, reduced-motion behavior, keyboard access, and 390×844 no-horizontal-overflow contract.
- Progress, Quiz state, best scores, and drafts survive refresh through `sessionStorage` and reset with a new tab session.
- Do not stage or commit the user's existing `SKILL.md` or `src/imgs/SClogo1.png` changes.
- Run `npm test`, `npm run lint`, and `npm run build` before completion.

## File Structure

### New data and validation files

- `src/data/course-schema.js` — validates island, Theory, Quiz, Lab, guide, and simulation records.
- `src/data/islands/untrusted-input.js` — Island 1 content and five Labs.
- `src/data/islands/authentication.js` — Island 2 content and five Labs.
- `src/data/islands/access-control.js` — Island 3 content and five Labs.
- `src/data/islands/session-security.js` — Island 4 content and five Labs.
- `src/data/islands/secure-configuration.js` — Island 5 content and five Labs.
- `src/data/islands/index.js` — ordered island exports, canonical Quiz IDs, and generated Lab guide map.
- `tests/course-schema.test.js` — complete course-shape and safety validation.

### New UI and model files

- `src/quiz.js` — answer checking, correct-ID canonicalization, best scores, and Quiz XP helpers.
- `src/components/game/IslandHub.jsx` — Overview/Theory/Quiz/Lab orchestration.
- `src/components/game/TheoryPanel.jsx` — optional Theory and Common Mistakes.
- `src/components/game/QuizPanel.jsx` — five-question interaction and feedback.
- `src/components/game/SecurityFlow.jsx` — safe Browser/Request/Server/Response preview.
- `src/training-api.js` — fixed health-check helper and learner-facing unavailable-state copy.
- `src/runner-engine.js` — pure challenge evaluation used by the Web Worker and directly testable with fixed fixtures.
- `tests/quiz.test.js` — duplicate-resistant Quiz scoring.
- `tests/island-hub.test.js` — navigation and optional-content behavior.
- `tests/theory-panel.test.js` — Theory and Common Mistakes rendering.
- `tests/quiz-panel.test.js` — Quiz behavior and accessible feedback.
- `tests/security-flow.test.js` — structured preview rendering and unsafe-sink regression.

### Existing files to modify

- `src/data/course.js` — replace the large Lab array with ordered island imports; preserve the approved existing Final Boss and glossary exports.
- `src/data/course-guides.js` — generate Lab guides from island exercises and preserve the Final Boss guide.
- `src/guide-validator.js` — validate the new guide records without changing beginner step limits.
- `src/progress.js` — use version-2 structured progress and derive Lab, Quiz, and Final XP.
- `src/runner.js` and `src/runner.worker.js` — accept one optional structured preview case and return its normalized result.
- `src/App.jsx` — hold structured progress, enter Island Hub, award Quiz/Lab XP, and render structured simulations.
- `src/components/game/GameShell.jsx` — label the Lab destination as the current island and correct the footer backend description.
- `src/components/game/WorldMap.jsx` and `src/components/game/MissionCard.jsx` — open Learning Hubs and show separate Lab and Quiz progress.
- `src/components/game/QuestHeader.jsx`, `src/components/game/QuestLog.jsx`, and `src/components/game/CodeBattleConsole.jsx` — show the Lab mission selector and Browser/Server ownership label.
- `src/styles/pixel-lab.css`, `src/styles/pixel-map.css`, and `src/styles/pixel-responsive.css` — style the Hub, Theory, Quiz, flow, and responsive states.
- Existing related tests — update canonical IDs, XP totals, navigation copy, and integration assertions.
- `README.md` — document the redesigned course and safe simulation boundary.

---

### Task 1: Define and validate the island contract

**Files:**
- Create: `src/data/course-schema.js`
- Create: `tests/course-schema.test.js`

**Interfaces:**
- Produces: `validateCourse(islands): string[]`, `getQuizQuestionIds(islands): string[]`, and `getLabIds(islands): string[]`.
- Consumes: plain island records with `theory.sections`, `commonMistakes`, `quiz`, and `exercises`.

- [ ] **Step 1: Write the failing schema tests**

Create a minimal valid fixture and assert the exact invariants:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { validateCourse, getQuizQuestionIds, getLabIds } from '../src/data/course-schema.js'

const validQuestion = {
  id: 'quiz-1-1',
  prompt: 'ส่วนใดต้องตรวจ request?',
  choices: [
    { id: 'a', text: 'Backend', feedback: 'ถูกต้อง' },
    { id: 'b', text: 'CSS', feedback: 'CSS ไม่ได้ตรวจ request' },
    { id: 'c', text: 'รูปภาพ', feedback: 'รูปภาพไม่ใช่ trust boundary' },
    { id: 'd', text: 'Font', feedback: 'Font ไม่ได้ตรวจ request' },
  ],
  correctChoiceId: 'a',
  explanation: 'Backend ต้องตรวจทุก request แม้ frontend จะตรวจแล้ว',
}

const validLab = {
  id: 'lab-1-1',
  layer: 'server',
  title: 'ตรวจ input',
  guide: { mode: 'walkthrough', beforeYouCode: { input: 'request', output: 'ผลตรวจ', example: 'input → output' }, steps: [] },
  simulation: { kind: 'request', preview: { args: ['  Nut  '], expected: 'Nut' } },
}

const validIsland = {
  id: 'untrusted-input', number: 1, worldName: 'Untrusted Input',
  overview: 'ข้อมูลจากผู้ใช้เชื่อถือไม่ได้',
  theory: { sections: [{ id: 'trust', title: 'Never Trust Input', body: ['ตรวจทุก request'] }] },
  commonMistakes: [{ id: 'frontend-only', title: 'ตรวจเฉพาะ frontend', explanation: 'ยิง API ตรงได้' }],
  quiz: Array.from({ length: 5 }, (_, index) => ({ ...validQuestion, id: `quiz-1-${index + 1}` })),
  exercises: Array.from({ length: 5 }, (_, index) => ({ ...validLab, id: `lab-1-${index + 1}` })),
}

test('accepts five complete islands and returns canonical IDs', () => {
  const islands = Array.from({ length: 5 }, (_, index) => ({
    ...validIsland,
    id: `island-${index + 1}`,
    number: index + 1,
    quiz: validIsland.quiz.map((question, questionIndex) => ({ ...question, id: `quiz-${index + 1}-${questionIndex + 1}` })),
    exercises: validIsland.exercises.map((lab, labIndex) => ({ ...lab, id: `lab-${index + 1}-${labIndex + 1}` })),
  }))
  assert.deepEqual(validateCourse(islands), [])
  assert.equal(getQuizQuestionIds(islands).length, 25)
  assert.equal(getLabIds(islands).length, 25)
})

test('rejects duplicate IDs, missing feedback, wrong counts, and invalid layers', () => {
  const broken = { ...validIsland, exercises: [{ ...validLab, layer: 'database' }] }
  const errors = validateCourse([broken])
  assert.ok(errors.some((error) => error.includes('exactly 5 islands')))
  assert.ok(errors.some((error) => error.includes('exactly 5 Labs')))
  assert.ok(errors.some((error) => error.includes('layer')))
})
```

- [ ] **Step 2: Run the test and verify the missing-module failure**

Run: `node --test tests/course-schema.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/data/course-schema.js`.

- [ ] **Step 3: Implement the validator and ID helpers**

Implement deterministic validation that checks five islands, unique IDs, non-empty Theory/Common Mistakes, exactly five Quiz questions and Labs per island, four choices per Quiz question, a matching correct choice, feedback on all choices, valid `browser|server` layers, and structured simulation fields. Return errors instead of throwing so tests can report every bad record.

```js
const text = (value) => typeof value === 'string' && value.trim().length > 0

export function getQuizQuestionIds(islands) {
  return (Array.isArray(islands) ? islands : [])
    .flatMap((island) => (Array.isArray(island?.quiz) ? island.quiz : []))
    .map((question) => question.id)
}

export function getLabIds(islands) {
  return (Array.isArray(islands) ? islands : [])
    .flatMap((island) => (Array.isArray(island?.exercises) ? island.exercises : []))
    .map((exercise) => exercise.id)
}

export function validateCourse(islands) {
  const errors = []
  const records = Array.isArray(islands) ? islands : []
  if (records.length !== 5) errors.push('course must contain exactly 5 islands')

  for (const [islandIndex, island] of records.entries()) {
    const path = `islands[${islandIndex}]`
    if (!text(island?.id)) errors.push(`${path}.id is required`)
    if (!text(island?.overview)) errors.push(`${path}.overview is required`)
    if (!Array.isArray(island?.theory?.sections) || island.theory.sections.length === 0) {
      errors.push(`${path}.theory.sections must not be empty`)
    }
    if (!Array.isArray(island?.commonMistakes) || island.commonMistakes.length === 0) {
      errors.push(`${path}.commonMistakes must not be empty`)
    }

    const quiz = Array.isArray(island?.quiz) ? island.quiz : []
    if (quiz.length !== 5) errors.push(`${path} must contain exactly 5 Quiz questions`)
    for (const [questionIndex, question] of quiz.entries()) {
      const questionPath = `${path}.quiz[${questionIndex}]`
      const choices = Array.isArray(question?.choices) ? question.choices : []
      if (!text(question?.id) || !text(question?.prompt) || !text(question?.explanation)) {
        errors.push(`${questionPath} requires id, prompt, and explanation`)
      }
      if (choices.length !== 4) errors.push(`${questionPath}.choices must contain exactly 4 choices`)
      if (!choices.some((choice) => choice.id === question?.correctChoiceId)) {
        errors.push(`${questionPath}.correctChoiceId must match one choice`)
      }
      if (choices.some((choice) => !text(choice?.id) || !text(choice?.text) || !text(choice?.feedback))) {
        errors.push(`${questionPath} choices require id, text, and feedback`)
      }
    }

    const labs = Array.isArray(island?.exercises) ? island.exercises : []
    if (labs.length !== 5) errors.push(`${path} must contain exactly 5 Labs`)
    for (const [labIndex, lab] of labs.entries()) {
      const labPath = `${path}.exercises[${labIndex}]`
      if (!text(lab?.id) || !text(lab?.functionName)) errors.push(`${labPath} requires id and functionName`)
      if (!['browser', 'server'].includes(lab?.layer)) errors.push(`${labPath}.layer must be browser or server`)
      if (!lab?.guide || !lab?.simulation || !Array.isArray(lab.simulation?.preview?.args)) {
        errors.push(`${labPath} requires guide and structured simulation preview`)
      }
    }
  }

  const allIds = [...records.map((island) => island.id), ...getQuizQuestionIds(records), ...getLabIds(records)]
  if (new Set(allIds).size !== allIds.length) errors.push('course IDs must be unique')
  return errors
}
```

- [ ] **Step 4: Run the focused test**

Run: `node --test tests/course-schema.test.js`

Expected: PASS.

- [ ] **Step 5: Commit the contract**

```powershell
git add src/data/course-schema.js tests/course-schema.test.js
git commit -m "test: define five-island course contract"
```

### Task 2: Replace Island 1 with Untrusted Input

**Files:**
- Create: `src/data/islands/untrusted-input.js`
- Modify: `tests/course-schema.test.js`

**Interfaces:**
- Produces: `untrustedInputIsland` matching the Task 1 contract.
- Produces Lab IDs `input-1-validation`, `input-2-allowlist`, `input-3-xss`, `input-4-sql`, and `input-5-path`.
- Produces Quiz IDs `input-quiz-1` through `input-quiz-5`.

- [ ] **Step 1: Extend the failing test with Island 1 requirements**

Assert its exact curriculum and that every official solution returns the expected values:

```js
assert.deepEqual(untrustedInputIsland.exercises.map((lab) => lab.functionName), [
  'validateProfileRequest',
  'allowlistedSort',
  'renderCommentText',
  'buildUserLookup',
  'resolveDownloadPath',
])
assert.deepEqual(untrustedInputIsland.exercises.map((lab) => lab.layer), [
  'server', 'server', 'browser', 'server', 'server',
])
assert.ok(untrustedInputIsland.theory.sections.some((section) => section.title.includes('Validation vs Sanitization vs Encoding')))
```

- [ ] **Step 2: Verify the export is missing**

Run: `node --test tests/course-schema.test.js`

Expected: FAIL because `untrusted-input.js` does not exist.

- [ ] **Step 3: Create the complete Island 1 record**

Use these exact Lab behaviors and add at least three Thai-labelled tests to each:

| Lab | Input | Secure output |
|---|---|---|
| `validateProfileRequest(value)` | `{ name, age }` | `{ ok, value: { name: trimmed string, age: integer } }`; accept name length 2–40 and age 13–120 only |
| `allowlistedSort(value)` | arbitrary sort string | return only `newest`, `oldest`, or `popular`; otherwise `newest` |
| `renderCommentText(value)` | comment-like value | `{ sink: 'textContent', text: String(value) }`; never return executable HTML |
| `buildUserLookup(email)` | email-like value | `{ text: 'SELECT id, email FROM users WHERE email = ?', params: [normalizedEmail] }` |
| `resolveDownloadPath(base, requested)` | base and filename | `{ ok: true, path: normalizedChild }` only for a simple filename; reject separators, `..`, and absolute paths |

Theory sections must cover the approved five topics. Common Mistakes must include frontend-only validation, blacklist-only validation, validating before normalization, blanket sanitization, and concatenated queries. Quiz distractors must explicitly explain why validation, sanitization, and encoding are not interchangeable.

Every exercise must include all existing UI fields (`title`, `difficulty`, `example`, `concept`, `story`, `objective`, `functionName`, `starterCode`, `solution`, `explanation`, `syntax`, `hints`, `tests`) plus `layer`, `guide`, and `simulation`. Lab 1 is `example: true`; Labs 2–5 are `false`.

- [ ] **Step 4: Run schema and official-solution tests**

Run: `node --test tests/course-schema.test.js tests/course-guides.test.js`

Expected: Island 1 assertions PASS; the existing aggregate course remains unchanged until Task 7.

- [ ] **Step 5: Commit Island 1**

```powershell
git add src/data/islands/untrusted-input.js tests/course-schema.test.js
git commit -m "feat: redesign untrusted input island"
```

### Task 3: Replace Island 2 with Authentication

**Files:**
- Create: `src/data/islands/authentication.js`
- Modify: `tests/course-schema.test.js`

**Interfaces:**
- Produces: `authenticationIsland`.
- Produces Lab functions `verifyLoginPassword`, `loginResponse`, `checkLoginLimit`, `completeMfaLogin`, and `consumeResetToken`.

- [ ] **Step 1: Add failing curriculum assertions**

```js
assert.deepEqual(authenticationIsland.exercises.map((lab) => lab.functionName), [
  'verifyLoginPassword',
  'loginResponse',
  'checkLoginLimit',
  'completeMfaLogin',
  'consumeResetToken',
])
assert.ok(authenticationIsland.commonMistakes.some((mistake) => mistake.title.includes('Plaintext')))
assert.ok(authenticationIsland.commonMistakes.some((mistake) => mistake.title.includes('MD5')))
```

- [ ] **Step 2: Run and observe the missing export**

Run: `node --test tests/course-schema.test.js`

Expected: FAIL for the missing authentication island.

- [ ] **Step 3: Create the complete Island 2 record**

Implement these modeled behaviors:

| Lab | Secure output |
|---|---|
| `verifyLoginPassword(stored, candidateDigest)` | true only when stored algorithm is `scrypt`, both digests are non-empty, and digests match in the model |
| `loginResponse(userExists, passwordMatches)` | success only when both are true; otherwise the same Thai generic message and status 401 |
| `checkLoginLimit(state, now)` | `{ allowed, retryAfterMs }` based on five attempts in five minutes without permanent account lockout |
| `completeMfaLogin(state)` | authenticated session only when password and MFA states are verified |
| `consumeResetToken(token, now)` | accept only a matching-purpose, unused, unexpired token and return a consumed token state |

Common Mistakes must cover plaintext, MD5, account enumeration, unlimited attempts, permanent easy-to-trigger lockout, and reset tokens without expiry/single use. Browser previews show Login, MFA, and Reset flows without accepting real credentials.

- [ ] **Step 4: Run focused tests**

Run: `node --test tests/course-schema.test.js`

Expected: PASS for both completed island records.

- [ ] **Step 5: Commit Island 2**

```powershell
git add src/data/islands/authentication.js tests/course-schema.test.js
git commit -m "feat: redesign authentication island"
```

### Task 4: Replace Island 3 with Authorization & Access Control

**Files:**
- Create: `src/data/islands/access-control.js`
- Modify: `tests/course-schema.test.js`

**Interfaces:**
- Produces: `accessControlIsland`.
- Produces Lab functions `canReadDocument`, `getAuthorizedDocument`, `hasPermission`, `filterTenantRecords`, and `pickWritableUserFields`.

- [ ] **Step 1: Add failing access-control assertions**

```js
assert.equal(accessControlIsland.worldName, 'Authorization & Access Control')
assert.deepEqual(accessControlIsland.exercises.map((lab) => lab.functionName), [
  'canReadDocument',
  'getAuthorizedDocument',
  'hasPermission',
  'filterTenantRecords',
  'pickWritableUserFields',
])
assert.ok(accessControlIsland.theory.sections.some((section) => section.title.includes('Broken Access Control')))
```

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/course-schema.test.js`

Expected: FAIL because the access-control module is missing.

- [ ] **Step 3: Create the complete Island 3 record**

Implement these policies:

| Lab | Secure policy |
|---|---|
| `canReadDocument(user, document)` | public or owner only; missing identity/resource denies |
| `getAuthorizedDocument(user, requestedId, documents)` | find then authorize; return `{ status: 404 }` for missing and `{ status: 403 }` for unauthorized without leaking content |
| `hasPermission(serverUser, action)` | use a server-side permission map and deny unknown roles/actions |
| `filterTenantRecords(serverUser, records)` | return records matching `serverUser.tenantId` only |
| `pickWritableUserFields(serverUser, input)` | members may update `displayName` and `bio`; only admins may additionally update `role`; never spread input blindly |

Theory distinguishes Broken Access Control, IDOR, BOLA, privilege escalation, tenant isolation, mass assignment, and deny-by-default. Common Mistakes include trusting request roles or URL IDs, skipping ownership checks, and treating hidden UI as authorization.

- [ ] **Step 4: Run focused tests**

Run: `node --test tests/course-schema.test.js`

Expected: PASS for Islands 1–3.

- [ ] **Step 5: Commit Island 3**

```powershell
git add src/data/islands/access-control.js tests/course-schema.test.js
git commit -m "feat: teach authorization and access control"
```

### Task 5: Replace Island 4 with Session, Cookie & CSRF

**Files:**
- Create: `src/data/islands/session-security.js`
- Modify: `tests/course-schema.test.js`

**Interfaces:**
- Produces: `sessionSecurityIsland`.
- Produces Lab functions `createSessionCookie`, `shouldRotateSession`, `isSessionActive`, `validateCsrfRequest`, and `revokeSession`.

- [ ] **Step 1: Add failing session curriculum assertions**

```js
assert.deepEqual(sessionSecurityIsland.exercises.map((lab) => lab.functionName), [
  'createSessionCookie',
  'shouldRotateSession',
  'isSessionActive',
  'validateCsrfRequest',
  'revokeSession',
])
assert.ok(sessionSecurityIsland.theory.sections.some((section) => section.title.includes('CSRF')))
```

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/course-schema.test.js`

Expected: FAIL because the session-security module is missing.

- [ ] **Step 3: Create the complete Island 4 record**

Implement these policies:

| Lab | Secure policy |
|---|---|
| `createSessionCookie(isProduction)` | always `httpOnly: true`, `sameSite: 'Lax'`, `path: '/'`; `secure` follows production HTTPS |
| `shouldRotateSession(event)` | true for login, privilege change, and password change only |
| `isSessionActive(session, now)` | require authenticated, unrevoked, before idle expiry, and before absolute expiry |
| `validateCsrfRequest(request)` | safe methods pass; cookie-authenticated state changes require equal non-empty header/session tokens |
| `revokeSession(session)` | return a model with `revoked: true`, cleared user/session ID, and zero expiries |

The cookie preview is a simulated cookie jar. Theory must state that `HttpOnly` blocks JavaScript reads but does not prevent automatic browser sending, and that SameSite complements rather than universally replaces CSRF tokens.

- [ ] **Step 4: Run focused tests**

Run: `node --test tests/course-schema.test.js`

Expected: PASS for Islands 1–4.

- [ ] **Step 5: Commit Island 4**

```powershell
git add src/data/islands/session-security.js tests/course-schema.test.js
git commit -m "feat: redesign session security island"
```

### Task 6: Replace Island 5 with Secure Configuration

**Files:**
- Create: `src/data/islands/secure-configuration.js`
- Modify: `tests/course-schema.test.js`

**Interfaces:**
- Produces: `secureConfigurationIsland`.
- Produces Lab functions `readConfiguredSecret`, `publicErrorResponse`, `createAuditEvent`, `securityHeaders`, and `corsPolicy`.

- [ ] **Step 1: Add failing configuration assertions**

```js
assert.equal(secureConfigurationIsland.worldName, 'Secure Configuration')
assert.deepEqual(secureConfigurationIsland.exercises.map((lab) => lab.functionName), [
  'readConfiguredSecret',
  'publicErrorResponse',
  'createAuditEvent',
  'securityHeaders',
  'corsPolicy',
])
assert.ok(secureConfigurationIsland.theory.sections.some((section) => section.title === 'CORS ≠ Authentication'))
assert.ok(secureConfigurationIsland.theory.sections.some((section) => section.title === 'CORS ≠ Authorization'))
```

- [ ] **Step 2: Run and verify failure**

Run: `node --test tests/course-schema.test.js`

Expected: FAIL because the secure-configuration module is missing.

- [ ] **Step 3: Create the complete Island 5 record**

Implement these modeled policies:

| Lab | Secure policy |
|---|---|
| `readConfiguredSecret(config, name)` | return a non-empty configured value for an allowlisted name; otherwise `{ ok: false, error: 'CONFIG_MISSING' }` without a fallback secret |
| `publicErrorResponse(error)` | allowlist public codes and statuses; never include stack, SQL, path, token, or internal message |
| `createAuditEvent(event)` | keep time, actor, action, resource, outcome; redact password, token, authorization, and cookie values recursively |
| `securityHeaders(nonce)` | return nosniff, frame denial, referrer policy, and a CSP using the supplied safe nonce token |
| `corsPolicy(origin, allowedOrigins)` | return an allow-origin header only for an exact allowlist match; never reflect arbitrary origins or use wildcard credentials |

Keep CSP and CORS as separate Theory sections and separate concepts. The security-header Lab may include CSP because CSP is delivered as a response header. The CORS Lab must explicitly show a browser decision and explain that direct API clients ignore browser CORS enforcement.

- [ ] **Step 4: Validate all five island modules**

Run: `node --test tests/course-schema.test.js`

Expected: PASS with exactly five islands, 25 Quizzes, and 25 Labs.

- [ ] **Step 5: Commit Island 5**

```powershell
git add src/data/islands/secure-configuration.js tests/course-schema.test.js
git commit -m "feat: teach secure configuration"
```

### Task 7: Activate the new island records and embedded guides

**Files:**
- Create: `src/data/islands/index.js`
- Modify: `src/data/course.js`
- Modify: `src/data/course-guides.js`
- Modify: `src/guide-validator.js`
- Modify: `tests/course-guides.test.js`
- Modify: `tests/guide-validator.test.js`

**Interfaces:**
- Produces: `islands`, `quizQuestionIds`, `labIds`, and `islandGuides` from `src/data/islands/index.js`.
- Preserves: `labs`, `finalProject`, `glossary`, and `totalLabExercises` public exports from `src/data/course.js`.
- Preserves: `courseGuides[challengeId]` for all 25 Labs plus Final Boss.

- [ ] **Step 1: Write failing aggregate assertions**

```js
assert.deepEqual(labs.map((lab) => lab.id), [
  'untrusted-input',
  'authentication',
  'access-control',
  'session-security',
  'secure-configuration',
])
assert.equal(totalLabExercises, 25)
assert.equal(labs.flatMap((lab) => lab.quiz).length, 25)
assert.equal(Object.keys(courseGuides).length, 26)
assert.deepEqual(validateCourse(labs), [])
assert.deepEqual(validateCourseGuides(labs, finalProject, courseGuides), [])
```

- [ ] **Step 2: Run and confirm old IDs fail**

Run: `node --test tests/course-schema.test.js tests/course-guides.test.js tests/guide-validator.test.js`

Expected: FAIL because `course.js` still exports the old Lab array.

- [ ] **Step 3: Add the ordered aggregator and replace only the Lab array**

`src/data/islands/index.js` must export:

```js
import { untrustedInputIsland } from './untrusted-input.js'
import { authenticationIsland } from './authentication.js'
import { accessControlIsland } from './access-control.js'
import { sessionSecurityIsland } from './session-security.js'
import { secureConfigurationIsland } from './secure-configuration.js'
import { getLabIds, getQuizQuestionIds } from '../course-schema.js'

export const islands = [
  untrustedInputIsland,
  authenticationIsland,
  accessControlIsland,
  sessionSecurityIsland,
  secureConfigurationIsland,
]
export const labIds = getLabIds(islands)
export const quizQuestionIds = getQuizQuestionIds(islands)
export const islandGuides = Object.fromEntries(
  islands.flatMap((island) => island.exercises.map((exercise) => [exercise.id, exercise.guide])),
)
```

Replace the old `labs` literal in `course.js` with `export { islands as labs }` while preserving the current Final Boss and glossary content. Refactor `course-guides.js` to combine `islandGuides` with the unchanged complete Final Boss guide. Do not retain old Lab guide IDs.

- [ ] **Step 4: Run course and guide tests**

Run: `node --test tests/course-schema.test.js tests/course-guides.test.js tests/guide-validator.test.js`

Expected: PASS; all 25 new official solutions and the Final solution pass their tests.

- [ ] **Step 5: Commit the active course**

```powershell
git add src/data/islands/index.js src/data/course.js src/data/course-guides.js src/guide-validator.js tests/course-schema.test.js tests/course-guides.test.js tests/guide-validator.test.js
git commit -m "feat: activate redesigned five-island course"
```

### Task 8: Introduce version-2 Lab and Quiz progress

**Files:**
- Create: `src/quiz.js`
- Create: `tests/quiz.test.js`
- Modify: `src/progress.js`
- Modify: `tests/progress.test.js`

**Interfaces:**
- Produces: `createEmptyProgress()`, `canonicalizeProgress(candidate)`, `completeLab(progress, id)`, `completeFinal(progress)`, and `recordCorrectQuizAnswer(progress, questionId, islandId)`.
- Produces: `createQuizModel(island, correctQuestionIds)` with `{ bestScore, passed, labLocked: false }`.
- Produces: `createProgressModel(progress)` with `completed`, `correctQuizQuestions`, `quizBestScores`, `xp`, `cleared`, and `total`.

- [ ] **Step 1: Write failing progress and Quiz tests**

```js
test('awards each Quiz question and Lab once and derives 3250 maximum XP', () => {
  let progress = createEmptyProgress()
  progress = recordCorrectQuizAnswer(progress, quizQuestionIds[0], labs[0].id)
  progress = recordCorrectQuizAnswer(progress, quizQuestionIds[0], labs[0].id)
  progress = completeLab(progress, labIds[0])
  progress = completeLab(progress, labIds[0])
  assert.equal(createProgressModel(progress).xp, 110)

  const complete = {
    version: 2,
    completedLabs: [...labIds, finalProject.id],
    correctQuizQuestions: [...quizQuestionIds],
    quizBestScores: Object.fromEntries(labs.map((island) => [island.id, 5])),
  }
  assert.equal(createProgressModel(complete).xp, 3250)
})

test('marks four correct answers as passed without gating Labs', () => {
  const model = createQuizModel(labs[0], new Set(labs[0].quiz.slice(0, 4).map((question) => question.id)))
  assert.equal(model.bestScore, 4)
  assert.equal(model.passed, true)
  assert.equal(model.labLocked, false)
})
```

- [ ] **Step 2: Run and verify missing APIs**

Run: `node --test tests/progress.test.js tests/quiz.test.js`

Expected: FAIL for missing version-2 helpers.

- [ ] **Step 3: Implement canonical structured progress**

Use `PROGRESS_KEY = 'secure-quest-progress-session-v2'`. Canonicalization must ignore unknown IDs, remove duplicates, clamp best scores to integer 0–5, and return fresh arrays/objects. XP formula:

```js
const labXp = completedLabs.filter((id) => id !== finalProject.id).length * 100
const finalXp = completedLabs.includes(finalProject.id) ? 500 : 0
const quizXp = correctQuizQuestions.length * 10
const xp = labXp + finalXp + quizXp
```

`recordCorrectQuizAnswer` must derive the island score from canonical correct IDs and store the maximum score, never a lower retry score. `readProgress` and `writeProgress` continue catching storage and JSON failures.

- [ ] **Step 4: Run progress tests**

Run: `node --test tests/progress.test.js tests/quiz.test.js`

Expected: PASS.

- [ ] **Step 5: Commit progress v2**

```powershell
git add src/progress.js src/quiz.js tests/progress.test.js tests/quiz.test.js
git commit -m "feat: track quiz and lab progress"
```

### Task 9: Return a safe structured preview from the runner

**Files:**
- Create: `src/runner-engine.js`
- Modify: `src/runner.js`
- Modify: `src/runner.worker.js`
- Modify: `tests/runner.test.js`
- Create: `src/components/game/SecurityFlow.jsx`
- Create: `tests/security-flow.test.js`

**Interfaces:**
- Extends: `runCode({ code, functionName, tests, preview, timeout })`.
- Produces: `executeChallenge({ code, functionName, tests, preview })` in `runner-engine.js`; production code calls it only from `runner.worker.js`.
- Returns: `{ ok, passed, results, preview: { passed, expected, actual } }` when a preview case exists.
- Produces: `SecurityFlow({ challenge, result })` that renders values only as React text.

- [ ] **Step 1: Write failing runner-preview and safe-render tests**

```js
import { executeChallenge } from '../src/runner-engine.js'

test('returns one normalized structured preview without changing test pass rules', () => {
  const workerResult = executeChallenge({
    code: 'function normalizeName(value) { return String(value).trim() }',
    functionName: 'normalizeName',
    tests: [{ label: 'ตัดช่องว่าง', args: [' Nut '], expected: 'Nut' }],
    preview: { args: [' <script>alert(1)</script> '], expected: '<script>alert(1)</script>' },
  })
  assert.equal(workerResult.passed, true)
  assert.deepEqual(workerResult.preview, {
    passed: true,
    expected: '<script>alert(1)</script>',
    actual: '<script>alert(1)</script>',
  })
})

test('SecurityFlow renders structured text and has no HTML execution sink', () => {
  const source = readFileSync(new URL('../src/components/game/SecurityFlow.jsx', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /dangerouslySetInnerHTML|\.innerHTML|eval\s*\(/)
})
```

- [ ] **Step 2: Run and verify preview is absent**

Run: `node --test tests/runner.test.js tests/security-flow.test.js`

Expected: FAIL for missing preview result and component.

- [ ] **Step 3: Implement preview execution inside the same worker boundary**

Move the blocked-pattern checks, function construction, value normalization, test execution, and optional preview execution into `executeChallenge`. Send `preview` in the existing worker message and have the worker call `executeChallenge(event.data)`. Clone preview args exactly like tests, call the same target once, reject Promises, normalize the result, and compare it with the expected value. Never accept a renderer callback or executable preview code. The React app must continue importing `runCode`, never `executeChallenge`.

`SecurityFlow` renders five labelled panels—Browser, Request, Server, Response, Result—using `<pre>{text}</pre>` or ordinary React nodes. Before Run, show the configured simulation values and a pending result. After Run, show `result.preview.actual` and safe/unsafe copy based on `result.preview.passed`.

- [ ] **Step 4: Run runner and flow tests**

Run: `node --test tests/runner.test.js tests/security-flow.test.js`

Expected: PASS, including the existing blocked-pattern and timeout tests.

- [ ] **Step 5: Commit the safe preview**

```powershell
git add src/runner-engine.js src/runner.js src/runner.worker.js src/components/game/SecurityFlow.jsx tests/runner.test.js tests/security-flow.test.js
git commit -m "feat: preview lab security flows safely"
```

### Task 10: Build the optional Theory experience

**Files:**
- Create: `src/components/game/TheoryPanel.jsx`
- Create: `tests/theory-panel.test.js`
- Create: `src/components/game/IslandHub.jsx`
- Create: `tests/island-hub.test.js`

**Interfaces:**
- Produces: `TheoryPanel({ island })`.
- Produces: `IslandHub({ island, activeTab, onTabChange, children })` with tab IDs `overview`, `theory`, `quiz`, and `lab`.

- [ ] **Step 1: Write failing accessible-tab and Theory tests**

```js
test('renders four freely enabled tabs and no required Theory gate', () => {
  const tree = IslandHub({ island: labs[0], activeTab: 'overview', onTabChange() {}, children: null })
  const buttons = findElements(tree, (element) => element.type === 'button' && element.props.role === 'tab')
  assert.deepEqual(buttons.map((button) => button.props.children), ['ภาพรวม', 'Theory', 'Quiz', 'Lab'])
  assert.ok(buttons.every((button) => !button.props.disabled))
})

test('renders every Theory section and Common Mistake', () => {
  const html = renderToStaticMarkup(<TheoryPanel island={labs[0]} />)
  for (const section of labs[0].theory.sections) assert.match(html, new RegExp(section.title))
  for (const mistake of labs[0].commonMistakes) assert.match(html, new RegExp(mistake.title))
})
```

- [ ] **Step 2: Run and verify missing components**

Run: `node --test tests/island-hub.test.js tests/theory-panel.test.js`

Expected: FAIL with missing modules.

- [ ] **Step 3: Implement the Hub shell and Theory panel**

Use WAI-ARIA tab semantics: `role="tablist"`, one `role="tab"` per destination, `aria-selected`, keyboard-focusable buttons, and a labelled `role="tabpanel"`. Overview shows the learning goal, topics, `Lab n/5`, `Quiz n/5`, and buttons that call `onTabChange` directly. Do not add read tracking or a start prerequisite.

Theory renders numbered sections, code/examples as text, a prominent Common Mistakes list with `ไม่ควรทำ` and `เพราะอะไร`, and a short summary. Never render Theory content as raw HTML.

- [ ] **Step 4: Run component tests**

Run: `node --test tests/island-hub.test.js tests/theory-panel.test.js`

Expected: PASS.

- [ ] **Step 5: Commit the Hub and Theory**

```powershell
git add src/components/game/IslandHub.jsx src/components/game/TheoryPanel.jsx tests/island-hub.test.js tests/theory-panel.test.js
git commit -m "feat: add island hub and theory tabs"
```

### Task 11: Build Quiz interaction and duplicate-resistant XP wiring

**Files:**
- Create: `src/components/game/QuizPanel.jsx`
- Create: `tests/quiz-panel.test.js`
- Modify: `src/App.jsx`
- Modify: `tests/quiz.test.js`

**Interfaces:**
- Produces: `QuizPanel({ island, correctQuestionIds, bestScore, onCorrect })`.
- Consumes: `recordCorrectQuizAnswer` from Task 8.

- [ ] **Step 1: Write failing Quiz UI tests**

```js
test('checks an explicit selection, explains every choice, and awards once', () => {
  let awards = 0
  const tree = QuizPanel({
    island: labs[0],
    correctQuestionIds: new Set(),
    bestScore: 0,
    onCorrect() { awards += 1 },
  })
  const radios = findElements(tree, (element) => element.type === 'input' && element.props.type === 'radio')
  assert.equal(radios.length, 4)
  assert.equal(awards, 0)
  assert.match(renderToStaticMarkup(tree), /ตรวจคำตอบ/)
})

test('shows passed at four of five and does not render an XP farming action', () => {
  const correct = new Set(labs[0].quiz.slice(0, 4).map((question) => question.id))
  const html = renderToStaticMarkup(
    <QuizPanel island={labs[0]} correctQuestionIds={correct} bestScore={4} onCorrect={() => {}} />,
  )
  assert.match(html, /ผ่าน Quiz/)
  assert.doesNotMatch(html, /รับ XP ซ้ำ/)
})
```

- [ ] **Step 2: Run and verify missing Quiz panel**

Run: `node --test tests/quiz-panel.test.js tests/quiz.test.js`

Expected: FAIL for the missing component.

- [ ] **Step 3: Implement controlled Quiz state**

Render one question at a time with four radio choices and an explicit `ตรวจคำตอบ` button. After checking, show the selected choice feedback and the canonical explanation. A wrong answer remains retryable. A first correct answer calls `onCorrect(question.id, island.id)`; already-correct IDs show `ได้รับ 10 XP แล้ว` and never call it again.

Wire App progress through `recordCorrectQuizAnswer`. Keep Quiz selection UI local to the panel; persist only canonical correct IDs and best scores. Show `คะแนนสูงสุด n/5` and `ผ่าน Quiz` at 4+.

- [ ] **Step 4: Run Quiz and progress tests**

Run: `node --test tests/quiz-panel.test.js tests/quiz.test.js tests/progress.test.js`

Expected: PASS.

- [ ] **Step 5: Commit Quiz interaction**

```powershell
git add src/components/game/QuizPanel.jsx src/App.jsx tests/quiz-panel.test.js tests/quiz.test.js
git commit -m "feat: add optional island quizzes"
```

### Task 12: Integrate Learning Hubs, Lab simulations, map badges, and Final gating

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/game/IslandHub.jsx`
- Modify: `src/components/game/GameShell.jsx`
- Modify: `src/components/game/WorldMap.jsx`
- Modify: `src/components/game/MissionCard.jsx`
- Modify: `src/components/game/QuestHeader.jsx`
- Modify: `src/components/game/QuestLog.jsx`
- Create: `src/training-api.js`
- Create: `tests/training-api.test.js`
- Modify: `src/components/game/CodeBattleConsole.jsx`
- Modify: `src/components/game/map-model.js`
- Modify: `tests/game-shell.test.js`
- Modify: `tests/map-model.test.js`
- Modify: `tests/world-map.test.js`
- Modify: `tests/pixel-ui.test.js`

**Interfaces:**
- `openLab(islandIndex)` opens Hub tab `overview`.
- Hub Lab tab renders the existing challenge workspace plus `SecurityFlow`.
- `completeLab`, `completeFinal`, and `recordCorrectQuizAnswer` update the version-2 progress record.

- [ ] **Step 1: Write failing integration assertions**

Assert that selecting an island opens Overview, Theory and Quiz buttons never have disabled/gating state, Lab progress alone drives `isBossUnlocked`, map cards contain `LAB n/5` and `QUIZ n/5`, and `ChallengeWorkspace` passes `challenge.simulation` as the runner preview.

Representative assertions:

```js
assert.equal(isBossUnlocked(labs, new Set(labIds)), true)
assert.equal(isBossUnlocked(labs, new Set(quizQuestionIds)), false)
assert.match(appSource, /preview:\s*challenge\.simulation\.preview/)
assert.match(appSource, /<SecurityFlow[\s\S]*challenge=\{challenge\}[\s\S]*result=\{result\}/)
assert.match(shellSource, /เกาะปัจจุบัน/)
assert.match(shellSource, /ข้อมูลจำลอง · React \+ Express/)
```

- [ ] **Step 2: Run integration tests and confirm old navigation fails**


Add a health helper test with an injected fetch implementation:

```js
test('returns a stable unavailable result when the API cannot be reached', async () => {
  const status = await checkTrainingApi(async () => { throw new Error('offline') })
  assert.deepEqual(status, {
    available: false,
    message: 'Training API ไม่พร้อม — เปิดระบบด้วย npm run dev',
  })
})
```
Run: `node --test tests/game-shell.test.js tests/map-model.test.js tests/world-map.test.js tests/pixel-ui.test.js`

Expected: FAIL on old direct-Lab navigation, old footer copy, and missing Quiz badge.

- [ ] **Step 3: Wire the approved flow**

App owns `activeIslandTab` and resets it to `overview` only when entering an island from the map; refresh-draft behavior remains unchanged. `checkTrainingApi(fetchImpl = globalThis.fetch)` calls the fixed `/api/health` route, accepts only `{ ok: true, service: 'secure-quest-training-api' }`, catches network/JSON failures, and returns the exact unavailable result asserted above. The Hub shows that message without disabling Theory, Quiz, or pure-worker Lab tests. `ChallengeWorkspace` calls:

```js
runCode({
  code,
  functionName: challenge.functionName,
  tests: challenge.tests,
  preview: challenge.simulation.preview,
  timeout: project ? 2000 : 1500,

})
```

Final Project completion calls `completeFinal`; Quiz IDs are never passed to Lab or Final completion helpers.

Render `SecurityFlow` above the code workbench. Add a layer badge whose exact copy is `แก้โค้ดฝั่ง Browser` or `แก้โค้ดฝั่ง Server`. Map/MissionCard show separate Lab and Quiz counts; only Lab completion determines island completion and boss unlock. Rename the sidebar destination to `เกาะปัจจุบัน`, and change the footer to `ข้อมูลจำลอง · React + Express`.

- [ ] **Step 4: Run focused integration tests**

Run: `node --test tests/game-shell.test.js tests/map-model.test.js tests/world-map.test.js tests/pixel-ui.test.js tests/island-hub.test.js tests/security-flow.test.js tests/training-api.test.js`

Expected: PASS.

- [ ] **Step 5: Commit full course integration**

```powershell
git add src/App.jsx src/training-api.js src/components/game/IslandHub.jsx src/components/game/GameShell.jsx src/components/game/WorldMap.jsx src/components/game/MissionCard.jsx src/components/game/QuestHeader.jsx src/components/game/QuestLog.jsx src/components/game/CodeBattleConsole.jsx src/components/game/map-model.js tests/training-api.test.js tests/game-shell.test.js tests/map-model.test.js tests/world-map.test.js tests/pixel-ui.test.js
git commit -m "feat: integrate five-island learning hubs"
```

### Task 13: Style and verify accessible responsive learning screens

**Files:**
- Modify: `src/styles/pixel-lab.css`
- Modify: `src/styles/pixel-map.css`
- Modify: `src/styles/pixel-responsive.css`
- Modify: `tests/typography.test.js`
- Modify: `tests/guide-modal-css.test.js`
- Create: `tests/island-hub-css.test.js`

**Interfaces:**
- Preserves the existing typography floors and 390×844 layout contract.
- Adds stable classes `.island-hub-tabs`, `.theory-panel`, `.common-mistakes`, `.quiz-panel`, `.security-flow`, and `.code-layer-badge`.

- [ ] **Step 1: Write failing CSS-contract tests**

Assert the new components have visible `:focus-visible`, tabs wrap or horizontally scroll without page overflow, the flow becomes one column on mobile, Common Mistakes do not rely on color alone, and reduced motion disables new transitions.

```js
assert.match(labCss, /\.island-hub-tabs[\s\S]*overflow-x:\s*auto/)
assert.match(labCss, /\.island-hub-tab:focus-visible[\s\S]*outline:/)
assert.match(responsiveCss, /\.security-flow[\s\S]*grid-template-columns:\s*1fr/)
assert.match(motionCss, /prefers-reduced-motion:[\s\S]*\.island-hub-tab/)
```

- [ ] **Step 2: Run and observe missing rules**

Run: `node --test tests/island-hub-css.test.js tests/typography.test.js tests/guide-modal-css.test.js`

Expected: FAIL for missing Hub and flow rules.

- [ ] **Step 3: Add responsive styles**

Use existing pixel tokens and typography floors. Desktop flow may use five compact columns; at the existing mobile breakpoint it must use one column. Tabs use local horizontal scrolling, not body overflow. Give correct/incorrect feedback both icons/text and color. Preserve 18px body, 19px guide copy, 17px editor, 16px controls, and 14px metadata minimums.

- [ ] **Step 4: Run all CSS and viewport tests**

Run: `node --test tests/island-hub-css.test.js tests/typography.test.js tests/guide-modal-css.test.js tests/goal-companion-viewport.test.js tests/goal-companion-overflow.test.js`

Expected: PASS.

- [ ] **Step 5: Commit responsive styles**

```powershell
git add src/styles/pixel-lab.css src/styles/pixel-map.css src/styles/pixel-responsive.css tests/island-hub-css.test.js tests/typography.test.js tests/guide-modal-css.test.js
git commit -m "style: add responsive island learning hubs"
```

### Task 14: Update documentation and run final verification

**Files:**
- Modify: `README.md`
- Modify: related existing test expectations only where the approved course intentionally changed them.

**Interfaces:**
- Documents five Learning Hubs, optional Theory/Quiz, XP rules, safe Browser/Server simulation, API port 5174, and deferred playground.

- [ ] **Step 1: Update README with exact learner and safety behavior**

Document:

- Five islands with Overview, Theory, Quiz, and five Labs each.
- Quiz `10 XP × 25`, Lab `100 XP × 25`, Final `500 XP`, maximum `3,250 XP`.
- Theory and Quiz are optional; only Labs unlock Final Boss.
- Browser/Server labels and structured simulations.
- Learner code runs only in the Web Worker, never in Express.
- `npm run dev` starts frontend 5173 and API 5174.
- Closing the tab normally clears session-scoped progress; refresh preserves it.
- Playground and Islands 6–7 are later phases.

- [ ] **Step 2: Run the full test suite**

Run: `npm test`

Expected: PASS with zero failed, cancelled, or skipped tests. Ignore no Vite/esbuild errors that cause a nonzero exit.

- [ ] **Step 3: Run lint**

Run: `npm run lint`

Expected: exit 0 with no ESLint errors.

- [ ] **Step 4: Run production build**

Run: `npm run build`

Expected: Vite reports a successful build. Restore generated tracked `dist/index.html` afterward if it changed and confirm its content matches `HEAD` before excluding it.

- [ ] **Step 5: Smoke-test the backend and inspect Git scope**

Start `server/server.js`, request `http://127.0.0.1:5174/api/health`, and require:

```json
{"ok":true,"service":"secure-quest-training-api"}
```

Then run:

```powershell
git diff --check
git status --short
```

Expected: no whitespace errors; only task files plus the user's pre-existing `SKILL.md` and `src/imgs/SClogo1.png` modifications appear.

- [ ] **Step 6: Commit documentation and final intentional test updates**

```powershell
git add README.md
git commit -m "docs: explain redesigned security course"
```

Do not stage `SKILL.md`, `src/imgs/SClogo1.png`, generated `dist` output, or tracked `node_modules` timestamp-only noise.
