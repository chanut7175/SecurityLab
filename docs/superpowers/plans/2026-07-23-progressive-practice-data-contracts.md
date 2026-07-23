# Progressive Practice Data Contracts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert all 25 beginner Coding Labs into contract-first progressive missions so learners can discover every input path before editing, practice one security decision at a time, and see contract, JavaScript, security-test, and simulation feedback as separate stages.

**Architecture:** Keep the existing React/Vite app, Web Worker runner, exercise IDs, XP keys, drafts, and course structure. Add one versioned `dataContract` source of truth per exercise; validate it with pure schema helpers; parse learner JavaScript with a declared `acorn` dependency; derive one immutable contract view model for the full panel, desktop dock, and mobile sheet; and attach non-blocking contract diagnostics to the existing runner result. Migrate one island at a time behind focused contract tests, then finish with the 25/25 portfolio audit and browser acceptance checks.

**Tech Stack:** React 18, Vite 6, Node.js test runner, Express 5, Web Worker runner, Acorn JavaScript parser, CSS modules already organized under `src/styles/`.

## Global Constraints

- Work on `main` as approved by the user; do not create a worktree or feature branch.
- Do not stage or commit `SKILL.md` or `docs/superpowers/specs/2026-07-22-beginner-security-decision-labs-design.md`.
- Treat `docs/superpowers/specs/2026-07-23-progressive-practice-data-contract-design.md` as the authoritative approved design. Do not silently broaden its matcher DSL or scope.
- Preserve all 25 existing exercise IDs, island IDs, XP values, draft keys, completion identity, and Final Boss behavior.
- `dataContract.schemaVersion` is required and must equal `1`; missing or unsupported versions fail validation without fallback.
- `branches[].expected` is the policy invariant. `tests[].expected` is the full case output and must agree with its `expectedBranchId`. `knownVulnerableBehaviors[].observedOutput` is only deep-partial evidence of unsafe Starter behavior.
- Use positional `args` everywhere. Resolve `equalsInputPath` by mapping the path root to the corresponding parameter index.
- A Starter must parse and execute every simulation case without crashing and expose at least one declared known vulnerability. A Solution must satisfy every full expected output and every branch invariant.
- Contract diagnostics warn but never block the worker runner. Syntax/runtime and security failures retain their existing behavior.
- Beginner solutions must not require computed property access, optional chaining, nullish coalescing, complex destructuring, nested ternaries, or unrelated JavaScript tricks.
- Apply TDD in every task: add the failing focused test, run it and observe the intended failure, implement the smallest change, rerun focused tests, then commit only the task files.
- Before every commit run `git diff --check` and inspect `git status --short` so user-owned files remain unstaged.

---

### Task 1: Declare the parser and add shared JavaScript analysis

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `src/javascript-analysis.js`
- Create: `tests/javascript-analysis.test.js`

- [ ] **Step 1: Write parser behavior tests**

Cover successful parsing with ranges/comments, syntax-error normalization, static member paths, literal bracket access, nested access, and computed access:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeJavaScript, collectMemberAccesses } from '../src/javascript-analysis.js'

test('analyzeJavaScript returns ranges and comments', () => {
  const analysis = analyzeJavaScript('function read(input) { return input.age // marker\n }')
  assert.equal(analysis.ok, true)
  assert.equal(analysis.comments[0].value.trim(), 'marker')
  assert.equal(typeof analysis.ast.body[0].start, 'number')
  assert.equal(typeof analysis.ast.body[0].end, 'number')
})

test('collectMemberAccesses distinguishes static and dynamic paths', () => {
  const analysis = analyzeJavaScript(`
    function read(input, request, key) {
      return [input.age, input['name'], request.body.email, input[key]]
    }
  `)
  assert.deepEqual(collectMemberAccesses(analysis.ast), [
    { path: 'input.age', root: 'input', dynamic: false, start: 63, end: 72 },
    { path: 'input.name', root: 'input', dynamic: false, start: 74, end: 87 },
    { path: 'request.body.email', root: 'request', dynamic: false, start: 89, end: 107 },
    { path: null, root: 'input', dynamic: true, start: 109, end: 119 },
  ])
})
```

Do not depend on exact source offsets in the final test if formatting makes them brittle; assert the four `{ path, root, dynamic }` projections and separately assert numeric ranges.

- [ ] **Step 2: Run the focused test and confirm the missing-module failure**

Run: `node --test tests/javascript-analysis.test.js`

Expected: FAIL because `src/javascript-analysis.js` does not exist.

- [ ] **Step 3: Install Acorn as a production dependency**

Run: `npm install acorn@^8.15.0 --save`

Expected: `package.json` and `package-lock.json` declare Acorn under `dependencies`, not only as a transitive or dev dependency.

- [ ] **Step 4: Implement the analysis module**

Use a generic AST walker so the same parsed tree can serve diagnostics and editable-region validation:

```js
import { parse } from 'acorn'

export function analyzeJavaScript(source) {
  const comments = []
  try {
    const ast = parse(source, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      ranges: true,
      onComment: comments,
    })
    return { ok: true, ast, comments }
  } catch (error) {
    return {
      ok: false,
      error: {
        message: error.message,
        line: error.loc?.line ?? null,
        column: error.loc?.column ?? null,
      },
      comments,
    }
  }
}

