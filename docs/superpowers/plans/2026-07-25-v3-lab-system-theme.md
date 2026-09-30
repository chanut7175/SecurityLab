# V3 Lab System Theme Implementation Plan

> **For agentic workers:** Execute inline in this session. Use test-driven development for every behavior change. Do not stage or commit.

**Goal:** Restore Secure Quest’s Avatar, mission clarity, editor controls, Thai copy, and Pixel Button hierarchy across all 125 V3 Lab exercises.

**Architecture:** Keep the shared `FullStackLabWorkspace` as the integration point. Adapt each V3 exercise into the existing `GoalCompanion`, extract a focused Thai `V3MissionBrief`, move compile and expansion controls into `FullStackEditor`, and apply reusable button variants through `full-stack-lab.css`.

**Tech Stack:** React 18, JavaScript, CodeMirror, Vite, Node test runner, CSS custom properties.

## Global Constraints

- Keep Frontend/Backend tabs, App Preview, Mock Database, System Inspector, runtime, simulation adapters, drafts, and progress behavior unchanged.
- Use shared components so one implementation applies to all 125 exercises.
- Use Thai learner-facing copy and Pixel Button interaction states.
- Keep every interactive target at least 44px high.
- Preserve 390px no-horizontal-overflow and reduced-motion behavior.
- Do not stage or commit any file.

---

### Task 1: Mission Brief and Avatar

**Files:**
- Create: `src/components/labs/V3MissionBrief.jsx`
- Modify: `src/components/game/GoalCompanion.jsx`
- Modify: `src/components/labs/FullStackLabWorkspace.jsx`
- Test: `tests/v3-mission-brief.test.js`
- Test: `tests/goal-companion.test.js`
- Test: `tests/full-stack-lab-workspace.test.js`

**Interfaces:**
- `V3MissionBrief({ exercise })` renders `story`, `securityDecision`, `threat`, `protectedAsset`, and `rules`.
- `GoalCompanion` accepts optional `challenge.scenario` and `challenge.rules`.
- `FullStackLabWorkspace` maps the current exercise to the existing companion contract.

- [ ] Add a failing component test expecting the Thai labels `สถานการณ์จำลอง`, `เป้าหมายภารกิจ`, `ภัยที่กำลังป้องกัน`, `สิ่งที่ต้องปกป้อง`, and `เงื่อนไขที่ต้องผ่าน`.
- [ ] Run `node --test tests/v3-mission-brief.test.js tests/goal-companion.test.js tests/full-stack-lab-workspace.test.js` and verify failure because the new brief and Avatar integration do not exist.
- [ ] Implement `V3MissionBrief` with semantic heading, definition list, and rules list.
- [ ] Extend `GoalCompanionView` to render optional scenario and rules without changing legacy missions that omit them.
- [ ] Render `<GoalCompanion challenge={companionChallenge} />` from the V3 workspace using:

```js
const companionChallenge = {
  id: exercise.id,
  title: exercise.title,
  scenario: exercise.story,
  objective: exercise.securityDecision,
  concept: exercise.threat,
  rules: exercise.rules,
}
```

- [ ] Re-run the focused tests and verify they pass.

### Task 2: Editor Command Bar and Expansion

**Files:**
- Modify: `src/components/labs/FullStackEditor.jsx`
- Modify: `src/components/labs/FullStackLabWorkspace.jsx`
- Modify: `src/styles/full-stack-lab.css`
- Test: `tests/full-stack-editor.test.js`
- Test: `tests/full-stack-lab-workspace.test.js`
- Test: `tests/full-stack-lab-css.test.js`

**Interfaces:**
- `FullStackEditor` receives `onRun` and `running`.
- Internal `expanded` state controls `full-stack-editor--expanded`.
- Escape closes expansion and the effect restores the previous body overflow value.

