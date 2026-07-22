# Green Progress Blocks Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Supersedes:** `docs/superpowers/plans/2026-07-22-progress-bar-motion.md`, whose dark-overlay visual was implemented but rejected during visual review.

**Goal:** Replace the moving dark overlay with small green blocks that continuously travel right inside the completed portion of each Mission Card progress bar.

**Architecture:** Keep React''s percentage calculation and inline width unchanged. Use `.pixel-progress span` as a dark clipping container, put the entire green-block pattern on `span::after`, and translate it by exactly one 12px repeat period for a seamless loop.

**Tech Stack:** React 18, JavaScript, CSS pseudo-elements/keyframes, Vite, Node test runner, ESLint

## Global Constraints

- Do not change `MissionCard.jsx`, progress data, labels, dimensions, or layout.
- Keep the span''s inline percentage width as the completed-progress boundary.
- The span background is dark; all visible green blocks come from `span::after`.
- Pattern period: green 0?10px, transparent 10?12px.
- Animation: `progress-scan 1.1s steps(12, end) infinite`, translating from `0` to `12px`.
- Keep only this animation running under `prefers-reduced-motion: reduce`.
- Preserve accessibility text and the 390?844 no-overflow contract.
- Never stage or commit `SKILL.md` or `src/imgs/SClogo1.png`.

## Files

- `src/styles/pixel-map.css`: dark clipping container and green-block pseudo-element.
- `src/styles/pixel-motion.css`: animation, keyframes, and reduced-motion exception.
- `tests/pixel-ui.test.js`: CSS contract regression test.

### Task 1: Replace the Dark Overlay with Seamless Green Blocks

**Files:**
- Modify: `src/styles/pixel-map.css`
- Modify: `src/styles/pixel-motion.css`
- Test: `tests/pixel-ui.test.js`

- [ ] **Step 1: Replace the old overlay test with the green-block contract**

In `tests/pixel-ui.test.js`, replace the current progress animation test with:

```js
test(''moves green progress blocks seamlessly inside the completed width'', () => {
  const fillRule = map.match(/\.pixel-progress span\s*\{([^}]*)\}/)?.[1] ?? ''''
  const scanRule = map.match(/\.pixel-progress span::after\s*\{([^}]*)\}/)?.[1] ?? ''''

  assert.match(fillRule, /position:\s*relative/)
  assert.match(fillRule, /overflow:\s*hidden/)
  assert.match(fillRule, /background:\s*var\(--pixel-page\)/)
  assert.match(scanRule, /inset:\s*0 auto 0 -12px/)
  assert.match(scanRule, /width:\s*calc\(100%\s*\+\s*12px\)/)
  assert.match(scanRule, /repeating-linear-gradient\(90deg,\s*var\(--pixel-accent\)\s*0 10px,\s*transparent 10px 12px\)/)
  assert.doesNotMatch(scanRule, /color-mix\(/)
  assert.match(motion, /\.pixel-progress span::after\s*\{[^}]*animation:\s*progress-scan 1\.1s steps\(12,\s*end\) infinite/)
  assert.match(motion, /@keyframes progress-scan\s*\{\s*from\s*\{\s*transform:\s*translateX\(0\);\s*\}\s*to\s*\{\s*transform:\s*translateX\(12px\);\s*\}\s*\}/)
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.pixel-progress span::after\s*\{[^}]*animation-duration:\s*1\.1s\s*!important;[^}]*animation-iteration-count:\s*infinite\s*!important;/)
})
```

- [ ] **Step 2: Run the focused test and verify RED**

```bash
node --test tests/pixel-ui.test.js
```

Expected: FAIL because the current fill is green, the pseudo-element is a dark 36% overlay, and keyframes use `-120%` to `320%`.

- [ ] **Step 3: Move the green pattern onto the pseudo-element**

Replace the two progress rules in `src/styles/pixel-map.css`:

```css
.pixel-progress span { position: relative; display: block; height: 100%; overflow: hidden; background: var(--pixel-page); }
.pixel-progress span::after { content: ""; position: absolute; inset: 0 auto 0 -12px; width: calc(100% + 12px); pointer-events: none; background: repeating-linear-gradient(90deg, var(--pixel-accent) 0 10px, transparent 10px 12px); }
```

The inline width still clips 0%, partial, and full progress correctly.

- [ ] **Step 4: Loop by one pattern period**

Keep the animation declaration and reduced-motion exception, but replace the keyframes in `src/styles/pixel-motion.css`:

```css
@keyframes progress-scan { from { transform: translateX(0); } to { transform: translateX(12px); } }
```

The end offset equals the gradient period, so the restart is visually identical.

- [ ] **Step 5: Verify GREEN**

```bash
node --test tests/pixel-ui.test.js
```

Expected: 14 tests pass.

- [ ] **Step 6: Run full automated verification**

```bash
node --test
npm run lint
npm run build
```

Expected: 77 tests pass, ESLint exits 0, and Vite builds successfully.

- [ ] **Step 7: Verify in a browser**

```bash
npm run dev -- --host 127.0.0.1
```

Confirm that completion values and widths are unchanged; every visible green block moves right on a dark base; the 12px loop has no jump; animation remains `1.1s` and `infinite` with reduced motion; there are no console errors or horizontal overflow at 390?844. Stop only this Vite process afterward.

- [ ] **Step 8: Commit only the correction**

```bash
git add src/styles/pixel-map.css src/styles/pixel-motion.css tests/pixel-ui.test.js
git diff --cached --check
git diff --cached --name-only
git commit -m "fix: animate green progress blocks"
```

Expected staged files are exactly the two stylesheets and test file. Stop if `SKILL.md`, `src/imgs/SClogo1.png`, or anything unrelated is staged.
