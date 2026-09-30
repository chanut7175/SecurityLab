# Scenario Policy and Simulator Feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give all 125 Curriculum V3 exercises distinct scenario fields and Security policies, exhaustive contract-derived tests, accurate completion semantics, stale-build protection, and accessible green/red simulator feedback.

**Architecture:** Add a validated Scenario Policy contract as the single source for learner rules, official source, compile cases, preview requests, and Result Card feedback. Keep the existing pure-JavaScript worker runtime and simulation adapters; extend the session/UI layer so only the current compiled source can drive the simulator. Store each chapter's scenario content in a focused `scenario-policies.js` file and enforce course-wide uniqueness and coverage with portfolio tests.

**Tech Stack:** React 18, JavaScript ES modules, Vite 6, Node built-in test runner, server-side React rendering tests, existing CSS token system, existing browser-worker runtime.

## Global Constraints

- Apply the migration to all 125 exercises: 5 islands × 25 concepts × 5 exercises.
- Keep exercise 1 of every concept as the complete worked example; exercises 2–5 remain editable practice.
- Every exercise must have at least 2 accepted cases and 4 rejected cases.
- Every practice scenario must change its context, fields, and policy/boundary while retaining the parent Security concept.
- Syntax-valid insecure code must become an Active Build so the learner can experience its behavior.
- Completion requires `accepted && behaviorPassed && secure`.
- Routine experiment feedback is inline, not a blocking Modal or `window.alert()`.
- Result status uses icon plus text; color alone must never carry meaning.
- Preserve the mock-only environment: no real database, account, authentication, external API, or intentionally exploitable server.
- Preserve the runner's blocked APIs and short-lived Worker boundary.
- Work directly on `main`.
- Do not stage, commit, push, or overwrite unrelated working-tree changes.

---

## File Structure

- Create `src/data/curriculum-v3/scenario-policy.js`: Scenario Policy validation, case partitioning, preview-case lookup, and deterministic signatures.
- Modify `src/data/curriculum-v3/schema.js`: require valid Scenario Policy ownership on every exercise.
- Modify `src/data/curriculum-v3/policy-concept.js`: derive source, rules, tests, preview actions, and feedback from a scenario contract.
- Create one `scenario-policies.js` inside each of the five chapter folders: content-only definitions for that chapter.
- Modify each chapter `index.js`: compose concept metadata with its five scenario policies.
- Modify `src/data/curriculum-v3/chapters/authentication/rate-limiting.js`: express stateful cases using the same coverage metadata and feedback outcome contract.
- Modify `src/lab-session/lab-session.js`: track dirty source and clear stale simulation output.
- Modify `src/components/labs/FullStackLabWorkspace.jsx`: correct completion gating and current-build-only dispatch.
- Modify `src/components/labs/previews/PreviewFrame.jsx`: show dirty guidance and insert Result Card.
- Create `src/components/labs/SimulationResultCard.jsx`: accessible four-state experiment result.
- Modify `src/lab-simulations/simulation-model.js` and `rate-limiting-model.js`: return normalized action outcome metadata.
- Modify `src/styles/full-stack-lab.css`: green/red Result Card and dirty-state styling.
- Add focused unit, component, chapter, portfolio, and browser-contract tests.

---

### Task 1: Scenario Policy Contract

**Files:**
- Create: `src/data/curriculum-v3/scenario-policy.js`
- Modify: `src/data/curriculum-v3/schema.js`
- Create: `tests/scenario-policy.test.js`

**Interfaces:**
- Consumes: plain scenario objects declared by chapter content.
- Produces:
  - `validateScenarioPolicy(policy): string[]`
  - `partitionScenarioCases(policy): { accepted: object[], rejected: object[] }`
  - `getPreviewCases(policy): { valid: object, denied: object }`
  - `scenarioPolicySignature(policy): { context: string, fields: string, policy: string }`

- [ ] **Step 1: Write failing validation tests**

