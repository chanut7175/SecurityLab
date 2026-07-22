# Beginner Security Decision Labs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert all 25 Coding Labs into runnable, beginner-friendly Security Decision missions with one or two localized edits and readable official solutions.

**Architecture:** Replace the current generated empty Practice starter with explicit runnable starter code and a validated `learningContract` on every exercise. Build the learning guide from that contract, migrate one island at a time under TDD, reuse the current `syntax` array as the Explain Box source, and finish with a read-only novice-agent acceptance audit of all 25 missions.

**Tech Stack:** React 18, JavaScript ES modules, Node test runner, Vite, ESLint, the existing Web Worker runner, and static course data under `src/data/islands`.

## Global Constraints

- Scope is exactly 25 Coding Labs across islands 1–5; do not change Final Boss.
- Guided Mission is the first Lab of each island, has exactly one TODO, and is classified as 70–90% complete.
- Practice Missions have one or two TODOs and are classified as 60–80% complete.
- Every starter must compile and execute before editing while failing at least one Security test.
- Every Lab teaches one Security decision; supporting JavaScript and response shapes are prefilled.
- Official solutions use readable `const`, `if {}`, named boolean variables, and `return` statements.
- Official solutions must not use `??`, `?.`, ternary, nested ternary, spread, recursion, or `reduce()`.
- New syntax required in the editable line must appear in that Lab's Explain Box metadata.
- Guide step count must be independent from TODO count.
- Preserve exercise IDs, function names, layers, XP/progress IDs, simulations, and runner behavior.
- Do not edit, stage, or commit the user's existing `SKILL.md` or `src/imgs/SClogo1.png` changes.

---

## File Map

- `src/data/islands/helpers.js`: preserve explicit starters, expose `learningContract`, and build a four-step beginner guide from it.
- `src/data/course-schema.js`: validate the new learning contract.
- `src/guide-validator.js`: validate guides without coupling guide steps to TODO markers.
- `src/data/islands/untrusted-input.js`: five Island 1 starter/solution pairs.
- `src/data/islands/authentication.js`: five Island 2 starter/solution pairs.
- `src/data/islands/access-control.js`: five Island 3 starter/solution pairs.
- `src/data/islands/session-security.js`: five Island 4 starter/solution pairs.
- `src/data/islands/secure-configuration.js`: five Island 5 starter/solution pairs and simplified safe-field audit tests.
- `src/App.jsx`: rename Syntax Lens to the beginner Explain Box without changing layout.
- `src/components/game/CodeBattleConsole.jsx`: label non-project code as a Vulnerable Starter so it cannot be mistaken for recommended production code.
- `tests/helpers/beginner-lab-contract.js`: shared assertions for TODO count, runnable starters, localized diffs, syntax coverage, and readable solutions.
- `tests/*-island.test.js`: run the shared beginner contract against each island.
- `tests/course-schema.test.js`, `tests/guide-validator.test.js`, `tests/course-guides.test.js`: validate foundation contracts.
- `tests/beginner-lab-portfolio.test.js`: portfolio-wide 25-Lab and Explain Box assertions.

---

### Task 1: Beginner Learning Contract Foundation

**Files:**
- Create: `tests/helpers/beginner-lab-contract.js`
- Modify: `src/data/islands/helpers.js`
- Modify: `src/data/course-schema.js`
- Modify: `src/guide-validator.js`
- Modify: `tests/course-schema.test.js`
- Modify: `tests/guide-validator.test.js`
- Modify: `tests/course-guides.test.js`

**Interfaces:**
- Consumes: existing `labExercise(config)`, `guideStep(...)`, `validateCourse(islands)`, and `validateCourseGuides(...)`.
- Produces: `exercise.learningContract`, explicit `exercise.starterCode`, four contract-driven guide steps, and `assertBeginnerLabContract(exercise, exerciseIndex)` for island tests.

- [ ] **Step 1: Add failing schema and guide-decoupling tests**

Add this contract to `validLab` in `tests/course-schema.test.js`:

```js
learningContract: {
  securityDecision: 'ตรวจ input ด้วย allowlist',
  editablePoints: 1,
  starterCompleteness: 'guided',
  introducedSyntax: ['Array.includes()'],
  insecureBehavior: 'Starter ยอมรับค่าที่อยู่นอก allowlist',
  secureBehavior: 'ค่าที่ไม่อยู่ใน allowlist ถูกปฏิเสธ',
},
```

Add tests that delete `securityDecision`, set `editablePoints` to `3`, and set `starterCompleteness` to `advanced`; each mutation must make `validateCourse()` return a learning-contract error.

In `tests/guide-validator.test.js`, import `validateCourseGuides` and add a Practice challenge whose starter has one TODO while its guide has four steps:

```js
test('does not require one TODO marker per guide step', () => {
  const challenge = {
    id: 'practice-one-edit',
    example: false,
    starterCode: 'function check(value) {\n  const allowed = true // TODO: ตรวจ allowlist\n  return allowed\n}',
  }
  const finalProject = { id: 'final-project', example: false, starterCode: 'function finalProject() {}' }
  const finalGuide = {
    ...validGuide,
    steps: Array.from({ length: 6 }, (_, index) => ({
      ...validStep,
      title: `${index + 1}. Final step`,
    })),
  }
  const errors = validateCourseGuides(
    [{ number: 1, exercises: [challenge] }],
    finalProject,
    { 'practice-one-edit': validGuide, 'final-project': finalGuide },
  )

  assert.deepEqual(errors, [])
})
```

- [ ] **Step 2: Run the focused tests and verify RED**

Run:

```bash
node --test tests/course-schema.test.js tests/guide-validator.test.js tests/course-guides.test.js
```

Expected: schema tests fail because `learningContract` is not validated, and the guide test fails because TODO markers are still tied to all guide steps.

- [ ] **Step 3: Preserve explicit starters and generate the contract guide**

Delete `practiceStarter()` from `src/data/islands/helpers.js`. Add this helper and update `labExercise()`:

```js
function beginnerGuideSteps(config) {
  const contract = config.learningContract
  const syntax = contract.introducedSyntax.join(' + ')

  return [
    guideStep(
      '1. อ่าน Input และ Output',
      `Input ของข้อนี้คือ ${config.beforeYouCode.input}`,
      config.beforeYouCode.example,
      'เริ่มจากรู้ว่าข้อมูลภายนอกเข้ามาตรงไหนและระบบต้องคืนอะไร',
      `อธิบายได้ว่า output คือ ${config.beforeYouCode.output}`,
    ),
    guideStep(
      '2. สังเกต Vulnerable Starter',
      contract.insecureBehavior,
      '// TODO:',
      'Starter ตั้งใจให้ Security test บางกรณีล้มเหลวเพื่อแสดงผลก่อนแก้',
      `ก่อนแก้: ${contract.insecureBehavior}`,
    ),
    guideStep(
      '3. แก้ Security Decision',
      contract.securityDecision,
      syntax,
      config.explanation,
      `เปลี่ยนโค้ดเฉพาะ ${contract.editablePoints} จุดตาม TODO`,
    ),
    guideStep(
      '4. ตรวจผลที่ปลอดภัย',
      contract.secureBehavior,
      'Compile & Test',
      'ผลทดสอบต้องยืนยัน Security control ไม่ใช่เพียงยืนยัน syntax',
      `หลังแก้: ${contract.secureBehavior}`,
    ),
  ]
}

function beginnerHints(config) {
  const contract = config.learningContract
  return [
    `Security rule: ${contract.securityDecision}`,
    `Syntax ที่ใช้: ${contract.introducedSyntax.join(' + ')}`,
  ]
}

export function labExercise(config) {
  return {
    id: config.id,
    title: config.title,
    difficulty: config.difficulty,
    example: config.example === true,
    layer: config.layer,
    concept: config.concept,
    story: config.story,
    objective: config.objective,
    functionName: config.functionName,
    starterCode: config.starterCode,
    solution: config.solution,
    explanation: config.explanation,
    syntax: config.syntax,
    hints: config.learningContract ? beginnerHints(config) : config.hints,
    tests: config.tests,
    learningContract: config.learningContract,
    guide: {
      mode: config.example ? 'walkthrough' : 'practice',
      beforeYouCode: config.beforeYouCode,
      steps: config.learningContract ? beginnerGuideSteps(config) : config.guideSteps,
    },
    simulation: config.simulation,
  }
}
```

- [ ] **Step 4: Validate the new contract and decouple guide steps**

Add to `src/data/course-schema.js`:

```js
function validateLearningContract(exercise, path, errors) {
  const contract = exercise?.learningContract
  if (!contract || typeof contract !== 'object') {
    errors.push(`${path}.learningContract is required`)
    return
  }

  for (const field of ['securityDecision', 'insecureBehavior', 'secureBehavior']) {
    if (!isText(contract[field])) {
      errors.push(`${path}.learningContract.${field} must contain text`)
    }
  }

  if (![1, 2].includes(contract.editablePoints)) {
    errors.push(`${path}.learningContract.editablePoints must be 1 or 2`)
  }
  if (!['guided', 'practice'].includes(contract.starterCompleteness)) {
    errors.push(`${path}.learningContract.starterCompleteness must be guided or practice`)
  }
  if (asArray(contract.introducedSyntax).length === 0 || !contract.introducedSyntax.every(isText)) {
    errors.push(`${path}.learningContract.introducedSyntax must contain syntax labels`)
  }
}
```

Call `validateLearningContract(exercise, exercisePath, errors)` at the end of each exercise iteration in `validateLabs()`.

Delete `numberedTodoMarkers()` and the entire `if (!challenge.example) { ... }` marker comparison from `src/guide-validator.js`. Also delete the Labs 1–2 special case requiring five steps; the common four-to-seven step range remains the source of truth. In `tests/course-guides.test.js`, replace the Lab-number-specific assertions with `assert.ok(guide.steps.length >= 4 && guide.steps.length <= 7)` so legacy guides remain valid during the island-by-island migration.

- [ ] **Step 5: Add the shared beginner contract assertion**

Create `tests/helpers/beginner-lab-contract.js`:

```js
import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'

function compile(code, functionName) {
  return new Function(`${code}; return ${functionName};`)()
}

function changedLineCount(starterCode, solution) {
  const starterLines = starterCode.split('\n')
  const solutionLines = solution.split('\n')
  assert.equal(starterLines.length, solutionLines.length, 'starter and solution must keep the same scaffold')
  return starterLines.filter((line, index) => line !== solutionLines[index]).length
}

export function assertBeginnerLabContract(exercise, exerciseIndex) {
  const contract = exercise.learningContract
  const todoCount = (exercise.starterCode.match(/\/\/ TODO:/g) || []).length
  const expectedCompleteness = exerciseIndex === 0 ? 'guided' : 'practice'

  assert.equal(contract.starterCompleteness, expectedCompleteness, `${exercise.id}: completeness`)
  assert.equal(todoCount, contract.editablePoints, `${exercise.id}: TODO count`)
  assert.equal(changedLineCount(exercise.starterCode, exercise.solution), contract.editablePoints, `${exercise.id}: localized diff`)
  assert.equal(exerciseIndex === 0 ? contract.editablePoints : contract.editablePoints <= 2, true)
  assert.doesNotMatch(exercise.solution, /\/\/ TODO:/)
  assert.doesNotMatch(exercise.solution, /\?\?|\?\.|\.\.\.|\.reduce\(|\s\?\s/)
  assert.doesNotMatch(exercise.solution, /if\s*\([^)]*\)\s*return/)

  for (const syntax of contract.introducedSyntax) {
    assert.ok(exercise.syntax.some(([label]) => label === syntax), `${exercise.id}: Explain Box lacks ${syntax}`)
  }

  const starterFunction = compile(exercise.starterCode, exercise.functionName)
  const starterResults = exercise.tests.map((testCase) => {
    let actual
    assert.doesNotThrow(() => {
      actual = starterFunction(...structuredClone(testCase.args))
    }, `${exercise.id}: starter must execute for ${testCase.label}`)
    return actual
  })
  assert.ok(
    starterResults.some((actual, index) => !isDeepStrictEqual(actual, exercise.tests[index].expected)),
    `${exercise.id}: starter must fail at least one Security test`,
  )

  const solutionFunction = compile(exercise.solution, exercise.functionName)
  exercise.tests.forEach((testCase) => {
    const actual = solutionFunction(...structuredClone(testCase.args))
    assert.deepEqual(actual, testCase.expected, `${exercise.id}: ${testCase.label}`)
  })
}
```

- [ ] **Step 6: Run foundation tests and verify GREEN**

Run:

```bash
node --test tests/course-schema.test.js tests/guide-validator.test.js tests/course-guides.test.js
```

Expected: all focused tests pass. Island data is not migrated yet, so do not run the complete suite at this checkpoint.

- [ ] **Step 7: Commit the foundation**

```bash
git add src/data/islands/helpers.js src/data/course-schema.js src/guide-validator.js tests/helpers/beginner-lab-contract.js tests/course-schema.test.js tests/guide-validator.test.js tests/course-guides.test.js
git commit -m "refactor: add beginner lab learning contract"
```

---

### Task 2: Island 1 — Untrusted Input Scaffolds

**Files:**
- Modify: `src/data/islands/untrusted-input.js`
- Modify: `tests/untrusted-input-island.test.js`

**Interfaces:**
- Consumes: `labExercise(config)` and `assertBeginnerLabContract()` from Task 1.
- Produces: five runnable Island 1 starters with one Guided edit and one or two Practice edits.