export function walkAst(node, visit, parent = null) {
  if (!node || typeof node !== 'object') return
  if (typeof node.type === 'string') visit(node, parent)
  for (const [key, value] of Object.entries(node)) {
    if (key === 'parent' || key === 'loc' || key === 'range') continue
    if (Array.isArray(value)) value.forEach((child) => walkAst(child, visit, node))
    else if (value && typeof value.type === 'string') walkAst(value, visit, node)
  }
}
```

Add an internal `memberPath(node)` that accepts dot properties and string-literal brackets, recursively builds nested paths, and returns `{ path: null, root, dynamic: true }` for computed non-literals. `collectMemberAccesses()` must omit inner duplicates such as `request.body` when the same node is the object of `request.body.email`.

- [ ] **Step 5: Verify and commit**

Run: `node --test tests/javascript-analysis.test.js`

Run: `npm run lint -- --quiet`

Run: `git diff --check`

Commit: `feat: add declared javascript parser`

---

### Task 2: Implement the versioned Data Contract validator

**Files:**
- Create: `src/data/data-contract.js`
- Create: `tests/data-contract.test.js`
- Modify: `src/data/course-schema.js`
- Modify: `tests/course-schema.test.js`

- [ ] **Step 1: Add failing tests for schema version and structural rules**

Create a valid fixture with two parameters and assert these errors independently:

```js
assert.deepEqual(validateDataContract(validExercise, 'exercise'), [])
assert.match(validateDataContract(withoutVersion, 'exercise').join('\n'), /schemaVersion must equal 1/)
assert.match(validateDataContract(withVersionTwo, 'exercise').join('\n'), /unsupported schemaVersion 2/)
assert.match(validateDataContract(withWrongArgCount, 'exercise').join('\n'), /args length/)
assert.match(validateDataContract(withUnknownRequiredPath, 'exercise').join('\n'), /requiredPaths/)
assert.match(validateDataContract(withUnknownBranch, 'exercise').join('\n'), /expectedBranchId/)
assert.match(validateDataContract(withUnknownCaseId, 'exercise').join('\n'), /caseIds/)
```

Also assert that all simulation-case IDs and branch IDs are unique and every `requiredPaths[].editIds` points to a declared `editableRegions[].id`.

- [ ] **Step 2: Add failing branch-invariant tests**

Use both supported assertion kinds:

```js
const rejected = {
  id: 'underage-profile',
  args: [{ name: 'Nut', age: 12 }],
  expectedBranchId: 'rejected',
  expected: { ok: false, value: { name: 'Nut', age: 12 } },
}

const corsAllowed = {
  id: 'trusted-origin',
  args: [{ origin: 'https://learn.example' }],
  expectedBranchId: 'allowed',
  expected: { headers: { 'Access-Control-Allow-Origin': 'https://learn.example' } },
}
```

Verify that `{ 'result.ok': false }` accepts `rejected`, rejects the same case with `ok: true`, and that `{ equalsInputPath: 'request.origin' }` is resolved from the positional argument for parameter `request`.

- [ ] **Step 3: Implement path and invariant helpers**

Export these stable interfaces:

```js
export const DATA_CONTRACT_SCHEMA_VERSION = 1
export function getPathValue(value, path) {}
export function resolveInputPath(dataContract, args, path) {}
export function assertionMatches({ assertion, output, dataContract, args }) {}
export function validateDataContract(exercise, exercisePath = 'exercise') {}
```

`getPathValue()` must accept dot-separated paths only. `assertionMatches()` strips the leading `result.` before reading full case output. The only object matcher accepted in version 1 is an object with exactly one string field named `equalsInputPath`; every other matcher shape is a validation error.

- [ ] **Step 4: Integrate the validator into `validateCourse()`**

In `validateLabs()`, after the existing basic exercise checks, validate contracts that have already migrated:

```js
if (exercise.dataContract) {
  errors.push(...validateDataContract(exercise, exercisePath))
}
```

Update imports and course-schema tests. This temporary conditional is required only so islands can migrate one at a time without making the untouched islands invalidate the whole course. Task 15 removes the conditional, makes `dataContract` mandatory for every Lab, and proves the complete 25/25 course.

- [ ] **Step 5: Verify and commit**

Run: `node --test tests/data-contract.test.js tests/course-schema.test.js`

Run: `npm run lint -- --quiet`

Run: `git diff --check`

Commit: `feat: validate versioned lab data contracts`

---

### Task 3: Build the single Contract view model

**Files:**
- Modify: `src/data/data-contract.js`
- Modify: `tests/data-contract.test.js`

- [ ] **Step 1: Add a failing view-model test**

Assert that one validated contract produces signature, parameter groups, flattened available fields, required-path highlights, examples, return fields, branches, and vulnerabilities without mutating the source:

```js
const before = structuredClone(contract)
const model = buildContractViewModel(contract)