```js
test('requires two accepted, four rejected, and one preview case per decision', () => {
  const errors = validateScenarioPolicy(incompletePolicy)
  assert.ok(errors.includes('scenario policy requires at least 2 accepted cases'))
  assert.ok(errors.includes('scenario policy requires at least 4 rejected cases'))
  assert.ok(errors.includes('scenario policy requires exactly one valid preview case'))
  assert.ok(errors.includes('scenario policy requires exactly one denied preview case'))
})

test('requires every requirement to be covered by executable cases', () => {
  const errors = validateScenarioPolicy(policyWithUncoveredRule)
  assert.ok(errors.includes('requirement age-minimum is not covered by a rejected case'))
})
```

- [ ] **Step 2: Run the contract tests and verify RED**

Run: `node --test tests/scenario-policy.test.js`  
Expected: FAIL because `scenario-policy.js` does not exist.

- [ ] **Step 3: Implement the contract helpers**

Use these exact required properties:

```js
const CASE_KINDS = new Set([
  'normal-valid',
  'boundary-equal',
  'boundary-below',
  'boundary-above',
  'wrong-type',
  'missing-field',
  'policy-bypass',
])

export function partitionScenarioCases(policy) {
  return {
    accepted: policy.cases.filter((item) => item.expectedAllowed === true),
    rejected: policy.cases.filter((item) => item.expectedAllowed === false),
  }
}

export function getPreviewCases(policy) {
  return {
    valid: policy.cases.find((item) => item.previewRole === 'valid'),
    denied: policy.cases.find((item) => item.previewRole === 'denied'),
  }
}
```

Validation must check IDs, field descriptors, non-empty expression, structured requirements, allowed case kinds, unique case IDs, input objects, Boolean expectations, `covers` references, case counts, preview-role cardinality, and requirement coverage.

- [ ] **Step 4: Make the V3 schema reject an exercise without its policy**

Add `exercise.scenarioPolicy` validation in `validateExercise`. Preserve existing schema messages and append the Scenario Policy errors with the exercise ID.

- [ ] **Step 5: Run tests and review the diff**

Run: `node --test tests/scenario-policy.test.js tests/curriculum-v3-schema.test.js`  
Expected: PASS.  
Review: `git diff --check` and `git diff -- src/data/curriculum-v3/scenario-policy.js src/data/curriculum-v3/schema.js tests/scenario-policy.test.js`.

---

### Task 2: Contract-derived Policy Generator

**Files:**
- Modify: `src/data/curriculum-v3/policy-concept.js`
- Modify: `tests/policy-concept.test.js`
- Modify: `tests/v3-mission-goals.test.js`

**Interfaces:**
- Consumes: concept metadata plus `scenarios: ScenarioPolicy[]`.
- Produces: V3 exercises whose learner copy, source, behavior tests, Security tests, actions, and preview all reference the same case IDs.

- [ ] **Step 1: Write failing generator tests**

```js
test('derives rules, compile tests, and preview actions from scenario cases', () => {
  const exercise = concept.exercises[1]
  assert.equal(exercise.scenarioPolicy.id, 'sample-guided')
  assert.deepEqual(
    exercise.behaviorTests.map((item) => item.caseId),
    ['valid-at-boundary', 'valid-normal'],
  )
  assert.equal(exercise.securityTests.length, 4)
  assert.equal(
    exercise.simulation.actions.find((item) => item.id === 'RUN_ATTACK_REQUEST').caseId,
    'below-boundary',
  )
  assert.match(exercise.rules.join('\n'), /ขั้นต่ำ 5/)
})
```

- [ ] **Step 2: Run generator tests and verify RED**

Run: `node --test tests/policy-concept.test.js tests/v3-mission-goals.test.js`  
Expected: FAIL because the generator still accepts one concept-wide expression/input pair.

- [ ] **Step 3: Replace concept-wide policy values with scenario values**

The generator must use:

```js
const policy = scenario
const scenarioPolicy = clone(policy)
const { accepted, rejected } = partitionScenarioCases(policy)
const previewCases = getPreviewCases(policy)
const solution = secureSource(functionName, policy, stage === 'worked-example')
```

Generate tests with complete expected decisions:

```js
const asTest = (testCase) => ({
  id: testCase.id,
  caseId: testCase.id,
  label: testCase.label,
  args: [{ ...clone(testCase.input), context: policy.context }],
  expected: decisionResult(testCase.expectedAllowed),
})
```

Generate the two preview actions from `previewCases.valid` and `previewCases.denied`, including `caseId`, `expectedAllowed`, `requirementIds`, and `feedback`.

- [ ] **Step 4: Generate Mission Brief rules and form fields from the policy**

Store `scenarioPolicy` on the generated exercise. Rules use `policy.requirements.map(({ text }) => text)`. Preview fields use `policy.fields` and the representative valid input. Do not retain `definition.requirements`, `definition.allowInput`, `definition.denyInput`, or `definition.secureExpression` fallbacks after chapter migration.

- [ ] **Step 5: Run generator tests and review**

Run: `node --test tests/policy-concept.test.js tests/v3-mission-goals.test.js tests/create-v3-concept.test.js`  
Expected: PASS.  
Review: `git diff --check`.

---

### Task 3: Correct Completion and Current-build State

**Files:**
- Modify: `src/lab-session/lab-session.js`
- Modify: `src/components/labs/FullStackLabWorkspace.jsx`
- Modify: `src/components/labs/previews/PreviewFrame.jsx`
- Modify: `tests/lab-session.test.js`
- Modify: `tests/full-stack-lab-workspace.test.js`

**Interfaces:**
- Produces session fields `sourceDirty: boolean` and `lastActionOutcome: object | null`.
- Preview actions are enabled only when `activeBuildId && !sourceDirty`.

- [ ] **Step 1: Write reducer tests for dirty source and stale output clearing**

```js
test('editing marks the source dirty and clears feedback from the previous build', () => {
  const next = reduceLabSession(compiledState, {
    type: 'EDIT_FILE',
    layer: 'backend',
    source: 'function changed() {}',
  })
  assert.equal(next.sourceDirty, true)
  assert.equal(next.lastTrace, null)
  assert.equal(next.lastActionOutcome, null)
})
```

Also test that accepted compilation clears dirty state, rejected compilation leaves it dirty, Reset Simulation clears only simulation output, and Reset Code restores the starter with `sourceDirty: true`.

- [ ] **Step 2: Verify RED**

Run: `node --test tests/lab-session.test.js tests/full-stack-lab-workspace.test.js`  
Expected: FAIL because dirty state and strict completion gating do not exist.

- [ ] **Step 3: Implement reducer transitions**

Initialize `sourceDirty: true` and `lastActionOutcome: null`. On `COMPILE_RESULT` accepted, set `sourceDirty: false`, clear trace/history/outcome, and activate the new build. On `SIMULATION_RESULT`, store `action.outcome`. On edit/reset code, clear stale feedback.

- [ ] **Step 4: Correct workspace completion and preview gating**

```js
const buildIsCurrent = Boolean(state.activeBuildId) && !state.sourceDirty
const completed = result.accepted && result.behaviorPassed && result.secure
if (completed) onSecureComplete?.(exercise.id, result)
```

Pass `disabled={!buildIsCurrent}` and `sourceDirty={state.sourceDirty}` to Preview. Do not dispatch against an old build when `sourceDirty` is true.

- [ ] **Step 5: Verify GREEN**

Run: `node --test tests/lab-session.test.js tests/full-stack-lab-workspace.test.js tests/progress-v3.test.js`  
Expected: PASS.

---

### Task 4: Normalized Simulation Outcome

**Files:**
- Modify: `src/lab-simulations/simulation-model.js`
- Modify: `src/lab-simulations/rate-limiting-model.js`
- Modify: `tests/simulation-model.test.js`
- Modify: `tests/rate-limiting-model.test.js`