- [ ] **Step 1: Add the failing Island 1 beginner-contract test**

```js
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

test('keeps every Untrusted Input mission focused on a beginner Security decision', () => {
  untrustedInputIsland.exercises.forEach(assertBeginnerLabContract)
})
```

- [ ] **Step 2: Run the Island 1 tests and verify RED**

Run: `node --test tests/untrusted-input-island.test.js`

Expected: FAIL because current Guided starter has no TODO and Practice starters are generated as empty functions.

- [ ] **Step 3: Replace the five starter/solution pairs exactly**

Use these pairs in `src/data/islands/untrusted-input.js`:

```js
// input-1-validation
starterCode: `function validateProfileRequest(input) {
  const name = String(input.name).trim()
  const age = Number(input.age)
  const nameIsValid = name.length >= 2 && name.length <= 40
  const ageIsValid = Number.isInteger(age) && age >= 13 && age <= 120
  const ok = true // TODO: รวมผลตรวจชื่อและอายุด้วย &&
  return { ok, value: { name, age } }
}`,
solution: `function validateProfileRequest(input) {
  const name = String(input.name).trim()
  const age = Number(input.age)
  const nameIsValid = name.length >= 2 && name.length <= 40
  const ageIsValid = Number.isInteger(age) && age >= 13 && age <= 120
  const ok = nameIsValid && ageIsValid
  return { ok, value: { name, age } }
}`,

// input-2-allowlist
starterCode: `function allowlistedSort(value) {
  const allowed = ['newest', 'oldest', 'popular']
  const normalized = String(value).toLowerCase()
  const isAllowed = true // TODO: ตรวจ normalized ด้วย allowed.includes()

  if (isAllowed) {
    return normalized
  }

  return 'newest'
}`,
solution: `function allowlistedSort(value) {
  const allowed = ['newest', 'oldest', 'popular']
  const normalized = String(value).toLowerCase()
  const isAllowed = allowed.includes(normalized)

  if (isAllowed) {
    return normalized
  }

  return 'newest'
}`,

// input-3-xss
starterCode: `function renderCommentText(value) {
  const sink = 'innerHTML' // TODO: เปลี่ยนเป็น safe text sink
  return { sink, text: String(value) }
}`,
solution: `function renderCommentText(value) {
  const sink = 'textContent'
  return { sink, text: String(value) }
}`,

// input-4-sql
starterCode: `function buildUserLookup(email) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const text = 'SELECT id, email FROM users WHERE email = ' + normalizedEmail // TODO: ใช้ ? placeholder
  const params = [] // TODO: แยก email ไปไว้ใน params
  return { text, params }
}`,
solution: `function buildUserLookup(email) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const text = 'SELECT id, email FROM users WHERE email = ?'
  const params = [normalizedEmail]
  return { text, params }
}`,

// input-5-path
starterCode: `function resolveDownloadPath(base, requested) {
  const root = String(base)
  const filename = String(requested)
  const containsTraversal = filename.includes('..')
  const containsSeparator = filename.includes('/') || filename.includes('\\\\')
  const isSafe = true // TODO: ปฏิเสธ traversal, separator และชื่อว่าง

  if (isSafe) {
    return { ok: true, path: root + '/' + filename }
  }

  return { ok: false, path: null }
}`,
solution: `function resolveDownloadPath(base, requested) {
  const root = String(base)
  const filename = String(requested)
  const containsTraversal = filename.includes('..')
  const containsSeparator = filename.includes('/') || filename.includes('\\\\')
  const isSafe = filename.length > 0 && !containsTraversal && !containsSeparator

  if (isSafe) {
    return { ok: true, path: root + '/' + filename }
  }

  return { ok: false, path: null }
}`,
```

Delete the null-email test because null normalization is not the Parameterized Query concept. Keep the normal-email and SQL-like-input tests.

- [ ] **Step 4: Add exact contracts and Explain Box labels**

Add these `learningContract` values and make each `syntax` array contain every listed label:

| ID | editablePoints | introducedSyntax | insecureBehavior | secureBehavior |
| --- | ---: | --- | --- | --- |
| `input-1-validation` | 1 | `&&` | `Starter ยอมรับ profile แม้ชื่อหรืออายุไม่ผ่านกฎ` | `Profile ผ่านเมื่อชื่อและอายุผ่านพร้อมกัน` |
| `input-2-allowlist` | 1 | `Array.includes()` | `Starter ส่งค่า sort ที่ผู้ใช้กำหนดต่อไปทุกค่า` | `Server คืนเฉพาะ sort ใน allowlist หรือ newest` |
| `input-3-xss` | 1 | `textContent` | `Browser ตีความ comment เป็น HTML ผ่าน innerHTML` | `Browser แสดง comment เป็นข้อความผ่าน textContent` |
| `input-4-sql` | 2 | `? placeholder`, `params: []` | `Starter ต่อ email เข้า SQL text โดยตรง` | `SQL template คงที่และ email อยู่ใน params` |
| `input-5-path` | 1 | `String.includes()`, `!` | `Starter ยอมรับชื่อไฟล์ที่ออกนอก download root` | `ชื่อไฟล์ที่มี traversal หรือ separator ถูกปฏิเสธ` |

Use `starterCompleteness: 'guided'` for the first row and `'practice'` for the other four. Use these exact `securityDecision` strings in row order: `รวมผลตรวจชื่อและอายุด้วย &&`, `รับเฉพาะค่า sort ที่อยู่ใน allowlist`, `แสดง comment ด้วย safe text sink`, `แยก SQL template ออกจากข้อมูล`, and `ปฏิเสธชื่อไฟล์ที่ออกนอก download root`. `beginnerHints()` generates the two aligned hints automatically.

- [ ] **Step 5: Run Island 1 and guide tests**

Run:

```bash
node --test tests/untrusted-input-island.test.js tests/course-guides.test.js tests/course-schema.test.js
```

Expected: all focused tests pass.

- [ ] **Step 6: Commit Island 1**

```bash
git add src/data/islands/untrusted-input.js tests/untrusted-input-island.test.js
git commit -m "feat: scaffold beginner untrusted input labs"
```

---

### Task 3: Island 2 — Authentication Scaffolds

**Files:**
- Modify: `src/data/islands/authentication.js`
- Modify: `tests/authentication-island.test.js`

**Interfaces:**
- Consumes: the Task 1 learning contract.
- Produces: five readable Authentication missions without optional chaining, ternary, or spread.

- [ ] **Step 1: Add and run the failing contract test**

```js
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

test('keeps every Authentication mission focused on a beginner Security decision', () => {
  authenticationIsland.exercises.forEach(assertBeginnerLabContract)
})
```

Run: `node --test tests/authentication-island.test.js`

Expected: FAIL on TODO count, localized scaffold, and banned solution syntax.