- [ ] Add failing assertions for `⚡ รันภารกิจ`, `⛶ ขยาย Editor`, `aria-expanded`, the compiling label, and the absence of Compile control in the Preview column.
- [ ] Add failing CSS assertions for a viewport-bounded expanded overlay, wrapping command bar, 44px controls, and reduced-motion coverage.
- [ ] Run the three focused tests and verify the expected assertion failures.
- [ ] Pass `compileAndApply` and `state.compiling` from the workspace into the editor.
- [ ] Add the run and expand buttons to the Editor header and remove the old `Compile & Apply` button from Preview.
- [ ] Implement Escape, body scroll restoration, `aria-expanded`, and `▣ กลับหน้าปกติ`.
- [ ] Add overlay and responsive CSS without changing CodeMirror source behavior.
- [ ] Re-run the focused tests and verify they pass.

### Task 3: Thai Copy and Pixel Button Variants

**Files:**
- Modify: `src/components/labs/V3ConceptPage.jsx`
- Modify: `src/components/labs/V3IslandLab.jsx`
- Modify: `src/components/labs/LabLearningSupport.jsx`
- Modify: `src/components/labs/previews/PreviewFrame.jsx`
- Modify: `src/components/labs/FullStackLabWorkspace.jsx`
- Modify: `src/styles/full-stack-lab.css`
- Test: `tests/v3-island-lab.test.js`
- Test: `tests/full-stack-lab-workspace.test.js`
- Test: `tests/simulation-preview.test.js`
- Test: `tests/lab-learning-support.test.js`
- Test: `tests/full-stack-lab-css.test.js`

**Interfaces:**
- Buttons use `pixel-button` plus one of `lab-button--run`, `lab-button--action`, `lab-button--hint`, `lab-button--solution`, `lab-button--neutral`, or `lab-button--danger`.
- All learner-facing controls use Thai labels.

- [ ] Add failing tests for the approved labels: `เปิดคำใบ้`, `เปิดเฉลย`, `ซ่อนเฉลย`, `รีเซ็ตสถานการณ์`, `← ข้อก่อนหน้า`, and `ข้อถัดไป →`.
- [ ] Add failing tests that action buttons and navigation controls carry Pixel Button classes.
- [ ] Run focused tests and verify they fail on the current English copy and missing classes.
- [ ] Apply the approved Thai labels and semantic variants to navigation, simulation, support, reset, and editor controls.
- [ ] Preserve action labels already supplied by the curriculum (`ทดสอบคำขอที่ถูกต้อง`, `ทดสอบคำขอที่ต้องปฏิเสธ`) while styling them as action buttons.
- [ ] Translate solution apply confirmation controls so no English action labels remain in the V3 workspace.
- [ ] Add light/dark-safe colors using existing token variables and `color-mix`.
- [ ] Re-run focused tests and verify they pass.

### Task 4: Beginner Browser Review and Full Verification

**Files:**
- Update only if durable workflow changes: `SKILL.md`
- Review: `src/components/labs/*`
- Review: `src/styles/full-stack-lab.css`

- [ ] Run the focused V3 Lab test set and fix any regression.
- [ ] Run `npm test` and require zero failures.
- [ ] Run `npm run lint` and require exit code 0.
- [ ] Run `npm run build` and require exit code 0.
- [ ] Restore build-only changes to tracked `dist/index.html`.
- [ ] In the local browser, open `?concept=input-validation` and review as a beginner:
  - mission scenario and exact goal are visible before code;
  - Avatar is visible at bottom-left and changes with the selected exercise;
  - run and expand controls sit next to the Editor;
  - expanded mode opens, closes, and preserves both code tabs;
  - valid/denied simulation buttons remain functional;
  - hints and solution use Thai labels;
  - next/previous navigation uses approved copy;
  - no runtime error or horizontal overflow is introduced.
- [ ] Inspect `git diff --check`, `git diff --cached --stat`, and `git status --short`; confirm no staged or committed changes.