**Interfaces:**
- Produces `outcome`:

```js
{
  caseId,
  passed,
  expectedAllowed,
  actualAllowed,
  title,
  message,
  requirementIds,
  request,
  databaseChanged,
}
```

- [ ] **Step 1: Write four outcome-state tests**

Test valid/accepted, denied/denied, denied/accepted, and valid/denied. Each assertion must check `passed`, expected/actual values, case ID, message, and database-change Boolean.

- [ ] **Step 2: Verify RED**

Run: `node --test tests/simulation-model.test.js tests/rate-limiting-model.test.js`  
Expected: FAIL because adapters return trace data without normalized outcomes.

- [ ] **Step 3: Build the declarative outcome from the action descriptor**

```js
const expectedAllowed = context.descriptor.expectedAllowed
const actualAllowed = output?.allowed === true
const passed = actualAllowed === expectedAllowed
```

Use the descriptor feedback for failure and approved Thai messages for passing states. Preserve the existing trace and Security finding structures.

- [ ] **Step 4: Map Rate Limiting actions to equivalent outcomes**

Rate Limiting uses stateful expectations: a failed login before the threshold, the threshold lock, a request during lock, successful reset, and request after expiry. Emit the same outcome interface without replacing its adapter.

- [ ] **Step 5: Verify GREEN**

Run: `node --test tests/simulation-model.test.js tests/rate-limiting-model.test.js tests/system-inspector.test.js`  
Expected: PASS.

---

### Task 5: Accessible Green/Red Result Card

**Files:**
- Create: `src/components/labs/SimulationResultCard.jsx`
- Modify: `src/components/labs/previews/PreviewFrame.jsx`
- Modify: `src/components/labs/SimulationPreview.jsx`
- Modify: `src/styles/full-stack-lab.css`
- Create: `tests/simulation-result-card.test.js`
- Modify: `tests/simulation-preview.test.js`

**Interfaces:**
- Consumes `outcome` from Task 4.
- Renders the four approved learner-facing states inside APP PREVIEW above Mock Database.

- [ ] **Step 1: Write failing component tests**

```js
test('renders successful denial as a green protection result', () => {
  const html = renderOutcome({ expectedAllowed: false, actualAllowed: false, passed: true })
  assert.match(html, /✓ ป้องกันสำเร็จ/)
  assert.match(html, /simulation-result--success/)
  assert.match(html, /aria-live="polite"/)
})

test('renders an unsafe acceptance as a red failure with expected and actual decisions', () => {
  const html = renderOutcome({ expectedAllowed: false, actualAllowed: true, passed: false })
  assert.match(html, /✕ ไม่ผ่าน/)
  assert.match(html, /ควรปฏิเสธ/)
  assert.match(html, /ยอมรับ/)
})
```

- [ ] **Step 2: Verify RED**

Run: `node --test tests/simulation-result-card.test.js tests/simulation-preview.test.js`  
Expected: FAIL because the Result Card component does not exist.

- [ ] **Step 3: Implement the card**

The component renders a heading, icon, Request, expected decision, actual decision, requirement/feedback, and Mock Database change summary. Use `<section role="status" aria-live="polite">`; never inject HTML.

- [ ] **Step 4: Add theme styles**

Use `.simulation-result--success` with existing success/accent tokens and `.simulation-result--failure` with danger tokens. Include a thick left border, icon block, readable light/dark contrast, compact code wrapping, and reduced-motion-safe transition. The card must not overflow at 390px.

- [ ] **Step 5: Add dirty guidance**

When `sourceDirty` is true, Preview renders `โค้ดเปลี่ยนแล้ว — กดรันภารกิจเพื่ออัปเดต UI` instead of an old result. The two experiment buttons remain disabled until a current build exists.

- [ ] **Step 6: Verify GREEN**

