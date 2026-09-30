# Thai Lab Check Feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every mission-run result Thai, actionable, and tied to a learner-visible policy requirement.

**Architecture:** `LabChecks` renders shared Thai stage headings and receives already-localized test labels. The Scenario Policy generator derives test labels from each policy case and requirement rather than exposing generated IDs. Custom rate limiting uses Thai descriptors directly.

**Tech Stack:** React, Vite, Node test runner.

## Global Constraints

- Do not stage, commit, or push changes.
- Keep technical identifiers in source code unchanged.
- Preserve standard security terms such as CSRF and CSP.
- No learner-visible `Behavior Tests`, `Security Tests`, or `Regression ...` copy.

---

### Task 1: Localize shared mission-run stages

**Files:**
- Modify: `src/components/labs/LabChecks.jsx`
- Modify: `tests/lab-checks.test.js`

- [ ] Write tests that expect Thai stage labels and Thai secure status.
- [ ] Run `node --test tests/lab-checks.test.js` and verify RED.
- [ ] Replace the four generic headings and secure status with Thai learner copy.
- [ ] Run `node --test tests/lab-checks.test.js` and verify GREEN.

### Task 2: Derive Thai actionable labels from Scenario Policy

**Files:**
- Modify: `src/data/curriculum-v3/policy-concept.js`
- Modify: `src/data/curriculum-v3/scenario-policy.js`
- Modify: `tests/policy-concept-scenarios.test.js`

- [ ] Write a test asserting generated behavior/security test labels include a Thai case label plus Thai requirement text and never include generated `Regression` copy.
- [ ] Run `node --test tests/policy-concept-scenarios.test.js` and verify RED.
- [ ] Add a shared label formatter that maps a case's `covers` IDs to its policy requirement text.
- [ ] Generate test labels through that formatter for accepted and rejected cases.
- [ ] Run the focused test and verify GREEN.

### Task 3: Replace Lab 1 generic regression labels and clarify policy copy

**Files:**
- Modify: `src/data/curriculum-v3/chapters/untrusted-input/input-validation-regression-scenarios.js`
- Modify: `tests/input-validation-policy-regressions.test.js`

- [ ] Add tests that assert learner-visible labels are Thai and contain the actual violated condition.
- [ ] Update added edge-case labels to Thai, specific wording.
- [ ] Clarify trim and exact allowlist requirements in Lab 1 policy copy.
- [ ] Run `node --test tests/input-validation-policy-regressions.test.js` and verify GREEN.

### Task 4: Verify all learner-facing feedback

**Files:**
- Test: `tests/lab-checks.test.js`
- Test: `tests/policy-concept-scenarios.test.js`
- Test: `tests/input-validation-policy-regressions.test.js`
- Test: `tests/curriculum-v3-complete.test.js`

- [ ] Run the focused suite.
- [ ] Run `npm test`, `npm run lint`, and `npm run build`.
- [ ] Manually inspect one allowed and one denied result in the browser.
