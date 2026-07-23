# Secure Configuration Learning Quality Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine all five Secure Configuration missions for beginners and make every Glossary Related Lab resolve from its internal exercise ID to the exact mission with a metadata-derived label.

**Architecture:** Keep Lab 5 runtime curriculum in the existing island data modules and preserve the current central Glossary page. Add one pure glossary-lab resolver that indexes `labs` by exercise ID, derives the readable label from mission metadata, and returns the exact lab/mission indexes used by the app. Glossary entries continue storing only internal IDs and use the existing `difficulty` and `explanation` schema fields.

**Tech Stack:** React 19, JavaScript ES modules, Vite, Node built-in test runner, ESLint.

## Global Constraints

- Work only in Lab 5 curriculum, related Glossary vocabulary, central Glossary navigation, and their regression tests.
- Preserve island topic, mission order, function signatures, return shapes, lesson architecture, secure behavior, and difficulty order.
- Use `difficulty` as the Glossary source of truth; do not introduce `level`.
- Use `explanation` as the Glossary source of truth; do not introduce `description`.
- Store only internal exercise IDs in `relatedLabs`; never duplicate a mission title in a Glossary entry.
- Derive `Lab N · Mission N — Title` from `labs` mission metadata.
- A missing Related Lab destination is a regression failure.
- Preserve existing Lab 4 UI and regression tests.
- Implement behavior changes test-first and run `npm test`, `npm run lint`, and `npm run build`.

---

### Task 1: Related Lab Resolver

**Files:**
- Create: `src/data/glossary-navigation.js`
- Test: `tests/glossary-related-labs.test.js`

**Interfaces:**
- Consumes: `labs` array where each lab has `number` and `exercises`, and each exercise has `id` and `title`.
- Produces: `createExerciseIndex(labs)` and `resolveRelatedLab(exerciseId, exerciseIndex)`.
- `resolveRelatedLab` returns `{ exerciseId, labIndex, exerciseIndex, label }` or `null`.

- [ ] **Step 1: Write failing resolver tests**

Cover:

```js
const index = createExerciseIndex(labs)
const target = resolveRelatedLab('config-2-error', index)

assert.equal(target.label, `Lab ${labs[target.labIndex].number} · Mission ${target.exerciseIndex + 1} — ${labs[target.labIndex].exercises[target.exerciseIndex].title}`)
assert.equal(labs[target.labIndex].exercises[target.exerciseIndex].id, 'config-2-error')
assert.equal(resolveRelatedLab('missing-exercise', index), null)
```

Also create a renamed in-memory mission fixture and assert the label changes without changing the Glossary entry.

- [ ] **Step 2: Run the resolver test and verify RED**

Run:

```powershell
node --test tests/glossary-related-labs.test.js
```

Expected: FAIL because `src/data/glossary-navigation.js` does not exist.

- [ ] **Step 3: Implement the pure resolver**

Build a `Map` once from exercise IDs to their lab index, exercise index, mission metadata, and derived label. Do not import `course.js` from the resolver so tests can supply fixture labs without creating a circular dependency.

- [ ] **Step 4: Run the resolver test and verify GREEN**

Run:

```powershell
node --test tests/glossary-related-labs.test.js
```

Expected: all resolver assertions pass.

---

### Task 2: Exact Glossary Navigation

**Files:**
- Modify: `src/App.jsx`
- Modify: `tests/glossary-navigation.test.js`
- Test: `tests/glossary-related-labs.test.js`

**Interfaces:**
- Consumes: `createExerciseIndex(labs)` and `resolveRelatedLab(id, index)`.
- Produces: Related Lab buttons with metadata-derived labels and an `onOpenRelatedLab(labIndex, exerciseIndex)` callback.

- [ ] **Step 1: Add failing navigation assertions**

Assert the Glossary page:

- resolves every `entry.relatedLabs` value through the shared resolver;
- renders button labels returned by the resolver rather than raw IDs or stored titles;
- calls a related-lab callback with the resolved lab and exercise indexes;
- has no fallback that silently scrolls within the Glossary for a Related Lab.

- [ ] **Step 2: Run focused tests and verify RED**

Run:

```powershell
node --test tests/glossary-navigation.test.js tests/glossary-related-labs.test.js
```

Expected: FAIL because Related Labs are still comma-separated text.

- [ ] **Step 3: Implement exact mission navigation**

In `App.jsx`:

- memoize the exercise index from `labs`;
- render each resolvable Related Lab as a button using the derived label;
- treat unresolved IDs as invalid data rather than inventing a label;
- on click set `labIndex`, `exerciseIndex`, `activeIslandTab` to `lab`, `view` to `island`, and scroll to the top;
- keep Related Terms opening/focusing the central Glossary;
- allow a Related Term button inside the Glossary to update the selected term directly.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run:

```powershell
node --test tests/glossary-navigation.test.js tests/glossary-related-labs.test.js
```

Expected: all navigation and resolver tests pass.

---

### Task 3: Lab 5 Curriculum and Glossary Data