assert.equal(model.schemaVersion, 1)
assert.equal(model.signature, 'validateProfileRequest(input)')
assert.deepEqual(model.availableFields[1], {
  path: 'input.age',
  type: 'string | number',
  source: 'JSON request body',
  required: true,
  example: '18',
  description: 'อายุที่ request ส่งมาและยังไม่น่าเชื่อถือ',
  usedByEdits: ['profile-age-source'],
  highlighted: true,
})
assert.deepEqual(contract, before)
```

- [ ] **Step 2: Implement and freeze the pure model**

Export:

```js
export function buildContractViewModel(dataContract) {}
```

The returned shape must be UI-neutral:

```js
{
  schemaVersion,
  signature,
  parameters,
  availableFields,
  examples,
  returns: { type, displayShape, fields },
  branches,
  knownVulnerableBehaviors,
}
```

Clone arrays/records rather than returning mutable raw-contract references. Do not embed open/closed state, responsive flags, CSS class names, or duplicated labels.

- [ ] **Step 3: Verify and commit**

Run: `node --test tests/data-contract.test.js`

Run: `git diff --check`

Commit: `feat: derive shared contract view model`

---

### Task 4: Replace line-diff checks with semantic editable-region validation

**Files:**
- Create: `src/editable-regions.js`
- Create: `tests/editable-regions.test.js`
- Modify: `tests/helpers/beginner-lab-contract.js`

- [ ] **Step 1: Define marker syntax and add failing tests**

Lock markers to a stable edit ID placed in the same statement as the vulnerable expression:

```js
const ok = true // TODO(profile-validity): รวมผลตรวจชื่อและอายุ
```

Test expression replacement, whitespace/comment tolerance, unresolved markers, unknown edit IDs, duplicate IDs, edits outside the smallest marked AST node, signature changes, and control-flow changes.

- [ ] **Step 2: Implement the semantic validator**

Export:

```js
export function validateEditableRegions({ starterCode, solution, editableRegions }) {}
```

Return `{ valid, errors, starterRegions, solutionRegions }`. Use `analyzeJavaScript()` and comments/ranges. For each `TODO(edit-id)` comment, select the smallest enclosing node allowed by `editableRegions[].kind`:

- `expression`: the nearest expression node on that statement.
- `statement`: the nearest complete statement.
- `property-value`: the value node of the nearest object property.

Create a normalized AST representation that removes `start`, `end`, location, comments, and raw literal formatting. In the Starter, bind each marker to a structural AST address made from parent property names and array indexes, such as `body[0].body.body[2].declarations[0].init`. Resolve the node at that same structural address in the Solution; the Solution must not retain the marker comment. Replace both approved nodes with `{ type: 'EditableRegion', id }` before comparing scaffolds, then compare each real Starter/Solution region pair to ensure it changed and matches the declared `kind`. Reject a missing structural address, a changed node kind, or any difference outside the replaced addresses.

- [ ] **Step 3: Replace the beginner helper's raw line count**

Delete `changedLineCount()`. Count markers with `/\/\/\s*TODO\(([^)]+)\):/g`, assert IDs match `editableRegions`, and call `validateEditableRegions()`. Keep the existing readability bans and starter/solution execution assertions until Task 6 centralizes branch evidence.

- [ ] **Step 4: Verify and commit**

Run: `node --test tests/editable-regions.test.js`

Run: `npm run lint -- --quiet`

Run: `git diff --check`

Commit: `test: validate editable regions semantically`

---

### Task 5: Add non-blocking Data Contract diagnostics

**Files:**
- Create: `src/contract-diagnostics.js`
- Create: `tests/contract-diagnostics.test.js`

- [ ] **Step 1: Add failing diagnostic tests**

Cover:

- `input.age`, `input['age']`, and `request.body.email` when declared: no warning.
- `input.old`: `unknown-direct` warning with `valueBehavior: 'undefined'`.
- `input.user.name` when `input.user` is absent: `unknown-intermediate` warning with `valueBehavior: 'runtime-error-risk'`.
- `input[key]`: `dynamic-access` warning listing fields rooted at `input`.
- parser failure: return a `syntax` diagnostic but do not throw.

- [ ] **Step 2: Implement the pure diagnostic function**

Export:

```js
export function diagnoseContractPaths({ code, dataContract }) {}
```

Each diagnostic uses:

```js
{
  id,
  severity: 'warning',
  kind,
  expression,
  message,
  availablePaths,
  start,
  end,
}
```

Compare access paths against `parameters[].fields[].path`. For nested paths, find the first missing prefix. Do not flag built-in properties that begin after a declared scalar/string path, such as `input.name.length`, or known normalization calls like `.trim()` and `.toLowerCase()`; the contract ends at learner data, not JavaScript prototype APIs.

- [ ] **Step 3: Verify and commit**

Run: `node --test tests/contract-diagnostics.test.js`

Run: `git diff --check`

Commit: `feat: diagnose learner data paths`

---

### Task 6: Make runner results branch-aware without changing pass semantics

**Files:**
- Modify: `src/runner-engine.js`
- Modify: `src/runner.js`
- Modify: `src/runner.worker.js`
- Modify: `tests/runner.test.js`
- Modify: `tests/runner-preview.test.js`

- [ ] **Step 1: Add failing branch metadata tests**

Assert that each result preserves `id` and `expectedBranchId`, reports normalized raw output as `actualValue`, and keeps the existing printable `actual`/`expected` used by Battle Log. Preview remains supported for the selected simulation case.

- [ ] **Step 2: Extend the runner payload and result**

Pass test objects unchanged through `runner.js` and the worker. In `executeChallenge()` return:

```js
{
  id: test.id,
  label: test.label,
  expectedBranchId: test.expectedBranchId,
  passed: sameValue(actual, test.expected),
  expected: printable(test.expected),
  actual: printable(actual),
  expectedValue: normalize(test.expected),
  actualValue: normalize(actual),
}
```

Do not make `branches[].expected` a second worker pass/fail mechanism; schema validation proves test/branch consistency, while full case output remains the worker's authoritative pass condition.

- [ ] **Step 3: Verify and commit**

Run: `node --test tests/runner.test.js tests/runner-preview.test.js`

Run: `git diff --check`

Commit: `feat: expose simulation branch metadata`

---

### Task 7: Render the full Contract panel and desktop Available Data dock

**Files:**
- Create: `src/components/game/DataContractPanel.jsx`
- Create: `src/components/game/AvailableDataDock.jsx`
- Create: `tests/data-contract-ui.test.js`
- Modify: `tests/react-elements.js`
- Modify: `src/styles/pixel-lab.css`
- Modify: `src/styles/pixel-responsive.css`

- [ ] **Step 1: Add failing server-rendered UI tests**

Render both components from the same `contractViewModel` fixture. Assert the full panel includes signature, every parameter field, positional examples, return fields, secure branch labels, and known vulnerable behavior. Assert the dock includes only available/required paths and required-path reasons. Assert neither component accepts a raw `dataContract` prop.

- [ ] **Step 2: Implement the two presentational components**

Use these interfaces:

```jsx
<DataContractPanel model={contractViewModel} />
<AvailableDataDock model={contractViewModel} onOpenMobile={openContractSheet} />
```

Use semantic sections and `<dl>`/`<table>` where appropriate. A required field must show text such as `ใช้ในจุดแก้ profile-age-source`, not color alone. Branches are labeled `ผลลัพธ์ที่ปลอดภัย`; vulnerabilities are labeled `พฤติกรรมของ Starter ที่ต้องแก้`.

- [ ] **Step 3: Add balanced desktop and mobile CSS**

The full panel is normal document flow before Explain Box. The dock is `position: sticky` immediately above the workbench, constrained to the workspace width with `min-width: 0`, wrapping chips, and no new third editor column. Under the existing mobile breakpoint, hide the dock details and show only the open-sheet button. Add light/night token-compatible colors and focus-visible outlines.

- [ ] **Step 4: Verify and commit**

Run: `node --test tests/data-contract-ui.test.js tests/lab-ui-regression.test.js`

Run: `npm run lint -- --quiet`

Run: `git diff --check`

Commit: `feat: add contract panel and data dock`

---

### Task 8: Add the accessible mobile Contract sheet

**Files:**
- Create: `src/components/game/DataContractSheet.jsx`
- Create: `src/dialog-focus.js`
- Create: `tests/data-contract-sheet.test.js`
- Create: `tests/dialog-focus.test.js`
- Modify: `src/components/game/GuideModal.jsx`
- Modify: `src/guide-modal.js`
- Modify: `tests/guide-modal-state.test.js`
- Modify: `src/styles/pixel-lab.css`
- Modify: `src/styles/pixel-responsive.css`

- [ ] **Step 1: Extract generic dialog focus tests before changing GuideModal**

Move the reusable behavior behind:

```js
export function lockDialogEnvironment(documentLike, backgroundSelector = '.game-shell') {}
export function trapDialogFocus(event, dialog) {}
```

Preserve body overflow, prior `inert`, Tab/Shift+Tab wrapping, and cleanup. Keep compatibility exports in `guide-modal.js` so existing tests do not break during extraction.

- [ ] **Step 2: Add failing sheet interaction tests**

Test `role="dialog"`, `aria-modal="true"`, focus on close button after open, Escape, close button, backdrop-only close, focus restoration to the trigger, body/inert cleanup, and cleanup when `challengeId` changes while open.

- [ ] **Step 3: Implement `DataContractSheet`**

Use a portal and the same `model` as the other two contract UIs:

```jsx
<DataContractSheet
  challengeId={challenge.id}
  model={contractViewModel}
  open={contractSheetOpen}
  triggerRef={contractTriggerRef}
  onClose={() => setContractSheetOpen(false)}
