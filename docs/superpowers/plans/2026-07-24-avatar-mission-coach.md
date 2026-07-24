# Avatar Mission Coach Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the existing Goal Companion Avatar into a beginner-friendly, step-by-step Mission Coach with exact syntax guidance, editor jump actions, and non-spoiling failed-test recovery.

**Architecture:** Keep `GoalCompanion` as the visible Avatar surface, move mission-step selection and guide-step contracts into focused helpers, and link Battle Log feedback through a small callback boundary in the lab workspace. The course data becomes the single source of truth for Coach/Guide syntax copy and stable step identifiers.

**Tech Stack:** React 18, JavaScript, CodeMirror 6, Node built-in test runner, CSS.

## Global Constraints

- Preserve the existing GUIDE modal as the full mission reference and its accessibility behavior.
- Do not add a second floating widget; enhance the existing Avatar only.
- New syntax must name the exact pattern and explain it naturally in Thai.
- Coach copy must distinguish methods, operators, statements, and object shapes.
- Never auto-advance, overwrite drafts, inject a solution, or expose an answer from failed-test feedback.
- Preserve 390 × 844 no-overflow, reduced-motion, current typography floors, themes, and existing runner restrictions.
- Test the implementation with the beginner-learner persona after automated verification and fix actionable feedback before completion.

---

### Task 1: Define and validate stable Coach step contracts

**Files:**
- Modify: `src/data/islands/helpers.js`
- Modify: `src/data/course-schema.js`
- Modify: `src/data/islands/untrusted-input.js`
- Test: `tests/course-schema.test.js`
- Test: `tests/untrusted-input-island.test.js`

**Interfaces:**
- Produces guide steps with `{ id, editablePointId?, title, instruction, syntax, syntaxMeaning, why, checkpoint }`.
- Produces optional test field `{ guideStepId }`.
- Consumes the mission's `editableRegions` IDs.

- [ ] **Step 1: Write failing data-contract tests**

```js
assert.equal(inputValidation.guide.steps[0].id, 'prepare-input')
assert.equal(inputValidation.guide.steps[0].editablePointId, undefined)
assert.equal(inputValidation.guide.steps[1].editablePointId, 'combine-validation')
assert.equal(inputValidation.tests[1].guideStepId, 'combine-validation')
assert.match(inputAllowlist.guide.steps[2].syntaxMeaning, /true|false/)
```

- [ ] **Step 2: Run the focused tests and verify they fail**

Run: `node --test tests/course-schema.test.js tests/untrusted-input-island.test.js`

Expected: FAIL because stable Coach identifiers and syntax meanings do not exist.

- [ ] **Step 3: Extend guide helper and course schema minimally**

Add optional `id`, `editablePointId`, and `syntaxMeaning` fields to guide-step records. In `validateCourse`, reject a duplicate/missing guide-step ID, an `editablePointId` absent from `editableRegions`, or a test `guideStepId` not in the mission guide. Do not require edit links for read-only steps.

- [ ] **Step 4: Correct Island 1 source data**

Use stable IDs and natural Thai syntax meanings for all five Island 1 missions. For `input-1-validation`, make safe access a prepared read-only step and explicitly state it is already prepared; map only the actual `combine-validation` editable region to its Coach step. Add `guideStepId` only to unambiguous tests.

- [ ] **Step 5: Run focused tests and commit**

Run: `node --test tests/course-schema.test.js tests/untrusted-input-island.test.js`

Expected: PASS.

Commit: `git add src/data/islands/helpers.js src/data/course-schema.js src/data/islands/untrusted-input.js tests/course-schema.test.js tests/untrusted-input-island.test.js && git commit -m "feat: add coach step curriculum contracts"`

### Task 2: Build Coach state and readable Avatar content

**Files:**
- Create: `src/mission-coach.js`
- Modify: `src/components/game/GoalCompanion.jsx`
- Modify: `src/components/game/GoalCompanionTasks.jsx`
- Modify: `src/styles/pixel-lab.css`
- Test: `tests/mission-coach.test.js`
- Test: `tests/goal-companion.test.js`