- [ ] **Step 2: Replace the five starter/solution pairs exactly**

```js
// auth-1-password
starterCode: `function verifyLoginPassword(stored, candidateDigest) {
  if (!stored || stored.algorithm !== 'scrypt') {
    return false
  }
  if (typeof stored.digest !== 'string' || stored.digest.length === 0) {
    return false
  }
  if (typeof candidateDigest !== 'string') {
    return false
  }
  return true // TODO: เปรียบเทียบ digest ที่เก็บกับ candidate
}`,
solution: `function verifyLoginPassword(stored, candidateDigest) {
  if (!stored || stored.algorithm !== 'scrypt') {
    return false
  }
  if (typeof stored.digest !== 'string' || stored.digest.length === 0) {
    return false
  }
  if (typeof candidateDigest !== 'string') {
    return false
  }
  return stored.digest === candidateDigest
}`,

// auth-2-generic-error
starterCode: `function loginResponse(userExists, passwordMatches) {
  if (userExists && passwordMatches) {
    return { ok: true, status: 200, message: 'เข้าสู่ระบบสำเร็จ' }
  }

  if (!userExists) {
    return { ok: false, status: 401, message: 'ไม่พบบัญชีผู้ใช้' } // TODO: ใช้ข้อความกลาง
  }
  return { ok: false, status: 401, message: 'รหัสผ่านไม่ถูกต้อง' } // TODO: ใช้ข้อความกลางเดียวกัน
}`,
solution: `function loginResponse(userExists, passwordMatches) {
  if (userExists && passwordMatches) {
    return { ok: true, status: 200, message: 'เข้าสู่ระบบสำเร็จ' }
  }

  if (!userExists) {
    return { ok: false, status: 401, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }
  }
  return { ok: false, status: 401, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }
}`,

// auth-3-rate-limit
starterCode: `function checkLoginLimit(state, now) {
  const windowMs = 300000
  const elapsed = now - Number(state.windowStartedAt)

  if (elapsed >= windowMs) {
    return { allowed: true, retryAfterMs: 0 }
  }

  const attempts = Number(state.attempts)
  const limitReached = false // TODO: ตรวจจำนวนครั้งกับ limit 5 ครั้ง
  if (limitReached) {
    return { allowed: false, retryAfterMs: windowMs - elapsed }
  }

  return { allowed: true, retryAfterMs: 0 }
}`,
solution: `function checkLoginLimit(state, now) {
  const windowMs = 300000
  const elapsed = now - Number(state.windowStartedAt)

  if (elapsed >= windowMs) {
    return { allowed: true, retryAfterMs: 0 }
  }

  const attempts = Number(state.attempts)
  const limitReached = attempts >= 5
  if (limitReached) {
    return { allowed: false, retryAfterMs: windowMs - elapsed }
  }

  return { allowed: true, retryAfterMs: 0 }
}`,

// auth-4-mfa
starterCode: `function completeMfaLogin(state) {
  if (state.passwordVerified !== true) {
    return { authenticated: false, sessionState: 'anonymous' }
  }

  const mfaStillRequired = false // TODO: ตรวจว่า MFA บังคับแต่ยังไม่ผ่าน
  if (mfaStillRequired) {
    return { authenticated: false, sessionState: 'pending_mfa' }
  }

  return { authenticated: true, sessionState: 'active' }
}`,
solution: `function completeMfaLogin(state) {
  if (state.passwordVerified !== true) {
    return { authenticated: false, sessionState: 'anonymous' }
  }

  const mfaStillRequired = state.mfaRequired === true && state.mfaVerified !== true
  if (mfaStillRequired) {
    return { authenticated: false, sessionState: 'pending_mfa' }
  }

  return { authenticated: true, sessionState: 'active' }
}`,

// auth-5-reset
starterCode: `function consumeResetToken(token, now) {
  if (token.purpose !== 'password_reset') {
    return { ok: false, token }
  }
  const alreadyUsed = false // TODO: ตรวจว่า token ถูกใช้แล้วหรือไม่
  if (alreadyUsed) {
    return { ok: false, token }
  }
  if (typeof token.expiresAt !== 'number' || now >= token.expiresAt) {
    return { ok: false, token }
  }

  token.used = true
  return { ok: true, token }
}`,
solution: `function consumeResetToken(token, now) {
  if (token.purpose !== 'password_reset') {
    return { ok: false, token }
  }
  const alreadyUsed = token.used === true
  if (alreadyUsed) {
    return { ok: false, token }
  }
  if (typeof token.expiresAt !== 'number' || now >= token.expiresAt) {
    return { ok: false, token }
  }

  token.used = true
  return { ok: true, token }
}`,
```

- [ ] **Step 3: Add exact contracts and Explain Box labels**

| ID | points | syntax | insecureBehavior | secureBehavior |
| --- | ---: | --- | --- | --- |
| `auth-1-password` | 1 | `===` | `Starter ยอมรับ candidate ทุกค่าเมื่อ metadata ดูถูกต้อง` | `Login ผ่านเมื่อ digest ที่ตรวจแล้วตรงกันเท่านั้น` |
| `auth-2-generic-error` | 2 | `if` | `ข้อความ failure แยกว่าบัญชีหายหรือรหัสผ่านผิด` | `ทุก authentication failure ใช้ข้อความกลางเดียวกัน` |
| `auth-3-rate-limit` | 1 | `>=` | `Starter อนุญาตให้ลองรหัสผ่านต่อโดยไม่สนจำนวนครั้ง` | `ครั้งที่ห้าในหน้าต่างเวลาถูกจำกัดชั่วคราว` |
| `auth-4-mfa` | 1 | `&&`, `!` | `Starter ออก active session หลัง Password โดยไม่รอ MFA` | `บัญชีที่บังคับ MFA อยู่ pending จนยืนยันสำเร็จ` |
| `auth-5-reset` | 1 | `===` | `Starter ยอมรับ Reset Token ที่ถูกใช้ไปแล้ว` | `Reset Token ใช้สำเร็จได้ครั้งเดียว` |

Use these exact `securityDecision` strings in row order: `เปรียบเทียบ Password digest หลังผ่าน policy`, `ใช้ข้อความ Login failure แบบเดียวกัน`, `จำกัด Login เมื่อ attempts ถึงห้าครั้ง`, `ห้ามออก Session ก่อนผ่าน MFA`, and `ปฏิเสธ Reset Token ที่เคยใช้แล้ว`.

The first row is `guided`; the other rows are `practice`. `beginnerHints()` supplies the policy and exact syntax hints.

- [ ] **Step 4: Run focused tests and commit**

Run:

```bash
node --test tests/authentication-island.test.js tests/course-guides.test.js tests/course-schema.test.js
```

Expected: all focused tests pass.

```bash
git add src/data/islands/authentication.js tests/authentication-island.test.js
git commit -m "feat: scaffold beginner authentication labs"
```