Run: `node --test tests/simulation-result-card.test.js tests/simulation-preview.test.js tests/full-stack-lab-css.test.js`  
Expected: PASS.

---

### Task 6: Untrusted Input Scenario Policies

**Files:**
- Create: `src/data/curriculum-v3/chapters/untrusted-input/scenario-policies.js`
- Modify: `src/data/curriculum-v3/chapters/untrusted-input/index.js`
- Create: `tests/untrusted-input-scenario-policies.test.js`

**Interfaces:**
- Produces five valid Scenario Policies for each of Input Validation, SQL Injection, XSS, Path Traversal, and Safe File Upload.

- [ ] **Step 1: Write a failing chapter portfolio test**

Assert 25 valid policies, five unique signatures per concept, minimum case counts, complete solutions, failing practice starters, and representative case IDs shared by actions.

- [ ] **Step 2: Implement the exact scenario matrix**

| Concept | Exercise 1 | Exercise 2 | Exercise 3 | Exercise 4 | Exercise 5 |
|---|---|---|---|---|---|
| Input Validation | Profile: `name≥2`, integer `age≥13` | Checkout: integer `quantity 1–10`, `postalCode` length 5 | Ticket: `subject≥5`, `message 20–500` | Partner: allowlisted `partnerId`, integer `seatCount 1–50` | Console: allowlisted `command`, integer `timeout 1–30` |
| SQL Injection | User email: one placeholder/value | Orders: customer and status, two placeholders/values | Ticket: tenant and ticket ID, two values | Partner report: partner and date range, three values | Audit log: action plus numeric limit, two values |
| XSS | Profile bio uses `textContent` | Product description uses JSX text and forbids dangerous HTML | Ticket preview escapes template content | Partner announcement uses an allowlist sanitizer and forbids script | Console viewer uses plain text and disables HTML execution |
| Path Traversal | Avatar within `/mock/uploads` | Invoice within `/mock/invoices` | Attachment within `/mock/tickets` | Export within `/mock/partners` | `.log` file within `/mock/logs` |
| Safe File Upload | PNG avatar ≤1MB | PDF receipt ≤5MB | JPEG ticket image ≤2MB | CSV partner import ≤10MB | ZIP plugin package ≤3MB |

Each policy uses field names appropriate to its context, not aliases of the first exercise. Each requirement has 2 accepted and 4 rejected cases covering boundary/equivalent, wrong type, missing field, and hostile bypass.

- [ ] **Step 3: Verify chapter GREEN**

Run: `node --test tests/untrusted-input-scenario-policies.test.js tests/policy-concept.test.js tests/curriculum-v3-complete.test.js`  
Expected: PASS.

---

### Task 7: Authentication Scenario Policies

**Files:**
- Create: `src/data/curriculum-v3/chapters/authentication/scenario-policies.js`
- Modify: `src/data/curriculum-v3/chapters/authentication/index.js`
- Modify: `src/data/curriculum-v3/chapters/authentication/rate-limiting.js`
- Create: `tests/authentication-scenario-policies.test.js`

**Interfaces:** Produces 25 distinct Authentication exercises, including stateful Rate Limiting coverage.

- [ ] **Step 1: Write failing chapter tests**

Cover unique policy signatures, Password redaction, Rate Limiting thresholds/expiry equality, generic response non-enumeration, and one-time lifecycle cases.

- [ ] **Step 2: Implement the exact matrix**