**Interfaces:**
- `getInitialCoachStepId(challenge)` returns the first guide step ID.
- `getCoachStep(challenge, stepId)` returns `{ step, index, total, editablePoint }` or `null`.
- `GoalCompanion` accepts `activeStepId`, `onStepChange`, `onJumpToEditablePoint`, and `onOpenGuide`.

- [ ] **Step 1: Write failing helper and component tests**

```js
assert.equal(getInitialCoachStepId(challenge), 'prepare-input')
assert.equal(getCoachStep(challenge, 'combine-validation').editablePoint, 'combine-validation')
assert.match(rendered, /โค้ดส่วนนี้เตรียมไว้แล้ว/)
assert.match(rendered, /พาไป TODO 1/)
assert.doesNotMatch(readOnlyRendered, /พาไป TODO/)
```

- [ ] **Step 2: Run focused tests and verify they fail**

Run: `node --test tests/mission-coach.test.js tests/goal-companion.test.js`

Expected: FAIL because the helper and current-step UI do not exist.

- [ ] **Step 3: Add focused Coach state helper**

Implement pure selection, previous/next boundary, and read-only/editable progress derivation in `src/mission-coach.js`. Preserve selected step during tests/tab changes and reset only when `challenge.id` changes.

- [ ] **Step 4: Render the current Coach step in Avatar**

Keep existing objective/task content available below or in the full guide route. Add the labeled Coach panel with instruction, exact syntax, syntax-kind meaning, why, checkpoint, learner-controlled previous/next actions, `พาไป TODO N` only for editable steps, and `ดู GUIDE เต็ม`.

- [ ] **Step 5: Add responsive Coach styles**

Bound desktop bubble width and ensure the mobile bubble is internally scrollable, collapsible, and does not cover Run/navigation. Apply a temporary line-focus class hook but do not change editor behavior yet.

- [ ] **Step 6: Run focused tests and commit**

Run: `node --test tests/mission-coach.test.js tests/goal-companion.test.js`

Expected: PASS.

Commit: `git add src/mission-coach.js src/components/game/GoalCompanion.jsx src/components/game/GoalCompanionTasks.jsx src/styles/pixel-lab.css tests/mission-coach.test.js tests/goal-companion.test.js && git commit -m "feat: turn avatar into mission coach"`