---

### Task 4: Island 3 — Access Control Scaffolds

**Files:**
- Modify: `src/data/islands/access-control.js`
- Modify: `tests/access-control-island.test.js`

**Interfaces:**
- Consumes: the Task 1 contract and test helper.
- Produces: five deny-by-default missions with all lookup/callback structure prefilled.

- [ ] **Step 1: Add and run the failing contract test**

```js
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

test('keeps every Access Control mission focused on a beginner Security decision', () => {
  accessControlIsland.exercises.forEach(assertBeginnerLabContract)
})
```

Run: `node --test tests/access-control-island.test.js`

Expected: FAIL on the existing generated starters and advanced syntax.

- [ ] **Step 2: Replace the five starter/solution pairs exactly**

```js
// access-1-ownership
starterCode: `function canReadDocument(user, document) {
  if (!document) {
    return false
  }
  if (document.visibility === 'public') {
    return true
  }
  if (!user) {
    return false
  }

  const isOwner = true // TODO: เปรียบเทียบ user.id กับ document.ownerId
  return isOwner
}`,
solution: `function canReadDocument(user, document) {
  if (!document) {
    return false
  }
  if (document.visibility === 'public') {
    return true
  }
  if (!user) {
    return false
  }

  const isOwner = user.id === document.ownerId
  return isOwner
}`,

// access-2-idor
starterCode: `function getAuthorizedDocument(user, requestedId, documents) {
  const document = documents.find((item) => item.id === requestedId)
  if (!document) {
    return { status: 404, document: null }
  }

  const isPublic = document.visibility === 'public'
  const isOwner = Boolean(user) && user.id === document.ownerId
  const isAllowed = true // TODO: อนุญาตเฉพาะ public หรือ owner
  if (!isAllowed) {
    return { status: 403, document: null }
  }

  return { status: 200, document }
}`,
solution: `function getAuthorizedDocument(user, requestedId, documents) {
  const document = documents.find((item) => item.id === requestedId)
  if (!document) {
    return { status: 404, document: null }
  }

  const isPublic = document.visibility === 'public'
  const isOwner = Boolean(user) && user.id === document.ownerId
  const isAllowed = isPublic || isOwner
  if (!isAllowed) {
    return { status: 403, document: null }
  }

  return { status: 200, document }
}`,

// access-3-permission
starterCode: `function hasPermission(serverUser, action) {
  const policy = {
    member: ['view'],
    editor: ['view', 'edit'],
    admin: ['view', 'edit', 'delete']
  }
  const allowedActions = policy[serverUser.role]
  if (!allowedActions) {
    return false
  }

  return true // TODO: ตรวจ action ใน allowedActions
}`,
solution: `function hasPermission(serverUser, action) {
  const policy = {
    member: ['view'],
    editor: ['view', 'edit'],
    admin: ['view', 'edit', 'delete']
  }
  const allowedActions = policy[serverUser.role]
  if (!allowedActions) {
    return false
  }

  return allowedActions.includes(action)
}`,

// access-4-tenant
starterCode: `function filterTenantRecords(serverUser, records) {
  if (!serverUser.tenantId) {
    return []
  }

  return records.filter((record) => true) // TODO: เทียบกับ tenantId จาก serverUser
}`,
solution: `function filterTenantRecords(serverUser, records) {
  if (!serverUser.tenantId) {
    return []
  }

  return records.filter((record) => record.tenantId === serverUser.tenantId)
}`,

// access-5-mass-assignment
starterCode: `function pickWritableUserFields(serverUser, input) {
  const result = {
    displayName: String(input.displayName),
    bio: String(input.bio)
  }
  const allowedRoles = ['member', 'editor', 'admin']
  const canChangeRole = true // TODO: ใช้ role จาก serverUser ตรวจ Admin

  if (canChangeRole && allowedRoles.includes(input.role)) {
    result.role = input.role
  }

  return result
}`,
solution: `function pickWritableUserFields(serverUser, input) {
  const result = {
    displayName: String(input.displayName),
    bio: String(input.bio)
  }
  const allowedRoles = ['member', 'editor', 'admin']
  const canChangeRole = serverUser.role === 'admin'

  if (canChangeRole && allowedRoles.includes(input.role)) {
    result.role = input.role
  }

  return result
}`,
```

- [ ] **Step 3: Add exact contracts and Explain Box labels**

| ID | points | syntax | insecureBehavior | secureBehavior |
| --- | ---: | --- | --- | --- |
| `access-1-ownership` | 1 | `===` | `Starter ให้ผู้ใช้ทุกคนอ่าน private document` | `Private document อ่านได้เมื่อ user เป็น owner` |
| `access-2-idor` | 1 | `Array.find()`, `||` | `Starter คืน document หลังหา ID โดยไม่ enforce policy` | `API คืน document หลัง public หรือ ownership check ผ่าน` |
| `access-3-permission` | 1 | `object[key]`, `Array.includes()` | `Starter อนุญาตทุก action ของ role ที่รู้จัก` | `Action ผ่านเมื่ออยู่ใน permission allowlist` |
| `access-4-tenant` | 1 | `Array.filter()`, `=>` | `Starter คืน record ของทุก tenant` | `ผลลัพธ์มีเฉพาะ tenant จาก Server identity` |
| `access-5-mass-assignment` | 1 | `===`, `Array.includes()` | `Starter ให้ Member ส่ง role มาแก้ตนเอง` | `Role field ถูกเขียนเมื่อ trusted Server user เป็น Admin` |

Use these exact `securityDecision` strings in row order: `ตรวจ ownership ก่อนอ่าน private document`, `ตรวจสิทธิ์ก่อนคืน document เพื่อหยุด IDOR`, `ตรวจ action จาก permission allowlist`, `ใช้ tenant จาก Server identity`, and `อนุญาตแก้ role เฉพาะ Admin`.

- [ ] **Step 4: Run focused tests and commit**

Run:

```bash
node --test tests/access-control-island.test.js tests/course-guides.test.js tests/course-schema.test.js
```

Expected: all focused tests pass.

```bash
git add src/data/islands/access-control.js tests/access-control-island.test.js
git commit -m "feat: scaffold beginner access control labs"
```

---

### Task 5: Island 4 — Session, Cookie, and CSRF Scaffolds

**Files:**
- Modify: `src/data/islands/session-security.js`
- Modify: `tests/session-security-island.test.js`

**Interfaces:**
- Consumes: the Task 1 contract and test helper.
- Produces: five Browser-visible session decisions with named booleans and guard clauses.

- [ ] **Step 1: Add and run the failing contract test**

```js
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

test('keeps every Session mission focused on a beginner Security decision', () => {
  sessionSecurityIsland.exercises.forEach(assertBeginnerLabContract)
})
```

Run: `node --test tests/session-security-island.test.js`