| Concept | Exercise progression |
|---|---|
| Password Hashing | Customer Argon2id encoded hash; Admin PBKDF2 with ≥310000 iterations and salt; Mobile scrypt with cost ≥16384; Partner Argon2id with memory ≥19456 KiB; Developer credential Argon2id with unique salt and no plaintext equality |
| Password Policy | Customer length≥12 with uppercase/digit; Admin length≥16 with upper/lower/digit/symbol; Mobile passphrase ≥4 words and not breached; Partner length≥14 excluding username and breached values; Developer length≥20 with mixed classes and not reused |
| Generic Login Failure | Unknown customer email; wrong Admin password; suspended Mobile account; unknown Partner tenant; invalid Developer token — all use scenario-specific public codes/status and reveal no account state |
| Rate Limiting | Customer 3/30s by email; Admin 3/45s by username; OTP 4/60s by phone; Coupon 2/20s by account; API key 5/90s by developer, including threshold and expiry equality |
| MFA & Reset Lifecycle | Customer reset token; Admin two-factor recovery; Mobile OTP expiry/use; Partner enrollment with recent auth; Developer recovery token with reset scope |

- [ ] **Step 3: Verify chapter GREEN**

Run: `node --test tests/authentication-scenario-policies.test.js tests/rate-limiting-curriculum.test.js tests/rate-limiting-model.test.js`  
Expected: PASS.

---

### Task 8: Authorization Scenario Policies

**Files:**
- Create: `src/data/curriculum-v3/chapters/authorization/scenario-policies.js`
- Modify: `src/data/curriculum-v3/chapters/authorization/index.js`
- Create: `tests/authorization-scenario-policies.test.js`

**Interfaces:** Produces 25 distinct Authorization exercises.

- [ ] **Step 1: Write failing chapter tests**

Assert trusted identity is always separate from client identifiers, unknown roles fail closed, cross-tenant cases are denied, and forbidden fields cannot pass as a subset.

- [ ] **Step 2: Implement the exact matrix**

| Concept | Exercise progression |
|---|---|
| Resource Ownership | Document author; Order customer; Ticket requester; Tenant dashboard owner; Billing export owner |
| IDOR/BOLA | Server-loaded document; order; ticket; tenant report; invoice — each checks trusted identity against loaded resource |
| RBAC | Document edit; refund approval; ticket assignment; tenant member removal; billing export — each has a distinct role/action/permission map |
| Tenant Isolation | Document workspace; order merchant; support organization; dashboard tenant; billing account |
| Field Authorization | Profile public fields; order mutable fields; ticket agent fields; tenant settings fields; billing export fields |

Every exercise uses context-specific identifier and collection field names and four denied cases: foreign owner/tenant or forbidden action, client-claimed trust, missing identity, and unknown role/field.

- [ ] **Step 3: Verify chapter GREEN**

Run: `node --test tests/authorization-scenario-policies.test.js tests/curriculum-v3-complete.test.js`  
Expected: PASS.

---

### Task 9: Session Integrity Scenario Policies

**Files:**
- Create: `src/data/curriculum-v3/chapters/session-integrity/scenario-policies.js`
- Modify: `src/data/curriculum-v3/chapters/session-integrity/index.js`
- Create: `tests/session-integrity-scenario-policies.test.js`

**Interfaces:** Produces 25 distinct Cookie, rotation, expiration, CSRF, and revocation exercises.

- [ ] **Step 1: Write failing chapter tests**

Cover flag combinations, rotation equality, idle/absolute equality, token plus Origin validation, and version/revocation fail-closed cases.

- [ ] **Step 2: Implement the exact matrix**

| Concept | Exercise progression |
|---|---|
| Cookie Flags | Customer `HttpOnly+Secure+Lax`; Admin `Strict` and host-only; Mobile Web Lax with bounded max age; Partner `__Host-` prefix; Support Strict and no Domain attribute |
| Session Rotation | Customer Login; Admin privilege elevation; Mobile recovery completion; Partner SSO callback; Support impersonation end |
| Idle/Absolute Expiration | Customer 15m/8h; Admin 5m/2h; Mobile 20m/24h; Partner 10m/4h; Support 5m/1h, each testing exact expiry |
| CSRF | Customer form token+Origin; Admin token+Strict Origin; Mobile Web token+custom header; Partner portal token+Origin+POST; Support console token+Origin+content type |
| Session Revocation | Logout flag; password-change version; Admin revoke list; device-removal version; incident-wide account version |
