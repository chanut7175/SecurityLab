# Semantic Button Hover System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a consistent Pixel Lift hover and complete accessible button-state styling across Secure Quest in both Light and Dark themes.

**Architecture:** Define one explicit semantic token contract in both theme palettes, apply the shared enabled/disabled interaction in the shell layer, and add role-specific variants only where Lab or Map controls need a different semantic treatment. Keep specialized island and avatar artwork outside the shared framed-button hover, and keep all behavior in CSS rather than React state.

**Tech Stack:** React 19, CSS custom properties, native CSS pseudo-classes, Node.js test runner, Vite, in-app browser verification

## Global Constraints

- Preserve all existing React behavior, layout, labels, icons, curriculum data, progress, and navigation.
- Do not add JavaScript hover state or inline hover styles.
- Normal hover lift is exactly `translateY(-2px)`.
- Existing active press remains `translate(3px, 3px)` with a contracted shadow.
- Normal button-state transitions remain within 140–160ms and use stepped timing.
- Disabled and locked controls never lift or receive enabled hover colors.
- Light and Dark themes must define the same 14 semantic button tokens from the approved spec.
- Text icons and compatible SVG icons follow the button foreground; emoji and raster images remain unchanged.
- `prefers-reduced-motion: reduce` preserves color feedback but disables button transform movement.
- Island artwork and the Byte Guardian avatar must not receive the shared framed-button background.
- Work on the existing `main` branch as approved.
- Preserve unrelated working-tree changes. Do not stage or commit implementation files unless the user explicitly requests it; `src/styles/pixel-lab.css` already contains prior in-progress work.

---

## File Structure

- Create `tests/button-hover.test.js`: source-contract regression coverage for tokens, shared states, variants, exclusions, and reduced motion.
- Modify `src/styles/pixel-tokens.css`: Light/Dark semantic button-state values only.
- Modify `src/styles/pixel-shell.css`: shared neutral hover, active, focus-compatible icon inheritance, and disabled behavior.
- Modify `src/styles/pixel-lab.css`: Editor, Lab, Quiz, Glossary, Guide, selected, primary, warning, and danger variants.
- Modify `src/styles/pixel-map.css`: primary mission entry and selected mobile mission behavior while leaving island artwork untouched.
- Modify `src/styles/pixel-motion.css`: transform transition and reduced-motion button override.
- Do not modify React components; solve foreground inheritance within the existing CSS and markup contract.

---

### Task 1: Define the Light and Dark Semantic Token Contract

**Files:**
- Create: `tests/button-hover.test.js`
- Modify: `src/styles/pixel-tokens.css:1-39`

**Interfaces:**
- Consumes: Existing `:root[data-theme="light"]` and `:root[data-theme="dark"]` theme blocks.
- Produces: The same 14 `--pixel-button-*` custom properties in both theme blocks for later CSS tasks.

- [ ] **Step 1: Write the failing token-contract test**

