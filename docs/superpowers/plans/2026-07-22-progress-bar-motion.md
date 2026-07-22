# Progress Bar Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a continuously moving pixel highlight that is clipped to the completed portion of the Mission Card progress bar.

**Architecture:** Keep the existing React progress calculation and inline percentage width unchanged. Turn the existing fill `span` into a clipping container, render the highlight with a CSS `::after` pseudo-element, and define transform-based motion plus its narrowly scoped reduced-motion exception in the motion stylesheet.

**Tech Stack:** React 18, JavaScript, CSS pseudo-elements/keyframes, Vite, Node test runner, ESLint

## Global Constraints

- Do not change `MissionCard.jsx`, progress calculation, completion data, labels, dimensions, or layout.
- Animate only inside the filled green area; never animate the unfilled track.
- Use the exact cadence `1.1s steps(12, end) infinite` with `translateX(...)` keyframes.
- Keep this highlight running when `prefers-reduced-motion: reduce` is active, but do not broaden the exception to other animations.
- Preserve the existing `aria-label` and numeric `done/total COMPLETE` text as the semantic source of truth.
- Preserve the 390×844 no-overflow contract.
- Do not stage or commit `SKILL.md` or `src/imgs/SClogo1.png`.

## File Structure

- `src/styles/pixel-map.css`: owns the progress fill clipping geometry and the highlight pseudo-element's appearance.
- `src/styles/pixel-motion.css`: owns the progress keyframes, animation declaration, and the narrowly scoped reduced-motion override.
- `tests/pixel-ui.test.js`: owns the CSS contract regression test.

---

### Task 1: Isolate the Existing Island Hover Fix

**Files:**
- Modify: `src/styles/pixel-motion.css`
- Test: `tests/pixel-ui.test.js`

**Interfaces:**
- Consumes: the already implemented island hover exception and its existing regression test.
- Produces: a verified commit containing only the prior island hover work, leaving the overlapping files ready for the progress feature.

- [ ] **Step 1: Confirm the overlapping working-tree diff**

Run:

```bash
git diff -- src/styles/pixel-motion.css tests/pixel-ui.test.js
```

Expected: the motion stylesheet replaces the reduced-motion `transform: none` hover block with `.island-node { transition-duration: 220ms !important; }`, and the test file contains only the matching island hover regression test.

- [ ] **Step 2: Re-run the focused baseline test**

Run:

```bash
node --test tests/pixel-ui.test.js
```

Expected: PASS with 13 tests and 0 failures.

- [ ] **Step 3: Commit only the prior island hover fix**

Run:

```bash
git add src/styles/pixel-motion.css tests/pixel-ui.test.js
git diff --cached --check
git diff --cached --name-only
git commit -m "fix: keep island hover motion enabled"
```

Expected staged names before committing:

```text
src/styles/pixel-motion.css
tests/pixel-ui.test.js
```

Do not continue if `SKILL.md` or `src/imgs/SClogo1.png` appears in the staged list.

---

### Task 2: Add the Clipped Infinite Progress Highlight

**Files:**
- Modify: `src/styles/pixel-map.css`
- Modify: `src/styles/pixel-motion.css`
- Test: `tests/pixel-ui.test.js`

**Interfaces:**
- Consumes: `.pixel-progress span` with its existing inline percentage width from `MissionCard.jsx`.
- Produces: the `progress-scan` CSS animation and a decorative `.pixel-progress span::after` layer clipped to the completed width.

- [ ] **Step 1: Write the failing CSS contract test**

Append this test after the existing reduced-motion tests in `tests/pixel-ui.test.js`:

```js
test('runs the progress scan inside the completed width even with reduced motion', () => {
  const fillRule = map.match(/\.pixel-progress span\s*\{([^}]*)\}/)?.[1] ?? ''
  const scanRule = map.match(/\.pixel-progress span::after\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(fillRule, /position:\s*relative/)
  assert.match(fillRule, /overflow:\s*hidden/)
  assert.match(scanRule, /position:\s*absolute/)
  assert.match(scanRule, /pointer-events:\s*none/)
  assert.match(motion, /\.pixel-progress span::after\s*\{[^}]*animation:\s*progress-scan 1\.1s steps\(12,\s*end\) infinite/)
  assert.match(motion, /@keyframes progress-scan\s*\{\s*from\s*\{\s*transform:\s*translateX\(-120%\);\s*\}\s*to\s*\{\s*transform:\s*translateX\(320%\);\s*\}\s*\}/)
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.pixel-progress span::after\s*\{[^}]*animation-duration:\s*1\.1s\s*!important;[^}]*animation-iteration-count:\s*infinite\s*!important;/)
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```bash
node --test tests/pixel-ui.test.js
```

Expected: FAIL in `runs the progress scan inside the completed width even with reduced motion` because `.pixel-progress span` does not yet contain `position: relative` and the scan pseudo-element/keyframes do not exist.

- [ ] **Step 3: Add the clipping container and pixel highlight appearance**

Replace the existing progress fill rule in `src/styles/pixel-map.css` and add the pseudo-element rule immediately after it:

```css
.pixel-progress span { position: relative; display: block; height: 100%; overflow: hidden; background: repeating-linear-gradient(90deg, var(--pixel-accent) 0 10px, transparent 10px 12px); }
.pixel-progress span::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 36%; pointer-events: none; background: repeating-linear-gradient(90deg, transparent 0 4px, color-mix(in srgb, var(--pixel-on-bright) 72%, transparent) 4px 9px, transparent 9px 12px); }
```

The existing inline width remains on the `span`, so `overflow: hidden` clips the pseudo-element at 0%, partial, and full progress.

- [ ] **Step 4: Add transform motion and the scoped reduced-motion exception**

Add the animation declaration near the other motion selectors in `src/styles/pixel-motion.css`:

```css
.pixel-progress span::after { animation: progress-scan 1.1s steps(12, end) infinite; }
```

Add the keyframes beside the other keyframe declarations:

```css
@keyframes progress-scan { from { transform: translateX(-120%); } to { transform: translateX(320%); } }
```

Add this rule inside the existing `@media (prefers-reduced-motion: reduce)` block, without changing the global reduction rule or `.island-route` behavior:

```css
.pixel-progress span::after { animation-duration: 1.1s !important; animation-iteration-count: infinite !important; }
```

- [ ] **Step 5: Run the focused test and verify GREEN**

Run:

```bash
node --test tests/pixel-ui.test.js
```

Expected: PASS with 14 tests and 0 failures.

- [ ] **Step 6: Run the complete automated verification**

Run:

```bash
node --test
npm run lint
npm run build
```

Expected:

- Node test runner: PASS with 77 tests and 0 failures.
- ESLint: exits 0 with no errors.
- Vite: production build succeeds.

If the build rewrites tracked files under `dist/`, restore only generated build output that was clean at task start; do not restore user changes.

- [ ] **Step 7: Verify the animation in a browser**

Run:

```bash
npm run dev -- --host 127.0.0.1
```

Check a Mission Card with partial progress and confirm all of the following:

- The numeric completion value and fill width remain unchanged.
- `getComputedStyle(fill, '::after').animationName` is `progress-scan`.
- `getComputedStyle(fill, '::after').animationDuration` is `1.1s`.
- `getComputedStyle(fill, '::after').animationIterationCount` is `infinite` while `matchMedia('(prefers-reduced-motion: reduce)').matches` is `true`.
- The highlight visibly moves left-to-right and never appears in the unfilled track.
- The page has no console errors.
- At a 390×844 viewport, there is no horizontal overflow.

Stop only the Vite process started for this verification after the checks finish.

- [ ] **Step 8: Commit the progress animation**

Run:

```bash
git add src/styles/pixel-map.css src/styles/pixel-motion.css tests/pixel-ui.test.js
git diff --cached --check
git diff --cached --name-only
git commit -m "feat: animate mission progress fill"
```

Expected staged names before committing:

```text
src/styles/pixel-map.css
src/styles/pixel-motion.css
tests/pixel-ui.test.js
```

Do not continue if `SKILL.md`, `src/imgs/SClogo1.png`, or any unrelated file appears in the staged list.
