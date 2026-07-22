# Lab Navigation and Learning Tools Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the selected Lab exercise clear in Light and Night themes and stack Hint, Strategy Scroll, and Server boundary at stable full width.

**Architecture:** Keep the existing React structure and add one semantic state attribute in `QuestHeader`. Override legacy layout and color rules in the later-loaded pixel CSS so both themes use semantic tokens and long solution code can scroll only inside its card.

**Tech Stack:** React 18, CSS Grid, semantic CSS custom properties, Node test runner, React server rendering, Vite SSR test loader.

## Global Constraints

- Current exercise must remain visually distinct in both Light and Night themes.
- Current completed exercise must prioritize the current state over the completed state.
- Hint, Strategy Scroll, and Server boundary must each occupy one full-width row.
- Opening a solution may change Strategy height but not card widths.
- Long solution code must scroll inside its card and never create document-level horizontal overflow.
- Do not change course data, XP, progress, runner, hint behavior, or solution behavior.
- Preserve the existing 390×844 no-overflow contract and accessible button names.

---

### Task 1: Selected Lab Exercise State

**Files:**
- Create: `tests/lab-ui-regression.test.js`
- Modify: `src/components/game/QuestHeader.jsx:10-13`
- Modify: `src/styles/pixel-lab.css:1-70`

**Interfaces:**
- Consumes: `QuestHeader({ lab, exerciseIndex, completed, selectExercise, onBack })`
- Produces: exactly one exercise button with `aria-current="step"` and theme-token-based active styling.

- [ ] **Step 1: Write the failing semantic and CSS tests**

```js
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

import { labs } from '../src/data/course.js'

const labCss = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
let server
let QuestHeader

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  })
  ;({ default: QuestHeader } = await server.ssrLoadModule('/src/components/game/QuestHeader.jsx'))
})

after(async () => server?.close())

test('marks exactly one selected Lab exercise as the current step', () => {
  const lab = labs[0]
  const html = renderToStaticMarkup(React.createElement(QuestHeader, {
    lab,
    exerciseIndex: 1,
    completed: new Set([lab.exercises[1].id]),
    selectExercise: () => {},
    onBack: () => {},
  }))

  assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1)
  assert.match(html, /class="active"[^>]*aria-current="step"/)
})

test('uses semantic theme tokens for a visible selected exercise', () => {
  assert.match(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*background:\s*var\(--pixel-accent\)/)
  assert.match(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*color:\s*var\(--pixel-on-bright\)/)
  assert.match(labCss, /\.exercise-stepper button:focus-visible\s*\{[^}]*outline:/)
  assert.doesNotMatch(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*var\(--lab-color\)/)
})
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test tests/lab-ui-regression.test.js`

Expected: FAIL because `QuestHeader` has no `aria-current` and the pixel CSS has no semantic active override.

- [ ] **Step 3: Add semantic current state**

Update the exercise button in `QuestHeader.jsx`:

```jsx
<button
  type="button"
  key={exercise.id}
  className={exerciseIndex === index ? 'active' : passed ? 'done' : ''}
  aria-current={exerciseIndex === index ? 'step' : undefined}
  onClick={() => selectExercise(index)}
  aria-label={`ข้อ ${index + 1}: ${exercise.title}${passed ? ' ผ่านแล้ว' : ''}`}
>
  <span>{passed ? '✓' : index + 1}</span>
  <small>{index === 0 ? 'ตัวอย่าง' : `ข้อ ${index + 1}`}</small>
</button>
```

- [ ] **Step 4: Add theme-safe navigation overrides**

Add after the legacy compatibility rules in `pixel-lab.css`:

```css
.exercise-stepper button { color: var(--pixel-muted); }
.exercise-stepper button > span {
  border: 2px solid var(--pixel-border);
  color: var(--pixel-ink);
  background: var(--pixel-elevated);
}
.exercise-stepper button.active > span {
  border-color: var(--pixel-border);
  color: var(--pixel-on-bright);
  background: var(--pixel-accent);
  box-shadow: 0 0 0 4px var(--pixel-surface), 0 0 0 7px var(--pixel-accent-strong);
}
.exercise-stepper button.done > span {
  color: var(--pixel-on-bright);
  background: var(--pixel-success);
}
.exercise-stepper button:focus-visible {
  outline: 3px solid var(--pixel-warning);
  outline-offset: 4px;
}
```