Expected: FAIL on the current starter/solution contract.

- [ ] **Step 2: Replace the five starter/solution pairs exactly**

```js
// session-1-cookie
starterCode: `function createSessionCookie(isProduction) {
  return {
    httpOnly: false, // TODO: ป้องกัน JavaScript อ่าน Session Cookie
    secure: isProduction === true,
    sameSite: 'Lax',
    path: '/'
  }
}`,
solution: `function createSessionCookie(isProduction) {
  return {
    httpOnly: true,
    secure: isProduction === true,
    sameSite: 'Lax',
    path: '/'
  }
}`,

// session-2-rotation
starterCode: `function shouldRotateSession(event) {
  const securityEvents = ['login', 'privilege_change', 'password_change']
  return true // TODO: ตรวจ event ด้วย securityEvents.includes()
}`,
solution: `function shouldRotateSession(event) {
  const securityEvents = ['login', 'privilege_change', 'password_change']
  return securityEvents.includes(event)
}`,

// session-3-expiry
starterCode: `function isSessionActive(session, now) {
  if (session.authenticated !== true || session.revoked === true) {
    return false
  }
  const idleIsValid = Number.isFinite(session.idleExpiresAt) && now < session.idleExpiresAt
  const absoluteIsValid = Number.isFinite(session.absoluteExpiresAt) && now < session.absoluteExpiresAt
  const timeIsValid = true // TODO: บังคับทั้ง idle และ absolute timeout
  return timeIsValid
}`,
solution: `function isSessionActive(session, now) {
  if (session.authenticated !== true || session.revoked === true) {
    return false
  }
  const idleIsValid = Number.isFinite(session.idleExpiresAt) && now < session.idleExpiresAt
  const absoluteIsValid = Number.isFinite(session.absoluteExpiresAt) && now < session.absoluteExpiresAt
  const timeIsValid = idleIsValid && absoluteIsValid
  return timeIsValid
}`,

// session-4-csrf
starterCode: `function validateCsrfRequest(request) {
  const method = String(request.method).toUpperCase()
  const safeMethods = ['GET', 'HEAD', 'OPTIONS']
  if (safeMethods.includes(method)) {
    return true
  }
  if (request.cookieAuthenticated !== true) {
    return true
  }
  if (typeof request.headerToken !== 'string' || request.headerToken.length === 0) {
    return false
  }

  const tokenMatches = true // TODO: เปรียบเทียบ header token กับ session token
  return tokenMatches
}`,
solution: `function validateCsrfRequest(request) {
  const method = String(request.method).toUpperCase()
  const safeMethods = ['GET', 'HEAD', 'OPTIONS']
  if (safeMethods.includes(method)) {
    return true
  }
  if (request.cookieAuthenticated !== true) {
    return true
  }
  if (typeof request.headerToken !== 'string' || request.headerToken.length === 0) {
    return false
  }

  const tokenMatches = request.headerToken === request.sessionToken
  return tokenMatches
}`,

// session-5-revoke
starterCode: `function revokeSession() {
  return {
    authenticated: false,
    revoked: false, // TODO: ทำ Session ฝั่ง Server ให้ใช้ต่อไม่ได้
    sessionId: null,
    user: null,
    idleExpiresAt: 0,
    absoluteExpiresAt: 0
  }
}`,
solution: `function revokeSession() {
  return {
    authenticated: false,
    revoked: true,
    sessionId: null,
    user: null,
    idleExpiresAt: 0,
    absoluteExpiresAt: 0
  }
}`,
```

- [ ] **Step 3: Add exact contracts and Explain Box labels**

| ID | points | syntax | insecureBehavior | secureBehavior |
| --- | ---: | --- | --- | --- |
| `session-1-cookie` | 1 | `httpOnly: true` | `Starter ออก Session Cookie ที่ JavaScript อ่านได้` | `Browser ไม่เปิด Session Cookie ให้ JavaScript อ่าน` |
| `session-2-rotation` | 1 | `Array.includes()` | `Starter หมุน Session ID ทุก event โดยไม่มี policy` | `Session ID หมุนเมื่อ trust หรือ privilege เปลี่ยน` |
| `session-3-expiry` | 1 | `&&` | `Starter ถือว่า Session ยัง active แม้ timeout ใด timeout หนึ่งหมด` | `Session active เมื่อผ่านทั้ง idle และ absolute deadline` |
| `session-4-csrf` | 1 | `===` | `Starter ยอมรับ unsafe cookie request แม้ CSRF Token ไม่ตรง` | `Unsafe cookie request ผ่านเมื่อ token ไม่ว่างและตรงกัน` |
| `session-5-revoke` | 1 | `revoked: true` | `Starter ล้าง UI state แต่ Server Session ยังไม่ถูก revoke` | `Session ID เดิมใช้เรียก API ต่อไม่ได้หลัง Logout` |

Use these exact `securityDecision` strings in row order: `เปิด HttpOnly ให้ Session Cookie`, `หมุน Session ID เฉพาะ security event`, `ตรวจทั้ง idle และ absolute expiration`, `เปรียบเทียบ CSRF Token`, and `revoke Session ฝั่ง Server ตอน Logout`.

- [ ] **Step 4: Run focused tests and commit**

Run:

```bash
node --test tests/session-security-island.test.js tests/course-guides.test.js tests/course-schema.test.js
```

Expected: all focused tests pass.

```bash
git add src/data/islands/session-security.js tests/session-security-island.test.js
git commit -m "feat: scaffold beginner session security labs"
```

---

### Task 6: Island 5 — Secure Configuration Scaffolds

**Files:**
- Modify: `src/data/islands/secure-configuration.js`
- Modify: `tests/secure-configuration-island.test.js`

**Interfaces:**
- Consumes: the Task 1 contract and test helper.
- Produces: five configuration missions; Audit Log teaches safe-field allowlisting without recursion or functional-JavaScript traversal.

- [ ] **Step 1: Add and run the failing contract test**

```js
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

test('keeps every Secure Configuration mission focused on a beginner Security decision', () => {
  secureConfigurationIsland.exercises.forEach(assertBeginnerLabContract)
})
```

Run: `node --test tests/secure-configuration-island.test.js`

Expected: FAIL, with `config-3-audit` also failing the recursion/`reduce()` readability rule.

- [ ] **Step 2: Replace the five starter/solution pairs exactly**

