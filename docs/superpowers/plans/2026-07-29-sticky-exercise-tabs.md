# Sticky Exercise Tabs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the five exercise controls reachable through a compact right-side tab rail after the original exercise navigation has scrolled out of view.

**Architecture:** `V3ConceptPage` remains the single source of truth for `exerciseIndex` and completion state. It renders a second, compact navigation component using the same exercise list and callbacks. An `IntersectionObserver` watches the existing top navigation and conditionally exposes the right rail; CSS makes it fixed on desktop and hides it for viewport widths at or below 1100px.

**Tech Stack:** React 18, browser `IntersectionObserver`, CSS Grid, Node test runner with Vite SSR.

## Global Constraints

- Reuse the existing `exerciseIndex`, `setExerciseIndex`, `progress.completed`, and `STAGE_LABELS` values; do not duplicate exercise state.
- The right rail is visible only after `.v3-exercise-nav` is no longer intersecting the viewport.
- The rail is hidden at widths of 1100px or less so it never overlaps lesson content.
- Preserve keyboard-accessible native buttons and indicate the active exercise with `aria-current="step"`.
- Do not stage, commit, or push changes.

---

### Task 1: Add a tested compact exercise-navigation rail

**Files:**

- Modify: `src/components/labs/V3ConceptPage.jsx`
- Modify: `tests/v3-lab-system-theme.test.js`

**Interfaces:**

- Consumes: `concept.exercises`, `progress.completed`, local `exerciseIndex`, and `setExerciseIndex`.
- Produces: `<nav className="v3-exercise-rail" aria-label="เลือกแบบฝึกหัดแบบลัด ...">` with five buttons that select the matching exercise.

- [ ] **Step 1: Write the failing SSR test**

```js
assert.match(html, /v3-exercise-rail/)
assert.match(html, /เลือกแบบฝึกหัดแบบลัด/)
assert.match(html, /aria-current="step"/)
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `npm test -- tests/v3-lab-system-theme.test.js`

Expected: FAIL because `v3-exercise-rail` is not rendered.

- [ ] **Step 3: Render one state-sharing rail in `V3ConceptPage`**

```jsx
<nav className="v3-exercise-rail" aria-label={`เลือกแบบฝึกหัดแบบลัด ${concept.title}`}>
  {concept.exercises.map((item, index) => (
    <button
      aria-current={index === exerciseIndex ? 'step' : undefined}
      className={`pixel-button${progress.completed.has(item.id) ? ' is-complete' : ''}`}
      key={item.id}
      onClick={() => setExerciseIndex(index)}
      type="button"
    >
      <span>{index + 1}</span>
      <small>{STAGE_LABELS[item.stage]}</small>
    </button>
  ))}
</nav>
```

Use `useRef` and `IntersectionObserver` to set `isExerciseNavVisible`; apply `is-visible` to the rail only when the original nav is out of view, and disconnect the observer during cleanup.

- [ ] **Step 4: Run the focused component test**

Run: `npm test -- tests/v3-lab-system-theme.test.js`

Expected: PASS, including the rail markup and active-state assertions.

### Task 2: Style desktop-only rail and verify the build

**Files:**

- Modify: `src/styles/full-stack-lab.css`
- Test: `tests/v3-lab-system-theme.test.js`

**Interfaces:**

- Consumes: `.v3-exercise-rail`, `.is-visible`, `aria-current="step"`, and `.is-complete` markup from Task 1.
- Produces: a vertically stacked fixed tab rail located in the available right gutter, with the active and completed states matching the existing top navigation.

- [ ] **Step 1: Add CSS contract assertions**

```js
assert.match(css, /\.v3-exercise-rail\s*\{[^}]*position:\s*fixed/)
assert.match(css, /\.v3-exercise-rail\.is-visible\s*\{[^}]*opacity:\s*1/)
assert.match(css, /@media \(max-width: 1100px\)[\s\S]*\.v3-exercise-rail\s*\{[^}]*display:\s*none/)
```

- [ ] **Step 2: Implement the compact rail styling**

```css
.v3-exercise-rail { position: fixed; right: 18px; top: 140px; opacity: 0; pointer-events: none; }
.v3-exercise-rail.is-visible { opacity: 1; pointer-events: auto; }
@media (max-width: 1100px) { .v3-exercise-rail { display: none; } }
```

Use the existing CSS variables and pixel borders. Avoid a horizontal scrollbar and maintain a visible focus outline.

- [ ] **Step 3: Run focused tests and production build**

Run: `npm test -- tests/v3-lab-system-theme.test.js && npm run build`

Expected: PASS and a successful Vite production bundle.