**Files:**
- Modify: `src/data/islands/secure-configuration.js`
- Modify: `src/data/islands/progressive-missions.js`
- Modify: `src/data/course.js`
- Modify: `tests/secure-configuration-island.test.js`
- Modify: `tests/glossary-related-labs.test.js`

**Interfaces:**
- Consumes: existing `mission(...)`, Data Contract helpers, and structured Glossary schema.
- Produces: Lab 5 TODO counts `[1, 2, 2, 2, 3]`, beginner-facing stories/goals/Explain Boxes/contracts/examples, complete Related Terms, and resolvable Glossary entries.

- [ ] **Step 1: Write failing Lab 5 curriculum tests**

Assert:

- mission order and IDs are unchanged;
- TODO counts are exactly `[1, 2, 2, 2, 3]`;
- Mission 4 starter contains `const nonce = String(request.cspNonce)` with no `csp-nonce-source` TODO;
- Mission 5 starter contains `const origin = request.headers.origin` with no `cors-origin-source` TODO;
- Mission 2 always returns the documented generic 500 response and does not expose internal fields;
- Mission 3 returns only the explicit `details.email` and `details.path` shape with server-confirmed actor;
- all tests, branches, examples, required paths, and vulnerable behaviors agree;
- every Lab 5 `relatedTerms` value exists in the Glossary;
- every Lab 5 Glossary `relatedLabs` value resolves to a real mission;
- all Glossary entries use `difficulty` and `explanation`, with no `level` or `description`.

- [ ] **Step 2: Run focused curriculum tests and verify RED**

Run:

```powershell
node --test tests/secure-configuration-island.test.js tests/glossary-related-labs.test.js
```

Expected: FAIL on Mission 4/5 property-path TODOs and missing Lab 5 vocabulary.

- [ ] **Step 3: Refine Mission 1**

Keep one allowlist TODO. Align story, behavior-oriented goal, Dynamic Lookup mental model, deployment-injected secret contract, allowed/denied examples, and Related Terms:

```js
['Configuration', 'Deployment', 'Secret', 'Secret Configuration', 'Allowlist', 'Dynamic Lookup']
```

- [ ] **Step 4: Refine Mission 2**

Keep two public mapping TODOs and fixed status 500. Document internal-only `error.code`, `error.message`, and `error.stack`; use safe constants:

```js
{ status: 500, code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด กรุณาลองใหม่' }
```

Use canonical Related Terms:

```js
['Error Response', 'Public Error', 'Internal Error', 'Internal Error Code', 'Stack Trace', 'Generic Error Message', 'Information Leakage']
```

- [ ] **Step 5: Refine Mission 3**

Keep the prepared `safeDetails` object and two decisions: actor from `serverIdentity.userId`, details from `safeDetails`. Make trusted and prohibited fields explicit and use:

```js
['Audit Log', 'Audit Event', 'Actor', 'Credential', 'Canonical Event', 'Sensitive Data', 'Safe Detail', 'Server Identity']
```

- [ ] **Step 6: Refine Mission 4**

Prepare the correct contract path:

```js
const nonce = String(request.cspNonce)
```

Keep only `csp-object-source` and `csp-header-value` edits. Explain response-header-to-browser enforcement, CSP directives, nonce, framing, MIME sniffing, and the four existing headers without changing the header set or return shape.

- [ ] **Step 7: Refine Mission 5**

Prepare the correct contract path:

```js
const origin = request.headers.origin
```

Keep only exact allowlist, reflected accepted origin, and `Vary: Origin` edits. Document allowed and denied branches and examples, including the suffix-attack example, while preserving that CORS is not authorization.

- [ ] **Step 8: Add Lab 5 Glossary entries using the existing schema**

Add or update only the vocabulary needed by Lab 5. Each entry must use:

```js
{
  term,
  difficulty,
  firstAppears,
  explanation,
  example,
  relatedLabs: ['config-N-id'],
  relatedTerms: [...]
}
```

Do not store a Lab number, Mission number, or Mission title in these entries.

- [ ] **Step 9: Run focused tests and verify GREEN**

Run:

```powershell
node --test tests/secure-configuration-island.test.js tests/glossary-navigation.test.js tests/glossary-related-labs.test.js
```

Expected: all Lab 5, Glossary, and exact-navigation assertions pass.

---

### Task 4: Full Regression Verification

**Files:**
- Verify only; do not modify unrelated files.

- [ ] **Step 1: Run the full test suite**

```powershell
npm test
```

Expected: exit code 0 with no skipped validation introduced.

- [ ] **Step 2: Run lint**

```powershell
npm run lint
```

Expected: exit code 0.

- [ ] **Step 3: Run production build**

```powershell
npm run build
```

Expected: exit code 0.

- [ ] **Step 4: Inspect the final diff**

Confirm:

- no Lab 4 curriculum/test changes;
- no duplicated mission labels in Glossary data;
- no dead Related Lab or Related Term links;
- no change to island tab count or lesson flow;
- only Lab 5 curriculum, related vocabulary, shared Glossary navigation, and regression tests changed.

