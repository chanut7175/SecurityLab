# GUIDE Launcher Color-Only Hover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep semantic GUIDE hover colors while preventing the floating launcher from moving on desktop and compact layouts.

**Architecture:** Leave the shared semantic button system unchanged. Add GUIDE-specific transform overrides for the non-active hover state so desktop preserves its centering transform, compact layouts preserve `transform: none`, and the existing pressed state remains authoritative.

**Tech Stack:** CSS, Node.js test runner

## Global Constraints

- Change only the GUIDE launcher hover movement.
- Preserve Light and Night semantic hover colors, border, shadow, text color, and compatible icon color.
- Preserve desktop `translateY(-50%)`, compact `transform: none`, and the existing `:active` behavior.
- Do not change React components, accessibility behavior, modal behavior, focus styles, or other buttons.
- Do not stage or commit implementation files because the shared CSS files contain user-owned dirty changes.

---

### Task 1: Lock GUIDE Hover Position

**Files:**
- Modify: `tests/guide-modal-css.test.js`
- Modify: `src/styles/pixel-lab.css:381-400`
- Modify: `src/styles/pixel-responsive.css:71-89`

**Interfaces:**
- Consumes: `.guide-launcher` from `GuideLauncher.jsx` and the existing shared semantic `.pixel-button` hover contract.
- Produces: A stationary GUIDE hover on desktop and compact layouts without changing color feedback.

- [ ] **Step 1: Write the failing regression test**

Add this test to `tests/guide-modal-css.test.js`:

```js
test('keeps GUIDE hover color feedback without moving the launcher', () => {
  assert.match(
    lab,
    /\.guide-launcher:enabled:not\(:active\):hover\s*\{[^}]*transform:\s*translateY\(-50%\)/,
  )
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*1000px\)[\s\S]*?\.guide-launcher:enabled:not\(:active\):hover\s*\{[^}]*transform:\s*none/,
  )
  assert.match(
    lab,
    /\.guide-launcher:active\s*\{[^}]*translate\(3px,\s*calc\(-50% \+ 3px\)\)/,
  )
})
```

- [ ] **Step 2: Run the regression to verify RED**

Run:

```powershell
node --test tests/guide-modal-css.test.js
```

Expected: FAIL because the desktop and compact GUIDE hover overrides do not exist.

- [ ] **Step 3: Add the desktop non-active hover override**

Add after `.guide-launcher > strong` in `src/styles/pixel-lab.css`:

```css
.guide-launcher:enabled:not(:active):hover {
  transform: translateY(-50%);
}
```

Keep the existing `.guide-launcher:active` rule unchanged so pressing the launcher still uses the pixel press transform.

- [ ] **Step 4: Add the compact non-active hover override**

Inside `@media (max-width: 1000px)` in `src/styles/pixel-responsive.css`, immediately after the `.guide-launcher` block, add:

```css
.guide-launcher:enabled:not(:active):hover {
  transform: none;
}
```

- [ ] **Step 5: Run focused tests to verify GREEN**

Run:

```powershell
node --test tests/guide-modal-css.test.js tests/button-hover.test.js tests/guide-modal.test.js
```

Expected: all focused tests pass.

- [ ] **Step 6: Run full verification**

Run:

```powershell
npm test
npm run lint
npm run build
git diff --check
```

Expected:

- `npm test`: all tests pass.
- `npm run lint`: exits with code 0.
- `npm run build`: exits with code 0; the existing large-chunk warning is allowed.
- `git diff --check`: exits with code 0.

- [ ] **Step 7: Review the scoped diff without staging**

Run:

```powershell
git diff -- tests/guide-modal-css.test.js src/styles/pixel-lab.css src/styles/pixel-responsive.css
```

Confirm that only the regression and two GUIDE transform overrides were added for this change.