### Task 3: Connect Coach actions to CodeMirror and GUIDE

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/game/CodeBattleConsole.jsx`
- Modify: `src/components/game/JavaScriptCodeEditor.jsx`
- Modify: `src/components/game/GuideLauncher.jsx`
- Modify: `src/components/game/GuideModal.jsx`
- Test: `tests/javascript-code-editor.test.js`
- Test: `tests/guide-modal.test.js`
- Test: `tests/goal-companion-integration.test.js`

**Interfaces:**
- `CodeBattleConsole` accepts `jumpToEditablePoint` request data.
- Editor receives a TODO marker ID and scrolls it into view, places the caret in the editable expression, and briefly highlights its line.
- `GuideLauncher` accepts `initialStepId` to open/expand the current Coach step.

- [ ] **Step 1: Write failing integration tests**

```js
assert.match(workspace, /jumpToEditablePoint/)
assert.match(editorSource, /scrollIntoView/)
assert.match(editorSource, /combine-validation/)
assert.match(guideSource, /initialStepId/)
```

- [ ] **Step 2: Run focused tests and verify they fail**

Run: `node --test tests/javascript-code-editor.test.js tests/guide-modal.test.js tests/goal-companion-integration.test.js`

Expected: FAIL because no Coach-to-editor or Coach-to-GUIDE bridge exists.

- [ ] **Step 3: Implement safe jump-to-edit behavior**

Pass a monotonically changing jump request from workspace to CodeMirror. Locate only the matching TODO marker, scroll its line into the editor viewport, set the selection inside the marker's editable expression, and clear the temporary highlight after a short reduced-motion-safe delay. Never mutate code text.

- [ ] **Step 4: Implement GUIDE context return**

Open GUIDE from Coach with current step expanded and scrolled into view. Preserve modal focus trapping and restore focus to the Coach trigger on close.

- [ ] **Step 5: Run focused tests and commit**

Run: `node --test tests/javascript-code-editor.test.js tests/guide-modal.test.js tests/goal-companion-integration.test.js`

Expected: PASS.

Commit: `git add src/App.jsx src/components/game/CodeBattleConsole.jsx src/components/game/JavaScriptCodeEditor.jsx src/components/game/GuideLauncher.jsx src/components/game/GuideModal.jsx tests/javascript-code-editor.test.js tests/guide-modal.test.js tests/goal-companion-integration.test.js && git commit -m "feat: connect coach to editor and guide"`

### Task 4: Add failed-test recovery without revealing solutions

**Files:**
- Modify: `src/components/game/BattleLog.jsx`
- Modify: `src/App.jsx`
- Create: `src/test-coach-feedback.js`
- Test: `tests/test-coach-feedback.test.js`
- Test: `tests/battle-log.test.js`

**Interfaces:**
- `getPrimaryCoachRecovery(result, challenge)` returns `{ guideStepId, title, message } | null` for the first failing mapped test.
- `BattleLog` accepts `coachRecovery` and `onOpenCoachStep`.

- [ ] **Step 1: Write failing recovery tests**

```js
assert.deepEqual(getPrimaryCoachRecovery(result, challenge), {
  guideStepId: 'combine-validation',
  title: 'ตรวจทุกกฎ',
  message: 'Test นี้กำลังเช็กว่าชื่อและอายุต้องผ่านพร้อมกัน',
})
assert.equal(getPrimaryCoachRecovery(unmappedFailure, challenge), null)
```

- [ ] **Step 2: Run focused tests and verify they fail**

Run: `node --test tests/test-coach-feedback.test.js tests/battle-log.test.js`

Expected: FAIL because recovery selection and UI are absent.

- [ ] **Step 3: Implement pure first-mapped-failure selection**

Use test order. Return no recovery for compilation errors, passing results, or failures without a valid `guideStepId`.

- [ ] **Step 4: Render one recovery action**

Show the short Thai message under the first failed mapped test. Clicking it opens a collapsed Coach and selects the step with visible `กำลังดูขั้น N`; it does not focus the editor or expose solution code.

- [ ] **Step 5: Run focused tests and commit**

Run: `node --test tests/test-coach-feedback.test.js tests/battle-log.test.js`

Expected: PASS.

Commit: `git add src/test-coach-feedback.js src/components/game/BattleLog.jsx src/App.jsx tests/test-coach-feedback.test.js tests/battle-log.test.js && git commit -m "feat: link failed tests to coach steps"`

### Task 5: Verify curriculum, UI, and beginner flow

**Files:**
- Modify: `tests/lab-ui-regression.test.js`
- Modify: `tests/goal-companion-viewport.test.js`
- Modify: `tests/localization.test.js`
- Test: `tests/course-integration.test.js`

**Interfaces:**
- Protects the final Coach data/UI contract and existing responsive guarantees.

- [ ] **Step 1: Add regression tests**

Cover Coach label/collapse behavior, no read-only jump control, Thai copy for `allowed.includes(normalized)`, first-failed-test recovery only, GUIDE fallback, 390 × 844 no-overflow selector contracts, and Island 1's agreed safe-access scope.

- [ ] **Step 2: Run the focused regression suite**

Run: `node --test tests/lab-ui-regression.test.js tests/goal-companion-viewport.test.js tests/localization.test.js tests/course-integration.test.js`

Expected: PASS.

- [ ] **Step 3: Run project verification**

Run: `npm test && npm run lint && npm run build`

Expected: all tests pass, ESLint has no errors, and Vite completes a production build.

- [ ] **Step 4: Conduct beginner-persona review and fix feedback**

Have the beginner-learner persona complete Island 1 Mission 1 and Mission 2 through Coach, intentionally fail a mapped test, use recovery, open GUIDE from the selected step, and inspect desktop and 390 × 844 mobile. Treat unclear copy, unexplained syntax, false edit actions, lost focus, layout overlap, or unexpected solution exposure as actionable bugs; fix them and rerun the impacted tests plus `npm test`, `npm run lint`, and `npm run build`.

- [ ] **Step 5: Commit verification fixes**

Commit only files changed by persona feedback with `git add <changed files> && git commit -m "fix: improve beginner mission coach flow"`.