Create `tests/button-hover.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const readStyle = (name) =>
  readFileSync(new URL(`../src/styles/${name}`, import.meta.url), 'utf8')

const tokens = readStyle('pixel-tokens.css')
const shell = readStyle('pixel-shell.css')
const lab = readStyle('pixel-lab.css')
const map = readStyle('pixel-map.css')
const motion = readStyle('pixel-motion.css')

const buttonTokens = [
  '--pixel-button-hover-surface',
  '--pixel-button-hover-ink',
  '--pixel-button-hover-border',
  '--pixel-button-hover-shadow',
  '--pixel-button-primary-hover-surface',
  '--pixel-button-primary-hover-ink',
  '--pixel-button-selected-hover-surface',
  '--pixel-button-selected-hover-ink',
  '--pixel-button-warning-hover-surface',
  '--pixel-button-warning-hover-ink',
  '--pixel-button-danger-hover-surface',
  '--pixel-button-danger-hover-ink',
  '--pixel-button-disabled-surface',
  '--pixel-button-disabled-ink',
]

test('defines the complete semantic button-state contract in both themes', () => {
  for (const token of buttonTokens) {
    assert.equal(
      tokens.split(token).length,
      3,
      `${token} must be defined exactly once in Light and once in Dark`,
    )
  }
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```text
node --test tests/button-hover.test.js
```

Expected: FAIL on `--pixel-button-hover-surface must be defined exactly once in Light and once in Dark`.

- [ ] **Step 3: Add the Light-theme token values**

Add inside the Light theme block in `pixel-tokens.css`:

```css
  --pixel-button-hover-surface: #dff7e8;
  --pixel-button-hover-ink: #07552d;
  --pixel-button-hover-border: #087b3c;
  --pixel-button-hover-shadow: #4c7a5c;
  --pixel-button-primary-hover-surface: #087b3c;
  --pixel-button-primary-hover-ink: #f4ffef;
  --pixel-button-selected-hover-surface: #16b95d;
  --pixel-button-selected-hover-ink: #07130b;
  --pixel-button-warning-hover-surface: #dcae16;
  --pixel-button-warning-hover-ink: #171000;
  --pixel-button-danger-hover-surface: #b92f39;
  --pixel-button-danger-hover-ink: #fff7ef;
  --pixel-button-disabled-surface: #e2e3d3;
  --pixel-button-disabled-ink: #747a72;
```

- [ ] **Step 4: Add the Dark-theme token values**

Add inside the Dark theme block:

```css
  --pixel-button-hover-surface: #254232;
  --pixel-button-hover-ink: #eaffdf;
  --pixel-button-hover-border: #9dffc0;
  --pixel-button-hover-shadow: #010503;
  --pixel-button-primary-hover-surface: #22d86c;
  --pixel-button-primary-hover-ink: #041109;
  --pixel-button-selected-hover-surface: #62f59a;
  --pixel-button-selected-hover-ink: #041109;
  --pixel-button-warning-hover-surface: #ffdf73;
  --pixel-button-warning-hover-ink: #1b1400;
  --pixel-button-danger-hover-surface: #ff8585;
  --pixel-button-danger-hover-ink: #210405;
  --pixel-button-disabled-surface: #142019;
  --pixel-button-disabled-ink: #718076;
```

- [ ] **Step 5: Run the focused test and verify GREEN**

Run:

```text
node --test tests/button-hover.test.js
```

Expected: PASS 1 test, FAIL 0.

- [ ] **Step 6: Inspect the task diff without staging**

Run:

```text
git diff -- src/styles/pixel-tokens.css tests/button-hover.test.js
git diff --check -- src/styles/pixel-tokens.css tests/button-hover.test.js
```

Expected: only the 14 tokens in each theme and the new focused test; no whitespace errors.

---

### Task 2: Implement the Shared Neutral, Active, Disabled, and Icon States

**Files:**
- Modify: `tests/button-hover.test.js`
- Modify: `src/styles/pixel-shell.css:22-31`
- Modify: `src/styles/pixel-motion.css:1-3`

**Interfaces:**
- Consumes: All semantic tokens created in Task 1.
- Produces: Shared behavior for `.pixel-button` and `.game-sidebar nav button`.

- [ ] **Step 1: Add failing shared-state tests**

Append:

```js
test('gives enabled shared buttons a semantic Pixel Lift hover', () => {
  assert.match(
    shell,
    /:where\(\.pixel-button,\s*\.game-sidebar nav button\):enabled:hover\s*\{[^}]*transform:\s*translateY\(-2px\)/,
  )
  assert.match(
    shell,
    /:where\(\.pixel-button,\s*\.game-sidebar nav button\):enabled:hover\s*\{[^}]*color:\s*var\(--pixel-button-hover-ink\)[^}]*background:\s*var\(--pixel-button-hover-surface\)/,
  )
  assert.match(shell, /--pixel-button-hover-border/)
  assert.match(shell, /--pixel-button-hover-shadow/)
})