/>
```

On cleanup restore body/inert before calling `triggerRef.current?.focus()`. Render the complete field, return, branch, and vulnerability content rather than a second raw-contract interpretation.

- [ ] **Step 4: Add mobile and reduced-motion CSS**

At 390×844 the sheet must fit `100dvh`, scroll internally, wrap code/paths, and never widen the page. Disable transform transitions inside `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 5: Verify and commit**

Run: `node --test tests/dialog-focus.test.js tests/data-contract-sheet.test.js tests/guide-modal-state.test.js tests/guide-modal-integration.test.js`

Run: `npm run lint -- --quiet`

Run: `git diff --check`

Commit: `feat: add accessible contract bottom sheet`

---

### Task 9: Integrate the contract-first compile pipeline into the Lab workspace

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/game/BattleLog.jsx`
- Modify: `src/components/game/SecurityFlow.jsx`
- Modify: `src/components/game/CodeBattleConsole.jsx`
- Modify: `src/ui-copy.js`
- Modify: `tests/battle-log.test.js`
- Modify: `tests/security-flow.test.js`
- Modify: `tests/lab-ui-regression.test.js`
- Modify: `src/styles/pixel-lab.css`
- Modify: `src/styles/pixel-responsive.css`

- [ ] **Step 1: Add failing learner-flow tests**

Assert source/component order is:

1. `QuestLog`
2. `SecurityFlow`
3. `DataContractPanel`
4. Explain Box
5. `AvailableDataDock`
6. `CodeBattleConsole` and `BattleLog`

Assert Battle Log shows a Data Contract Check group before JavaScript/Security results and that a warning can coexist with passing security tests.

- [ ] **Step 2: Build the view model once per challenge**

Inside `ChallengeWorkspace`:

```js
const contractViewModel = useMemo(
  () => project || !challenge.dataContract
    ? null
    : buildContractViewModel(challenge.dataContract),
  [challenge, project],
)
```

Pass this model to all three contract UIs. Do not call `buildContractViewModel()` inside components.

- [ ] **Step 3: Run diagnostics before the worker and attach them to the result**

At the start of `compileAndTest()`:

```js
const contractDiagnostics = project
  ? []
  : diagnoseContractPaths({ code, dataContract: challenge.dataContract })

