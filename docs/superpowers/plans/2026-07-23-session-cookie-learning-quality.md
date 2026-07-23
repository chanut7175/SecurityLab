# Session & Cookie Learning Quality Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine Lab 4 so beginner-facing goals, explanations, TODOs, related terms, and the central Glossary consistently teach Session and Cookie security without changing mission order, security decisions, difficulty, or lesson flow.

**Architecture:** Keep the existing Story → Data Contract → Explain Box → Available Data → Starter → Battle Log flow. Store canonical structured glossary entries in `course.js`, expose mission term references through `labExercise`, render a compact Related Terms section after Explain Box, and navigate those links to the existing global Glossary with the selected term focused. Preserve all Lab 4 solution behavior while reducing Mission 2 to the one learner decision that is actually insecure.

**Tech Stack:** React 18, JavaScript ES modules, Node test runner, CSS.

## Global Constraints

- Work on the existing `main` branch as previously authorized.
- Do not add a fifth Island Hub tab or redesign the lesson interface.
- Keep Lab 4 mission order, security concepts, difficulty values, progression levels, and solution behavior unchanged.
- TODOs must remain only where the learner must make a real security decision.
- Every new Lab 4 term must have a concise mission explanation, a Related Terms link, and a full structured Glossary entry.
- Glossary entries must include `term`, `explanation`, `example`, `relatedLabs`, `relatedTerms`, `difficulty`, and `firstAppears`.
- Do not stage or commit changes unless explicitly requested.
- Preserve unrelated dirty-worktree changes, especially `SKILL.md` and the existing curriculum specification.

---

### Task 1: Lock Lab 4 Curriculum Behavior with Regression Tests

**Files:**
- Modify: `tests/session-security-island.test.js`

**Interfaces:**
- Consumes: `labs` and `glossary` exported from `src/data/course.js`.
- Produces: Regression expectations for Lab 4 goals, Explain Box terms, Related Terms, TODO integrity, and Glossary metadata.

- [ ] **Step 1: Add failing assertions for Mission 1–5**

Assert behavior-oriented goals, required Explain Box labels, Related Terms sets, and TODO counts `[1, 1, 2, 3, 3]`. Assert Mission 2 starter already reads `request.event` without a TODO while its rotation decision remains editable.

- [ ] **Step 2: Add failing assertions for structured Glossary entries**

Assert all Lab 4 terms resolve to an entry with:

```js
{
  term,
  explanation,
  example,
  relatedLabs,
  relatedTerms,
  difficulty,
  firstAppears,
}
```

Also assert `Session Cookie` and `Logout` exist because Mission 1 and Mission 5 link to them.

- [ ] **Step 3: Run the focused test and verify RED**

Run:

```powershell
npm test -- tests/session-security-island.test.js
```

Expected: FAIL because Lab 4 lacks the approved Related Terms/Glossary model and Mission 2 still exposes two TODOs.

### Task 2: Refine Lab 4 Curriculum Data

**Files:**
- Modify: `src/data/islands/session-security.js`
- Modify: `src/data/islands/progressive-missions.js`
- Modify: `src/data/islands/helpers.js`

**Interfaces:**
- Consumes: Existing `withProgressiveMission` overlay and `labExercise(config)`.
- Produces: Each Lab 4 exercise exposes `relatedTerms: string[]`.

- [ ] **Step 1: Update the five base mission goals and concise explanations**

Keep goals behavior-oriented. Add browser behavior terms for Cookie flags, Session Rotation/Trust Level, both timeout types, CSRF request proof, and server-side revocation without altering theory, tests, order, or security decisions.

- [ ] **Step 2: Add Related Terms to all Lab 4 progressive missions**

Use the locked mappings:

```js
[
  ['Cookie', 'Session Cookie', 'HttpOnly', 'Secure', 'SameSite'],
  ['Session', 'Session ID', 'Session Rotation', 'Trust Level'],
  ['Idle Timeout', 'Absolute Timeout'],
  ['CSRF', 'CSRF Token', 'Session Cookie', 'Request Header'],
  ['Session', 'Session Revocation', 'Logout'],
]
```

- [ ] **Step 3: Remove only Mission 2’s already-correct property-access TODO**

Starter must contain:

```js
const event = request.event
const shouldRotate = false // TODO(session-rotation-policy)
```

Remove `session-event-source` from editable regions and introduced syntax while preserving the function signature, control flow, output shape, tests, and solution.

- [ ] **Step 4: Expose `relatedTerms` through `labExercise`**

Add:

```js
relatedTerms: mission.relatedTerms ?? [],
```

without changing any existing exercise property.

- [ ] **Step 5: Run the focused curriculum test**

Run:

```powershell
npm test -- tests/session-security-island.test.js
```

Expected: Glossary assertions still fail; Lab 4 mission/TODO assertions pass.

### Task 3: Build the Structured Central Glossary

**Files:**
- Modify: `src/data/course.js`
- Modify: `src/App.jsx`
- Modify: `src/styles.css`
- Modify: `tests/session-security-island.test.js`
- Create: `tests/glossary-navigation.test.js`

**Interfaces:**
- Consumes: `glossary: GlossaryEntry[]` and `challenge.relatedTerms: string[]`.
- Produces: Existing global Glossary search plus direct term navigation through `openGlossary(term)`.

- [ ] **Step 1: Add a failing navigation/source regression test**

Assert:

- Related Terms renders after Explain Box and before Available Data.
- Term controls are buttons.
- `ChallengeWorkspace` receives an `onOpenGlossary` callback.
- App stores the selected glossary term and passes it to `GlossaryPage`.
- No fifth Island Hub tab is introduced.

- [ ] **Step 2: Run the new test and verify RED**

Run:

```powershell
npm test -- tests/glossary-navigation.test.js
```

Expected: FAIL because Related Terms navigation does not exist.

- [ ] **Step 3: Replace tuple Glossary data with structured entries**

Preserve the existing twelve terms and add the complete Session/Cookie vocabulary. Each entry contains:

```js
{
  term: 'Session Rotation',
  explanation: '...',
  example: '...',
  relatedLabs: ['session-2-rotation'],
  relatedTerms: ['Session ID', 'Trust Level'],
  difficulty: 'Beginner',
  firstAppears: 'Lab 4 · Mission 2',
}
```

- [ ] **Step 4: Render Related Terms and central Glossary metadata**

Render a compact semantic section after Explain Box. Clicking a term calls `onOpenGlossary(term)`, switches to the global Glossary, seeds the search with that term, and focuses the matching entry heading. Glossary cards show explanation, example, difficulty, first appearance, related labs, and related terms.

- [ ] **Step 5: Add minimal responsive styling**

Add styles only for Related Terms buttons, Glossary metadata, and focus state. Reuse existing tokens and responsive grid; do not alter the Island Hub tabs or lesson layout.

- [ ] **Step 6: Run focused tests and verify GREEN**

Run:

```powershell
npm test -- tests/session-security-island.test.js tests/glossary-navigation.test.js
```

Expected: PASS.

### Task 4: Full Verification

**Files:**
- Verify all modified files.

**Interfaces:**
- Consumes: Complete implementation.
- Produces: Evidence that curriculum, navigation, lint, and production build remain valid.

- [ ] **Step 1: Run all tests**

```powershell
npm test
```

Expected: all tests pass.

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

Confirm no Island Hub tab, mission ordering, difficulty, progression, solution behavior, unrelated curriculum data, or `SKILL.md` changes were introduced by this task.