test('keeps disabled shared buttons visibly non-interactive', () => {
  assert.match(
    shell,
    /:where\(\.pixel-button,\s*\.game-sidebar nav button\):disabled\s*\{[^}]*transform:\s*none[^}]*cursor:\s*not-allowed/,
  )
  assert.match(shell, /background:\s*var\(--pixel-button-disabled-surface\)/)
  assert.match(shell, /color:\s*var\(--pixel-button-disabled-ink\)/)
})

test('keeps button labels and compatible icons on the button foreground', () => {
  assert.match(
    shell,
    /:where\(\.pixel-button,\s*\.game-sidebar nav button\):enabled:hover\s+:where\(span,\s*small,\s*svg\)\s*\{[^}]*color:\s*currentColor/,
  )
})

test('keeps the keyboard focus ring independent from hover styling', () => {
  assert.match(
    shell,
    /\.game-shell :focus-visible\s*\{[^}]*outline:\s*3px solid var\(--pixel-warning\)/,
  )
  assert.doesNotMatch(shell, /:enabled:hover\s*\{[^}]*outline:\s*none/)
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```text
node --test tests/button-hover.test.js
```

Expected: token test passes; all three new shared-state tests fail because the selectors do not exist.

- [ ] **Step 3: Add the shared shell rules**

In `pixel-shell.css`, keep the existing base declaration and add:

```css
:where(.pixel-button, .game-sidebar nav button) {
  cursor: pointer;
}

:where(.pixel-button, .game-sidebar nav button):enabled:hover {
  border-color: var(--pixel-button-hover-border);
  color: var(--pixel-button-hover-ink);
  background: var(--pixel-button-hover-surface);
  box-shadow: 6px 6px 0 var(--pixel-button-hover-shadow);
  transform: translateY(-2px);
}

:where(.pixel-button, .game-sidebar nav button):enabled:hover :where(span, small, svg) {
  color: currentColor;
}

:where(.pixel-button, .game-sidebar nav button):disabled {
  color: var(--pixel-button-disabled-ink);
  background: var(--pixel-button-disabled-surface);
  box-shadow: 2px 2px 0 var(--pixel-shadow);
  cursor: not-allowed;
  transform: none;
}

:where(.pixel-button, .game-sidebar nav button):disabled :where(span, small, svg) {
  color: currentColor;
}
```

Keep the existing active rule after the hover rule so pressed state wins:

```css
.pixel-button:active,
.game-sidebar nav button:active {
  transform: translate(3px, 3px);
  box-shadow: 1px 1px 0 var(--pixel-shadow);
}
```

- [ ] **Step 4: Include transform in the existing shared transition**

Change the `pixel-motion.css` shared transition to:

```css
.game-shell,
.pixel-frame,
.quest-log,
.learning-guide,
.battle-log,
button {
  transition:
    color 160ms steps(2),
    background-color 160ms steps(2),
    border-color 160ms steps(2),
    box-shadow 160ms steps(2),
    transform 160ms steps(2);
}
```

- [ ] **Step 5: Run the focused and existing pixel tests**

Run:

```text
node --test tests/button-hover.test.js tests/pixel-ui.test.js tests/game-shell.test.js
```

Expected: all tests pass.

- [ ] **Step 6: Inspect the task diff without staging**

Run:

```text
git diff -- src/styles/pixel-shell.css src/styles/pixel-motion.css tests/button-hover.test.js
git diff --check -- src/styles/pixel-shell.css src/styles/pixel-motion.css tests/button-hover.test.js
```

Expected: shared rules only; no broad unscoped `button:hover`.

---

### Task 3: Add Primary, Selected, Warning, Danger, and Lab Control Variants

**Files:**
- Modify: `tests/button-hover.test.js`
- Modify: `src/styles/pixel-shell.css:24-31`
- Modify: `src/styles/pixel-lab.css:20-31, 105-120, 502-563, 850-875`
- Modify: `src/styles/pixel-map.css:43-65`

**Interfaces:**
- Consumes: Shared neutral behavior and all role-specific semantic tokens.
- Produces: Role-correct hover treatment for the Editor, Lab, Quiz, Glossary, Guide, and mission-entry controls.

- [ ] **Step 1: Add failing role-variant tests**

Append:

```js
test('keeps primary and selected controls in their semantic color families', () => {
  const primaryLabHover =
    lab.match(
      /:where\(\s*\.run-button,[\s\S]*?\):enabled:hover\s*\{([^}]*)\}/,
    )?.[1] ?? ''

  assert.match(
    primaryLabHover,
    /background:\s*var\(--pixel-button-primary-hover-surface\)/,
  )
  assert.match(
    map,
    /\.enter-mission:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-primary-hover-surface\)/,
  )
  assert.match(
    shell,
    /\.game-sidebar nav button\.active:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-selected-hover-surface\)/,
  )
  assert.match(
    lab,
    /\.island-hub-tab\[aria-selected="true"\]:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-selected-hover-surface\)/,
  )
})

test('covers non-pixel Lab controls with the same neutral interaction', () => {
  for (const selector of [
    '.editor-expand-button',
    '.quiz-pagination button',
    '.related-term-button',
    '.guide-accordion-trigger',
    '.goal-companion-bubble-header button',
  ]) {
    assert.ok(lab.includes(selector), `${selector} must be in the Lab button contract`)
  }
  assert.match(lab, /transform:\s*translateY\(-2px\)/)
  assert.match(lab, /--pixel-button-hover-surface/)
})

test('defines opt-in warning and danger button families', () => {
  assert.match(
    lab,
    /\.pixel-button--warning:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-warning-hover-surface\)/,
  )
  assert.match(
    lab,
    /\.pixel-button--danger:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-danger-hover-surface\)/,
  )
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```text
node --test tests/button-hover.test.js
```

Expected: the three new variant tests fail while token and shared-state tests pass.

- [ ] **Step 3: Add selected Sidebar hover in the shell**

Add after `.game-sidebar nav button.active`:

```css
.game-sidebar nav button.active:enabled:hover {
  color: var(--pixel-button-selected-hover-ink);
  background: var(--pixel-button-selected-hover-surface);
}
```

- [ ] **Step 4: Add Lab neutral-control hover**

Add to `pixel-lab.css`:

```css
:where(
  .editor-expand-button,
  .quiz-pagination button,
  .related-term-button,
  .guide-accordion-trigger,
  .goal-companion-bubble-header button,
  .solution-code button
):enabled:hover {
  border-color: var(--pixel-button-hover-border);
  color: var(--pixel-button-hover-ink);
  background: var(--pixel-button-hover-surface);
  box-shadow: 6px 6px 0 var(--pixel-button-hover-shadow);
  transform: translateY(-2px);
}

:where(
  .editor-expand-button,
  .quiz-pagination button,
  .related-term-button,
  .guide-accordion-trigger,
  .goal-companion-bubble-header button,
  .solution-code button
):enabled:hover :where(span, small, svg) {
  color: currentColor;
}
```

- [ ] **Step 5: Add primary and selected Lab variants**

Add after the neutral rule:

```css
:where(
  .run-button,
  .victory-banner button,
  .overview-panel__actions .pixel-button,
  .quiz-actions .pixel-button:first-child,
  .solution-code button
):enabled:hover {
  color: var(--pixel-button-primary-hover-ink);
  background: var(--pixel-button-primary-hover-surface);
}

.island-hub-tab[aria-selected="true"]:enabled:hover {
  color: var(--pixel-button-selected-hover-ink);
  background: var(--pixel-button-selected-hover-surface);
}

.island-hub-tab[aria-selected="true"]:enabled:hover small {
  color: currentColor;
}

.pixel-button--warning:enabled:hover {
  color: var(--pixel-button-warning-hover-ink);
  background: var(--pixel-button-warning-hover-surface);
}

.pixel-button--danger:enabled:hover {
  color: var(--pixel-button-danger-hover-ink);
  background: var(--pixel-button-danger-hover-surface);
}
```

- [ ] **Step 6: Replace the existing Related Terms hover colors**

Keep its existing selector but make it semantic:

```css
.related-term-button:hover {
  border-color: var(--pixel-button-hover-border);
  color: var(--pixel-button-hover-ink);
  background: var(--pixel-button-hover-surface);
  box-shadow: 6px 6px 0 var(--pixel-button-hover-shadow);
  transform: translateY(-2px);
}
```

Do not leave a second conflicting `.related-term-button:hover` rule using `var(--pixel-accent)`.

- [ ] **Step 7: Add Map primary and selected variants**

Add to `pixel-map.css`:

```css
.enter-mission:enabled:hover {
  color: var(--pixel-button-primary-hover-ink);
  background: var(--pixel-button-primary-hover-surface);
}

.mobile-quest-path button.is-selected:enabled:hover {
  color: var(--pixel-button-selected-hover-ink);
  background: var(--pixel-button-selected-hover-surface);
}

.mobile-quest-path button.is-selected:enabled:hover :where(span, small) {
  color: currentColor;
}
```

- [ ] **Step 8: Run the focused UI tests**

Run:

```text
node --test tests/button-hover.test.js tests/pixel-ui.test.js tests/lab-ui-regression.test.js tests/island-hub-css.test.js
```

Expected: all tests pass.

- [ ] **Step 9: Inspect the task diff without staging**

Run:

```text
git diff -- src/styles/pixel-shell.css src/styles/pixel-lab.css src/styles/pixel-map.css tests/button-hover.test.js
git diff --check -- src/styles/pixel-shell.css src/styles/pixel-lab.css src/styles/pixel-map.css tests/button-hover.test.js
```

Expected: only semantic state styling; no React or layout changes.

---

### Task 4: Protect Reduced Motion and Artwork Controls

**Files:**
- Modify: `tests/button-hover.test.js`
- Modify: `src/styles/pixel-motion.css:19-26`

**Interfaces:**
- Consumes: Shared and component-specific hover transforms.
- Produces: Color-only reduced-motion hover and explicit regression protection for artwork controls.

- [ ] **Step 1: Add failing reduced-motion and exclusion tests**

Append:

```js
test('removes button movement but keeps color feedback for reduced motion', () => {
  assert.match(
    motion,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?:where\(\s*\.pixel-button,\s*\.game-sidebar nav button[\s\S]*?transform:\s*none\s*!important/,
  )
  assert.doesNotMatch(
    motion,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?:where\(\.pixel-button[\s\S]*?background:\s*transparent\s*!important/,
  )
})

test('does not apply a generic framed hover to island or avatar artwork', () => {
  assert.doesNotMatch(shell, /(^|[,{]\s*)button:enabled:hover/)
  assert.doesNotMatch(shell, /\.island-node[^}]*background:\s*var\(--pixel-button-hover-surface\)/)
  assert.doesNotMatch(lab, /\.goal-companion-avatar-button[^}]*background:\s*var\(--pixel-button-hover-surface\)/)
  assert.match(map, /\.island-node:is\(:hover,\s*:focus-visible\)/)
  assert.match(lab, /\.goal-companion-avatar-button:is\(:hover,\s*:focus-visible\)/)
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```text
node --test tests/button-hover.test.js
```

Expected: reduced-motion test fails because no shared button transform override exists.

- [ ] **Step 3: Add the reduced-motion override**

Inside the existing `@media (prefers-reduced-motion: reduce)` block in `pixel-motion.css`, add:

```css
  :where(
    .pixel-button,
    .game-sidebar nav button,
    .editor-expand-button,
    .quiz-pagination button,
    .related-term-button,
    .guide-accordion-trigger,
    .goal-companion-bubble-header button,
    .solution-code button
  ) {
    transform: none !important;
  }
```

Do not suppress `color`, `background-color`, `border-color`, or `box-shadow`; those remain the non-motion feedback.

- [ ] **Step 4: Run the focused test suite**

Run:

```text
node --test tests/button-hover.test.js tests/pixel-ui.test.js tests/goal-companion-avatar.test.js
```

Expected: all tests pass, including existing avatar behavior.

- [ ] **Step 5: Inspect the task diff without staging**

Run:

```text
git diff -- src/styles/pixel-motion.css tests/button-hover.test.js
git diff --check -- src/styles/pixel-motion.css tests/button-hover.test.js
```

Expected: one scoped reduced-motion rule and no artwork override.

---

### Task 5: Verify Representative Buttons in Both Themes

**Files:**
- Verify only: `src/styles/pixel-tokens.css`
- Verify only: `src/styles/pixel-shell.css`
- Verify only: `src/styles/pixel-lab.css`
- Verify only: `src/styles/pixel-map.css`
- Verify only: `src/styles/pixel-motion.css`

**Interfaces:**
- Consumes: The completed semantic button-state system.
- Produces: Browser evidence that computed states match the design.

- [ ] **Step 1: Build the current source**

Run:

```text
npm run build
```

Expected: exit 0. A bundle-size warning is allowed; compilation errors are not.

- [ ] **Step 2: Open the production build in the in-app browser**

Use the browser-control skill and a local static server. Navigate to a Lab mission and inspect real DOM snapshots before interaction.

- [ ] **Step 3: Verify Light-theme representative controls**

For Sidebar, Theme Toggle, Expand Editor, Run, Reset, Hint/Solution, Quiz/Glossary, and disabled Final Boss:

- capture computed `color`, `backgroundColor`, `borderColor`, `boxShadow`, and `transform`;
- hover one uniquely resolved control at a time;
- confirm enabled controls change surface and lift by 2px;
- confirm child text/icon color matches the button foreground;
- confirm disabled Final Boss does not move or take enabled colors.

- [ ] **Step 4: Verify Dark-theme representative controls**

Switch through the visible Theme Toggle, repeat the computed-style checks, and confirm every foreground remains readable against its hover surface.

- [ ] **Step 5: Verify keyboard focus and artwork exclusions**

- Focus a shared control with keyboard navigation and confirm the warning outline remains visible.
- Hover an island and the avatar; confirm their existing artwork interaction remains and no generic rectangular background appears.
- Inspect browser console errors and require an empty error list.

- [ ] **Step 6: Finalize the browser session**

Reset any temporary viewport override and close controlled test tabs. Stop the temporary static server.

---

### Task 6: Run Full Verification and Report

**Files:**
- Verify: all implementation files from Tasks 1–4
- Verify: `tests/button-hover.test.js`

**Interfaces:**
- Consumes: Finished source and browser evidence.
- Produces: Final command evidence and a clean scoped handoff.

- [ ] **Step 1: Run the full test suite**

Run:

```text
npm test
```

Expected: exit 0, all tests pass, no skipped regression validation.

- [ ] **Step 2: Run lint**

Run:

```text
npm run lint
```

Expected: exit 0 with zero ESLint errors.

- [ ] **Step 3: Run the final production build**

Run:

```text
npm run build
```

Expected: exit 0. Report any non-failing bundle-size warning.

- [ ] **Step 4: Inspect whitespace and scope**

Run:

```text
git diff --check
git diff -- src/styles/pixel-tokens.css src/styles/pixel-shell.css src/styles/pixel-lab.css src/styles/pixel-map.css src/styles/pixel-motion.css tests/button-hover.test.js
git status --short
```

Expected:

- no whitespace errors;
- no React component changes caused by this feature;
- no unrelated file is staged;
- pre-existing working-tree changes remain preserved.

- [ ] **Step 5: Report the result without committing implementation**

Report:

- files changed for the hover system;
- behavior by button family;
- Light/Dark and accessibility checks;
- browser verification evidence;
- exact `npm test`, `npm run lint`, and `npm run build` results;
- any deviation from the locked design.

Do not stage, commit, or push implementation changes unless the user explicitly asks.