const nextResult = await runCode(/* existing payload */)
const resultWithDiagnostics = { ...nextResult, contractDiagnostics }
```

Always call `runCode()`, even with warnings. If Acorn reports syntax failure, show it in Data Contract Check but let the worker retain the authoritative compile-error state.

- [ ] **Step 4: Separate Battle Log stages and simulation terminology**

Render:

- Data Contract Check: pass message or warnings.
- JavaScript Check: worker compile/runtime error.
- Security Tests: case label, expected branch, full actual/expected.
- Simulation Result: continue to drive Security Flow preview.

Update `SecurityFlow` copy to distinguish `Expected branch` from `Actual result`; do not label a vulnerable Starter output as a valid unsafe contract branch.

- [ ] **Step 5: Reset sheet/result state on mission changes**

The keyed `ChallengeWorkspace` already remounts per exercise. Still ensure sheet effects perform cleanup, and Reset clears result/diagnostics while preserving existing draft behavior.

- [ ] **Step 6: Verify and commit**

Run: `node --test tests/battle-log.test.js tests/security-flow.test.js tests/lab-ui-regression.test.js tests/runner.test.js`

Run: `npm run lint -- --quiet`

Run: `git diff --check`

Commit: `feat: integrate contract-first lab feedback`

---

### Task 10: Migrate Island 1 — Untrusted Input

**Files:**
- Modify: `src/data/islands/helpers.js`
- Modify: `src/data/islands/untrusted-input.js`
- Modify: `tests/untrusted-input-island.test.js`
- Modify: `tests/beginner-lab-portfolio.test.js`

- [ ] **Step 1: Extend `labExercise()` without inferred contract data**

Copy through `dataContract`, `editableRegions`, `progressionLevel`, and optional `progressionRationale`. Keep guide generation but derive input/output/example text from the contract only when the old `beforeYouCode` field is intentionally removed in a later cleanup; do not maintain two conflicting schemas.

- [ ] **Step 2: Add Island 1 contract tests**

Assert IDs/function names remain:

| Order | Exercise ID | Function | Level | Marker count |
| ---: | --- | --- | --- | ---: |
| 1 | `input-1-validation` | `validateProfileRequest` | guided | 1 |
| 2 | `input-2-allowlist` | `allowlistedSort` | supported | 2 |
| 3 | `input-3-xss` | `renderCommentText` | applied | 2 |
| 4 | `input-4-sql` | `buildUserLookup` | combined | 3 |
| 5 | `input-5-path` | `resolveDownloadPath` | independent | 4 |

- [ ] **Step 3: Implement exact learner decisions**

Use these editable actions and prefill everything else:

| Mission | Edit IDs and secure expression |
| --- | --- |
| Profile | `profile-validity` → `nameIsValid && ageIsValid` |
| Sort | `sort-source` → `request.query.sort`; `sort-allowed` → `allowed.includes(normalized)` |
| XSS | `comment-source` → `response.comment`; `comment-sink` → `'textContent'` |
| SQL | `email-source` → `request.body.email`; `email-normalized` → `String(email).trim().toLowerCase()` using separate readable statements; `sql-values` → `[normalizedEmail]` |
| Path | `filename-source` → `request.query.filename`; `filename-normalized` → `String(filename).trim()`; `path-contained` → `candidate.startsWith(root + '/')`; `safe-path-result` → `contained ? candidate : null`, expressed with readable `if` control flow already scaffolded |

For SQL, the fixed Starter/Solution query text is `SELECT id, email FROM users WHERE email = ?`; never concatenate normalized input. Explain Box must explicitly say normalization provides consistency, while placeholders separate SQL text from values.

For XSS, contract source describes `response.comment` as untrusted text and output says it must be displayed as text, not HTML.

- [ ] **Step 4: Add complete branch/case evidence**

Every case gets stable `id`, `expectedBranchId`, and full `expected`. Each mission has at least one secure accepted branch, one secure rejected/escaped branch where applicable, and one known vulnerable behavior linked by `caseIds` to an actual failing Starter result.

- [ ] **Step 5: Verify and commit**

Run: `node --test tests/untrusted-input-island.test.js tests/data-contract.test.js tests/beginner-lab-portfolio.test.js`

Run: `git diff --check`

Commit: `feat: migrate untrusted input missions`

---

### Task 11: Migrate Island 2 — Authentication

**Files:**
- Modify: `src/data/islands/authentication.js`
- Modify: `tests/authentication-island.test.js`
- Modify: `tests/beginner-lab-portfolio.test.js`

- [ ] **Step 1: Add progression and contract assertions**

| Order | Exercise ID | Function | Level | Marker count |
| ---: | --- | --- | --- | ---: |
| 1 | `auth-1-password` | `verifyLoginPassword` | guided | 1 |
| 2 | `auth-2-generic-error` | `loginResponse` | supported | 2 |
| 3 | `auth-3-rate-limit` | `checkLoginLimit` | applied | 2 |
| 4 | `auth-4-mfa` | `completeMfaLogin` | combined | 3 |
| 5 | `auth-5-reset` | `consumeResetToken` | independent | 4 |

- [ ] **Step 2: Implement exact learner decisions**

| Mission | Edit IDs and secure expression |
| --- | --- |
| Password | `password-digest-match` → `submittedDigest === account.passwordDigest` |
| Generic error | `login-state-source` → `loginResult.status`; `public-login-message` → `'อีเมลหรือรหัสผ่านไม่ถูกต้อง'` |
| Rate limit | `attempt-count-source` → `state.failedAttempts`; `attempt-limit` → `failedAttempts >= maxAttempts` |
| MFA | `mfa-state-source` → `account.mfaVerified`; `mfa-session-condition` → `passwordOk && mfaVerified`; `mfa-session-state` → `'authenticated'` only inside the prepared safe branch |
| Reset | `reset-unused` → `token.used === false`; `reset-unexpired` → `now <= token.expiresAt`; `reset-can-use` → `purposeIsValid && isUnused && isNotExpired`; `reset-consume` → `true` assigned to `token.used` inside the prepared `if (canReset)` block |

Prefill `const purposeIsValid = token.purpose === 'password-reset'` and the entire return shape. Reset Token must not ask the learner to invent control flow.

- [ ] **Step 3: Verify Starter/Solution evidence and commit**

Run: `node --test tests/authentication-island.test.js tests/beginner-lab-portfolio.test.js`

Run: `git diff --check`

Commit: `feat: migrate authentication missions`

---

### Task 12: Migrate Island 3 — Authorization and Access Control

**Files:**
- Modify: `src/data/islands/access-control.js`
- Modify: `tests/access-control-island.test.js`
- Modify: `tests/beginner-lab-portfolio.test.js`

- [ ] **Step 1: Add progression and contract assertions**

| Order | Exercise ID | Function | Level | Marker count |
| ---: | --- | --- | --- | ---: |
| 1 | `access-1-ownership` | `canReadDocument` | guided | 1 |
| 2 | `access-2-idor` | `getAuthorizedDocument` | supported | 2 |
| 3 | `access-3-permission` | `hasPermission` | applied | 2 |
| 4 | `access-4-tenant` | `filterTenantRecords` | combined | 3 |
| 5 | `access-5-mass-assignment` | `pickWritableUserFields` | independent | 4 |

- [ ] **Step 2: Implement exact learner decisions**

| Mission | Edit IDs and secure expression |
| --- | --- |
| Ownership | `ownership-check` → `user.id === document.ownerId` |
| IDOR | `resource-id-source` → `request.params.documentId`; `resource-owner-check` → `document.ownerId === serverIdentity.userId` |
| Permission | `trusted-role-source` → `serverIdentity.role`; `permission-check` → `permissions[role].includes(action)` with the role-map existence guard prefilled |
| Tenant | `tenant-source` → `serverIdentity.tenantId`; `record-tenant-source` → `record.tenantId`; `tenant-match` → `recordTenantId === tenantId` |
| Mass assignment | `display-name-source` → `request.body.displayName`; `bio-source` → `request.body.bio`; `role-permission` → `serverIdentity.role === 'admin'`; `allowed-role-source` → `request.body.role` inside the prepared admin-only branch |

Tenant Starter must include `records.filter(function (record) { ... })`. Mass Assignment Starter must prefill `updatedUser` with safe fields and `role: currentUser.role`, then only conditionally assign the requested role.

- [ ] **Step 3: Verify and commit**

Run: `node --test tests/access-control-island.test.js tests/beginner-lab-portfolio.test.js`

Run: `git diff --check`

Commit: `feat: migrate access control missions`

---

### Task 13: Migrate Island 4 — Session, Cookie, and CSRF

**Files:**
- Modify: `src/data/islands/session-security.js`
- Modify: `tests/session-security-island.test.js`
- Modify: `tests/beginner-lab-portfolio.test.js`

- [ ] **Step 1: Add progression and contract assertions**

| Order | Exercise ID | Function | Level | Marker count |
| ---: | --- | --- | --- | ---: |
| 1 | `session-1-cookie` | `createSessionCookie` | guided | 1 |
| 2 | `session-2-rotation` | `shouldRotateSession` | supported | 2 |
| 3 | `session-3-expiry` | `isSessionActive` | applied | 2 |
| 4 | `session-4-csrf` | `validateCsrfRequest` | combined | 3 |
| 5 | `session-5-revoke` | `revokeSession` | independent | 3 |

`session-5-revoke` is below the 3–4 guidance only if the final source has fewer than three markers; with the specified three assignments no `progressionRationale` is needed.

- [ ] **Step 2: Implement exact learner decisions**

| Mission | Edit IDs and secure expression |
| --- | --- |
| Cookie | `cookie-http-only` → `true` |
| Rotation | `rotation-event-source` → `request.event`; `rotation-required` → `securityEvents.includes(event)` |
| Expiry | `idle-active` → `now - session.lastSeenAt <= idleLimitMs`; `absolute-active` → `now - session.createdAt <= absoluteLimitMs` |
| CSRF | `csrf-header-source` → `request.headerToken`; `csrf-session-source` → `session.csrfToken`; `csrf-match` → `headerToken === sessionToken` |
| Logout | `logout-revoked` → `true`; `logout-session-id` → `null`; `logout-user` → `null` |

Session Rotation returns a prepared state object containing `rotate`, `currentSessionId`, and `nextSessionId`. For `login`, `password-change`, and `privilege-change`, the secure branch selects the prepared new ID; `page-view` retains the current ID. The learner must see the state transition, not only a boolean.

Logout's return shape is exactly `{ revoked: true, sessionId: null, user: null }` in every test and contract example.

- [ ] **Step 3: Verify and commit**

Run: `node --test tests/session-security-island.test.js tests/beginner-lab-portfolio.test.js`

Run: `git diff --check`

Commit: `feat: migrate session security missions`

---

### Task 14: Migrate Island 5 — Secure Configuration

**Files:**
- Modify: `src/data/islands/secure-configuration.js`
- Modify: `tests/secure-configuration-island.test.js`
- Modify: `tests/csp-self-runner.test.js`
- Modify: `tests/beginner-lab-portfolio.test.js`

- [ ] **Step 1: Add progression and contract assertions**

| Order | Exercise ID | Function | Level | Marker count |
| ---: | --- | --- | --- | ---: |
| 1 | `config-1-secret` | `readConfiguredSecret` | guided | 1 |
| 2 | `config-2-error` | `publicErrorResponse` | supported | 2 |
| 3 | `config-3-audit` | `createAuditEvent` | applied | 2 |
| 4 | `config-4-headers` | `securityHeaders` | combined | 3 |
| 5 | `config-5-cors` | `corsPolicy` | independent | 4 |

Rename only the visible first mission title to `Safe Secret Lookup`; preserve ID and function name.

- [ ] **Step 2: Implement exact learner decisions**

| Mission | Edit IDs and secure expression |
| --- | --- |
| Secret | `secret-name-allowed` → `allowedNames.includes(request.query.name)`; lookup stays in prepared safe branch |
| Public error | `error-code-source` → `error.code`; `public-error-message` → `'เกิดข้อผิดพลาด กรุณาลองใหม่'` |
| Audit | `audit-user-source` → `serverIdentity.userId`; `audit-action-source` → `request.action`; return object is prefilled and excludes password/token fields |
| CSP | `csp-nonce-source` → `request.nonce`; `csp-object-source` → `"object-src 'none'"`; `csp-object-directive` → `objectSrc` in the prepared policy array |
| CORS | `cors-origin-source` → `request.origin`; `cors-origin-allowed` → `allowedOrigins.includes(origin)`; `cors-allowed-shape` → `allowedHeaders`; `cors-denied-shape` → `deniedHeaders` through prepared readable branches |

CSP Starter must prefill:

```js
const nonce = String(request.nonce)
const scriptSrc = "'self' 'nonce-" + nonce + "'"
const objectSrc = "object-src 'none'"
const policy = [
  "default-src 'self'",
  'script-src ' + scriptSrc,
  objectSrc,
].join('; ')
return { policy }
```

Place the three markers on the nonce source, object directive value, and array entry without requiring the learner to construct the policy from zero.

CORS contract and Explain Box must state: CORS controls which Browser origin may read a response; it is not Authentication or Authorization. `allowedHeaders` and `deniedHeaders` must be fully prepared so learners do not memorize header names.

- [ ] **Step 3: Verify and commit**

Run: `node --test tests/secure-configuration-island.test.js tests/csp-self-runner.test.js tests/beginner-lab-portfolio.test.js`

Run: `git diff --check`

Commit: `feat: migrate secure configuration missions`

---

### Task 15: Enforce the complete 25-Mission portfolio contract

**Files:**
- Modify: `tests/helpers/beginner-lab-contract.js`
- Modify: `tests/beginner-lab-portfolio.test.js`
- Modify: `tests/course-schema.test.js`
- Modify: `src/data/course-schema.js`

- [ ] **Step 1: Add final cross-course assertions**

For every exercise assert:

- schema version 1 and a valid data contract.
- function signature name/parameter order matches parsed Starter and Solution declarations.
- example arg count equals parameter count.
- stable unique case IDs and valid expected branches.
- branch invariant agrees with every full case expected output.
- required paths reference a field, edit ID, and secure solution access.
- Guided marker count is exactly 1; mission 2–5 counts meet guidance or carry a valid `progressionRationale`; hard maximum is 4.
- every marker supports the single `learningContract.securityDecision` through non-empty `securityRole` metadata.
- Starter runs every case without crash and matches every declared deep-partial known vulnerability.
- Solution passes every full case output and branch invariant.
- semantic editable-region validation succeeds.
- Explain Box contains every `introducedSyntax` label.

- [ ] **Step 2: Lock progression rules in the production course validator**

Replace the old `editablePoints` range with level-based guidance:

```js
const PROGRESSION = {
  guided: { min: 1, max: 1, exception: false },
  supported: { min: 1, max: 2, exception: true },
  applied: { min: 2, max: 2, exception: true },
  combined: { min: 2, max: 3, exception: true },
  independent: { min: 3, max: 4, exception: true },
}
```

An exception rationale must mention both the security/cognitive-load reason and that all edits remain one decision. Never allow more than four regions or a Guided exception.

- [ ] **Step 3: Remove obsolete duplicate contract fields only after green migration**

If `learningContract.editablePoints` and `starterCompleteness` are now fully represented by `editableRegions` and `progressionLevel`, remove their validator dependency and update guide/helper reads. Keep `learningContract.securityDecision`, insecure/secure behavior, and introduced syntax because they drive beginner copy and tests.

- [ ] **Step 4: Verify and commit**

Run: `node --test tests/course-schema.test.js tests/beginner-lab-portfolio.test.js tests/*-island.test.js`

Run: `npm run lint -- --quiet`

Run: `git diff --check`

Commit: `test: enforce progressive mission portfolio`

---

### Task 16: Align theory/quiz copy and complete acceptance verification

**Files:**
- Modify only if required: `src/data/islands/untrusted-input.js`
- Modify only if required: `src/data/islands/secure-configuration.js`
- Modify: `tests/course-integration.test.js`
- Modify: `tests/localization.test.js`
- Modify: `tests/lab-ui-regression.test.js`
- Create: `tests/progressive-mission-acceptance.test.js`

- [ ] **Step 1: Add misconception regression tests**

Assert visible copy contains these meanings:

- SQL parameters separate SQL text from values and are not sanitization.
- XSS data is untrusted text that must not be interpreted as HTML.
- CORS is not Authentication or Authorization.
- Safe Secret Lookup limits selectable configuration names; it does not grade secret strength.

Do not rewrite unrelated Theory/Quiz content.

- [ ] **Step 2: Add a read-only beginner audit harness for 25/25**

The automated portion outputs one record per exercise:

```js
{
  exerciseId,
  contractKeysVisible: true,
  markerCountWithinGuidance: true,
  starterRunsAllCases: true,
  vulnerableBehaviorObserved: true,
  solutionPassesAllCases: true,
  singleSecurityDecision: true,
}
```

Fail unless exactly 25 unique records pass. This harness must not edit course data or learner drafts.

- [ ] **Step 3: Run full automated verification**

Run: `npm test`

Expected: all Node tests pass.

Run: `npm run lint`

Expected: no ESLint errors.

Run: `npm run build`

Expected: Vite production build succeeds and bundles declared Acorn usage.

Run: `git diff --check`

Expected: no whitespace errors.

- [ ] **Step 4: Run browser acceptance in both themes**

Start: `npm run dev`

Verify on one Guided and one Independent mission from each island:

- Full Contract appears before Explain Box and Editor.
- Desktop dock stays near the editor and does not shrink the Battle Log.
- Contract warnings do not block Compile.
- Security Flow shows expected branch versus actual result correctly.
- Mobile 390×844 has no horizontal page overflow.
- Sheet opens, traps focus, closes by button/Escape/backdrop, restores trigger focus, and cleans body state after mission navigation.
- Light and Night preserve readable selected mission markers, contract states, tests, hints, and solution panels.
- Reduced motion removes sheet transition without hiding content.

- [ ] **Step 5: Commit final acceptance changes**

Commit: `test: verify progressive mission acceptance`

- [ ] **Step 6: Final scope audit**

Run: `git status --short`

Run: `git diff --stat HEAD~16..HEAD`

Confirm no Final Boss behavior, database/persistence model, exercise IDs, XP keys, or user-owned files were changed. Do not stage `SKILL.md` or the older design spec.

---

## Implementation Completion Gate

- [ ] All 25 exercises have valid `schemaVersion: 1` contracts.
- [ ] All 25 Starters execute every case and expose declared vulnerable evidence.
- [ ] All 25 Solutions pass full outputs and branch invariants.
- [ ] Full panel, dock, and sheet consume one shared view model.
- [ ] Diagnostics distinguish direct missing, missing intermediate, dynamic, and syntax cases without blocking the runner.
- [ ] Semantic validation permits only declared editable AST regions.
- [ ] Focus management, theme, 390×844 overflow, and reduced-motion checks pass.
- [ ] `npm test`, `npm run lint`, `npm run build`, and `git diff --check` pass.
- [ ] Final diff excludes Final Boss, persistence changes, `SKILL.md`, and the older user-owned design file.