- [ ] **Step 5: Run the focused test and verify GREEN**

Run: `node --test tests/lab-ui-regression.test.js`

Expected: 2 tests pass.

- [ ] **Step 6: Commit**

```bash
git add tests/lab-ui-regression.test.js src/components/game/QuestHeader.jsx src/styles/pixel-lab.css
git commit -m "fix: clarify selected lab exercise"
```

### Task 2: Stable Full-Width Learning Tools

**Files:**
- Modify: `tests/lab-ui-regression.test.js`
- Modify: `src/styles/pixel-lab.css`

**Interfaces:**
- Consumes: existing `.learning-tools`, `.hint-card`, `.solution-card`, `.solution-code`, and `.server-boundary` markup.
- Produces: one-column full-width cards with solution-code overflow contained inside Strategy Scroll.

- [ ] **Step 1: Add the failing layout test**

```js
test('stacks learning tools at stable full width and contains long solution code', () => {
  assert.match(labCss, /\.learning-tools\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/)
  assert.match(labCss, /\.learning-tools\s*>\s*\*\s*\{[^}]*min-width:\s*0/)
  assert.match(labCss, /\.solution-code\s*\{[^}]*max-width:\s*100%/)
  assert.match(labCss, /\.solution-code pre\s*\{[^}]*max-width:\s*100%[^}]*overflow-x:\s*auto/)
})
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test tests/lab-ui-regression.test.js`

Expected: the new test fails because the legacy grid remains `.8fr 1.2fr` and solution code can impose its minimum content width.

- [ ] **Step 3: Add the minimal stable layout override**

Add to `pixel-lab.css` after the existing Learning Tools rules:

```css
.learning-tools { grid-template-columns: minmax(0, 1fr); }
.learning-tools > * { min-width: 0; width: 100%; }
.solution-code { min-width: 0; max-width: 100%; }
.solution-code pre {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}
```

- [ ] **Step 4: Run focused UI regressions and existing typography/responsive tests**

Run: `node --test tests/lab-ui-regression.test.js tests/pixel-ui.test.js tests/typography.test.js tests/goal-companion-overflow.test.js`

Expected: all focused tests pass.

- [ ] **Step 5: Commit**

```bash
git add tests/lab-ui-regression.test.js src/styles/pixel-lab.css
git commit -m "fix: stabilize lab learning tools layout"
```

### Task 3: Browser and Full-Suite Verification

**Files:**
- Verify only; no planned production changes.

**Interfaces:**
- Consumes: the completed Lab navigation and Learning Tools UI.
- Produces: verification evidence for both themes, solution toggling, responsive overflow, tests, lint, and build.

- [ ] **Step 1: Verify Light theme in Browser**

Open the first island Lab and select an incomplete exercise. Confirm the selected circle uses the accent fill and visible outer ring. Record card widths before and after clicking `ดูเฉลย`; Hint and Strategy widths must remain unchanged.

- [ ] **Step 2: Verify Night theme in Browser**

Switch to Night theme and repeat the selected-state and solution-toggle checks. Browser console error log must remain empty.

- [ ] **Step 3: Verify 390×844 layout**

Set viewport to 390×844, open Strategy Scroll, and evaluate:

```js
document.documentElement.scrollWidth === document.documentElement.clientWidth
```

Expected: `true`. Reset the viewport after the check.

- [ ] **Step 4: Run complete verification**

Run:

```bash
npm test
npm run lint
npm run build
git diff --check
```

Expected: all commands exit 0 with no test, lint, build, or whitespace failures.

- [ ] **Step 5: Confirm repository state**

Run: `git status --short`

Expected: only the user's pre-existing `SKILL.md` and `src/imgs/SClogo1.png` changes remain unstaged after generated build artifacts are restored.