```js
// config-1-secret
starterCode: `function readConfiguredSecret(config, name) {
  const allowedNames = ['SESSION_SECRET', 'CSRF_SECRET', 'API_SIGNING_KEY']
  const nameIsAllowed = true // TODO: ตรวจชื่อด้วย allowedNames.includes()
  if (!nameIsAllowed) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  const value = config[name]
  if (typeof value !== 'string' || value.length === 0) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  return { ok: true, value }
}`,
solution: `function readConfiguredSecret(config, name) {
  const allowedNames = ['SESSION_SECRET', 'CSRF_SECRET', 'API_SIGNING_KEY']
  const nameIsAllowed = allowedNames.includes(name)
  if (!nameIsAllowed) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  const value = config[name]
  if (typeof value !== 'string' || value.length === 0) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  return { ok: true, value }
}`,

// config-2-error
starterCode: `function publicErrorResponse(error) {
  const known = {
    VALIDATION_FAILED: { status: 400, code: 'VALIDATION_FAILED', message: 'ข้อมูลไม่ถูกต้อง' },
    NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'ไม่พบข้อมูล' },
    AUTH_REQUIRED: { status: 401, code: 'AUTH_REQUIRED', message: 'กรุณาเข้าสู่ระบบ' }
  }
  if (error && known[error.code]) {
    return known[error.code]
  }

  const internalError = error || { code: 'UNKNOWN', message: 'Unknown internal error' }
  return { status: 500, code: internalError.code, message: internalError.message } // TODO: คืน Generic Public Error
}`,
solution: `function publicErrorResponse(error) {
  const known = {
    VALIDATION_FAILED: { status: 400, code: 'VALIDATION_FAILED', message: 'ข้อมูลไม่ถูกต้อง' },
    NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'ไม่พบข้อมูล' },
    AUTH_REQUIRED: { status: 401, code: 'AUTH_REQUIRED', message: 'กรุณาเข้าสู่ระบบ' }
  }
  if (error && known[error.code]) {
    return known[error.code]
  }

  const internalError = error || { code: 'UNKNOWN', message: 'Unknown internal error' }
  return { status: 500, code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด กรุณาลองใหม่' }
}`,

// config-3-audit
starterCode: `function createAuditEvent(event) {
  const safeDetails = {}
  if (typeof event.details.email === 'string') {
    safeDetails.email = event.details.email
  }
  if (typeof event.details.path === 'string') {
    safeDetails.path = event.details.path
  }
  const detailsToLog = event.details // TODO: ใช้ object ที่เลือกเฉพาะ safe fields

  return {
    time: event.time,
    actor: event.actor,
    action: event.action,
    resource: event.resource,
    outcome: event.outcome,
    details: detailsToLog
  }
}`,
solution: `function createAuditEvent(event) {
  const safeDetails = {}
  if (typeof event.details.email === 'string') {
    safeDetails.email = event.details.email
  }
  if (typeof event.details.path === 'string') {
    safeDetails.path = event.details.path
  }
  const detailsToLog = safeDetails

  return {
    time: event.time,
    actor: event.actor,
    action: event.action,
    resource: event.resource,
    outcome: event.outcome,
    details: detailsToLog
  }
}`,

// config-4-headers
starterCode: `function securityHeaders(nonce) {
  const token = String(nonce)
  const objectSource = "'self'" // TODO: ปิด object source ด้วย 'none'
  const policy = "default-src 'self'; script-src 'self' 'nonce-" + token + "'; object-src " + objectSource + "; base-uri 'self'"

  return {
    'Content-Security-Policy': policy,
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY'
  }
}`,
solution: `function securityHeaders(nonce) {
  const token = String(nonce)
  const objectSource = "'none'"
  const policy = "default-src 'self'; script-src 'self' 'nonce-" + token + "'; object-src " + objectSource + "; base-uri 'self'"

  return {
    'Content-Security-Policy': policy,
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY'
  }
}`,

// config-5-cors
starterCode: `function corsPolicy(origin, allowedOrigins) {
  const originIsAllowed = true // TODO: ตรวจ exact origin ด้วย allowedOrigins.includes()
  if (originIsAllowed) {
    return {
      allowed: true,
      headers: { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
    }
  }

  return { allowed: false, headers: {} }
}`,
solution: `function corsPolicy(origin, allowedOrigins) {
  const originIsAllowed = allowedOrigins.includes(origin)
  if (originIsAllowed) {
    return {
      allowed: true,
      headers: { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
    }
  }

  return { allowed: false, headers: {} }
}`,
```

The `internalError` line in `config-2-error` remains prefilled to make the vulnerable data visible, but the learner edits only the public return line. It is not used by the secure return and may be removed in a later refactor only if doing so does not expand the learner diff.

- [ ] **Step 3: Replace Audit Log tests with safe-field allowlist expectations**

Use these exact tests in the exercise and `tests/secure-configuration-island.test.js`:

```js
{
  label: 'เก็บ Email แต่ไม่เก็บ Password หรือ Token',
  args: [{
    time: 1000,
    actor: 'u1',
    action: 'login',
    resource: 'account',
    outcome: 'denied',
    details: { email: 'nut@example.com', password: 'secret', nested: { token: 'abc' } },
  }],
  expected: {
    time: 1000,
    actor: 'u1',
    action: 'login',
    resource: 'account',
    outcome: 'denied',
    details: { email: 'nut@example.com' },
  },
},
{
  label: 'เก็บ Path แต่ไม่เก็บ Authorization',
  args: [{
    time: 2,
    actor: 'u2',
    action: 'view',
    resource: 'doc',
    outcome: 'allowed',
    details: { authorization: 'Bearer abc', path: '/docs/1' },
  }],
  expected: {
    time: 2,
    actor: 'u2',
    action: 'view',
    resource: 'doc',
    outcome: 'allowed',
    details: { path: '/docs/1' },
  },
},
```

- [ ] **Step 4: Add exact contracts and Explain Box labels**

| ID | points | syntax | insecureBehavior | secureBehavior |
| --- | ---: | --- | --- | --- |
| `config-1-secret` | 1 | `Array.includes()`, `object[key]` | `Starter อ่าน configuration name ทุกค่าที่ผู้ใช้ระบุ` | `Server อ่านเฉพาะ secret name ใน allowlist และไม่มี fallback` |
| `config-2-error` | 1 | `if` | `Starter ส่ง internal code และ message ออกสู่ public response` | `Unknown error ใช้ INTERNAL_ERROR และข้อความกลาง` |
| `config-3-audit` | 1 | `typeof`, `object.property` | `Starter copy arbitrary details รวม credential ลง Audit Log` | `Audit Log เก็บเฉพาะ email และ path ที่กำหนดไว้` |
| `config-4-headers` | 1 | `object-src 'none'` | `Starter อนุญาต object content จาก origin เดียวกัน` | `CSP ปิด object content ด้วย object-src none` |
| `config-5-cors` | 1 | `Array.includes()` | `Starter สะท้อน Access-Control-Allow-Origin ให้ทุก origin` | `Browser อ่าน response ได้เฉพาะ exact origin ใน allowlist` |

Use these exact `securityDecision` strings in row order: `อ่าน Secret เฉพาะชื่อใน allowlist`, `ซ่อน Internal Error จาก public response`, `เลือกเฉพาะ safe fields สำหรับ Audit Log`, `ปิด object content ใน CSP`, and `อนุญาต CORS เฉพาะ exact origin`.

- [ ] **Step 5: Run focused tests and commit**

Run:

```bash
node --test tests/secure-configuration-island.test.js tests/course-guides.test.js tests/course-schema.test.js
```

Expected: all focused tests pass and the official Audit solution contains no recursion or `reduce()`.

```bash
git add src/data/islands/secure-configuration.js tests/secure-configuration-island.test.js
git commit -m "feat: scaffold beginner secure configuration labs"
```

---

### Task 7: Portfolio Contract and Explain Box UI

**Files:**
- Create: `tests/beginner-lab-portfolio.test.js`
- Modify: `src/App.jsx`
- Modify: `src/components/game/CodeBattleConsole.jsx`
- Modify: `tests/course-guides.test.js`
- Modify: `tests/course-integration.test.js`

**Interfaces:**
- Consumes: all 25 migrated exercises and their `syntax` metadata.
- Produces: portfolio-wide regression coverage and learner-facing Explain Box copy.

- [ ] **Step 1: Add failing portfolio and UI-copy tests**

Create `tests/beginner-lab-portfolio.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { labs } from '../src/data/course.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const consoleSource = readFileSync(new URL('../src/components/game/CodeBattleConsole.jsx', import.meta.url), 'utf8')

test('keeps all 25 Labs inside the approved beginner contract', () => {
  const exercises = labs.flatMap((lab) => lab.exercises)
  assert.equal(exercises.length, 25)

  labs.forEach((lab) => {
    lab.exercises.forEach(assertBeginnerLabContract)
    assert.equal(lab.exercises[0].learningContract.starterCompleteness, 'guided')
    assert.ok(lab.exercises.slice(1).every(
      (exercise) => exercise.learningContract.starterCompleteness === 'practice',
    ))
  })
})

test('labels syntax help as the beginner Explain Box', () => {
  assert.match(appSource, /Explain Box/)
  assert.match(appSource, /JavaScript ที่ใช้วันนี้/)
  assert.doesNotMatch(appSource, />Syntax Lens</)
  assert.match(consoleSource, /VULNERABLE STARTER/)
})
```

Update `tests/course-guides.test.js` so every Lab guide is expected to have exactly four contract-driven steps; Final Boss keeps its existing seven steps.

- [ ] **Step 2: Run the tests and verify RED**

Run:

```bash
node --test tests/beginner-lab-portfolio.test.js tests/course-guides.test.js tests/course-integration.test.js
```

Expected: the portfolio data passes, but UI-copy assertions fail while `App.jsx` still says Syntax Lens.

- [ ] **Step 3: Rename the existing panel without changing layout**

Now that every island has a contract, remove both temporary fallbacks from `labExercise()`: set `hints: beginnerHints(config)` and `steps: beginnerGuideSteps(config)` directly. This makes missing contracts fail at import/test time instead of silently using legacy content.

Replace the mini heading in `src/App.jsx` with:

```jsx
<div className="mini-heading">
  <span aria-hidden="true">💡</span>
  <div>
    <strong id={'syntax-' + challenge.id}>Explain Box</strong>
    <small>JavaScript ที่ใช้วันนี้</small>
  </div>
</div>
```

Keep `.syntax-lens` and `.syntax-grid` class names so no CSS layout migration is needed.

In `src/components/game/CodeBattleConsole.jsx`, replace the `<strong>` content with this conditional label:

```jsx
<strong>
  {project ? 'CODE BATTLE · solution.js' : 'VULNERABLE STARTER · แก้เฉพาะ TODO'}
</strong>
```

- [ ] **Step 4: Run portfolio, UI, runner, and guide tests**

Run:

```bash
node --test tests/beginner-lab-portfolio.test.js tests/course-guides.test.js tests/course-integration.test.js tests/runner.test.js tests/runner-preview.test.js tests/security-flow.test.js
```

Expected: all focused tests pass.

- [ ] **Step 5: Commit portfolio coverage and Explain Box copy**

```bash
git add src/App.jsx src/components/game/CodeBattleConsole.jsx tests/beginner-lab-portfolio.test.js tests/course-guides.test.js tests/course-integration.test.js
git commit -m "feat: enforce beginner lab portfolio contract"
```

---

### Task 8: Beginner-Agent Acceptance and Full Verification

**Files:**
- Verify only unless the novice audit finds a contract failure.

**Interfaces:**
- Consumes: the final 25 Labs, Guide, Explain Box, runner, simulation, and solution.
- Produces: evidence that every mission is understandable without advanced JavaScript knowledge.

- [ ] **Step 1: Run the complete automated suite serially**

Run:

```bash
node --test --test-concurrency=1
npm run lint
npm run build
git diff --check
```

Expected: all tests pass, lint exits 0, production build succeeds, and no whitespace errors are reported.

- [ ] **Step 2: Dispatch one read-only beginner-agent audit**

Give one agent this exact persona and rubric:

```text
READ-ONLY. Do not edit files. You know only function, const, if, arrays,
objects, property access, and return. Audit all 25 Labs in order. For each
Lab answer: (1) Can I identify the only TODO(s)? (2) Can I explain the
Security decision without solving unrelated JavaScript? (3) Does Explain
Box cover every syntax I must type? (4) Is starter runnable? (5) Does the
solution change only the TODO line(s) and remain readable? Mark PASS/FAIL
with one concrete reason. Acceptance requires 25/25 PASS.
```

Expected: 25/25 PASS. Any FAIL returns implementation to the owning island task; do not waive a novice blocker.

- [ ] **Step 3: Verify the learner flow in both themes**

Open one Guided and one Practice mission from every island. For each:

1. Confirm starter is visible with one or two localized TODO comments.
2. Click Compile before editing; at least one Security test must fail without a syntax error.
3. Confirm Explain Box contains only the syntax required by the TODO.
4. Apply the solution and confirm all tests pass.
5. Confirm Strategy Scroll explains the Security outcome before showing code.

Repeat the layout check in Light and Night themes. Browser console must remain empty.

- [ ] **Step 4: Verify the narrow viewport**

At 390×844, open Explain Box, editor, Battle Log, Hint, Strategy Scroll, and Guide. Evaluate:

```js
document.documentElement.scrollWidth === document.documentElement.clientWidth
```

Expected: `true`, with no clipped TODO, horizontal page overflow, or collapsed learning card.

- [ ] **Step 5: Confirm repository state**

Run: `git status --short`

Expected: only the user's pre-existing `SKILL.md` and `src/imgs/SClogo1.png` changes remain. Restore generated `dist/index.html` if the build changed it; do not stage either user file.

No final implementation commit is needed when this task changes no files. If an audit failure required a code fix, rerun the owning focused tests and Task 8 Step 1 before committing that narrowly scoped fix.
