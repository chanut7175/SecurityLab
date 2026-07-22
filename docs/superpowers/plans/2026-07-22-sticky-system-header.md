# Sticky System Header Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the Secure Quest system header visible at the top of the viewport throughout vertical page scrolling.

**Architecture:** Preserve the existing sticky header and restore document-level vertical scrolling by overriding the game shell's inherited overflow contract. Clip horizontal overflow only, so no JavaScript scroll state, spacer, or markup change is needed.

**Tech Stack:** React 18, CSS, Node.js test runner, Vite 6.

## Global Constraints

- The header may overlay content moving beneath it after it sticks.
- Preserve the existing `GameShell` markup, sticky positioning, z-index, sidebar, footer, responsive navigation, dimensions, and themes.
- Continue clipping unintended horizontal overflow.
- Do not change lesson content or application behavior.
- Do not stage or commit `SKILL.md`.

---

### Task 1: Restore the Sticky Header Scroll Contract

**Files:**
- Modify: `tests/pixel-ui.test.js`
- Modify: `src/styles/pixel-shell.css`

**Interfaces:**
- Consumes: `.game-shell.app-shell` from `GameShell.jsx` and the legacy `.app-shell { overflow: hidden; }` rule in `src/styles.css`.
- Produces: a game-specific overflow override where horizontal overflow is clipped and vertical overflow remains visible, allowing `.system-bar` to stick to the document viewport.

- [ ] **Step 1: Write the failing CSS contract test**

Append this test to `tests/pixel-ui.test.js`:

```js
test('keeps the system header sticky to the document viewport', () => {
  const gameShellRule = shell.match(/\.game-shell\s*\{([^}]*)\}/)?.[1] ?? ''
  const systemBarRule = shell.match(/\.system-bar\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(gameShellRule, /overflow-x:\s*clip/)
  assert.match(gameShellRule, /overflow-y:\s*visible/)
  assert.match(systemBarRule, /position:\s*sticky/)
  assert.match(systemBarRule, /top:\s*0/)
  assert.match(systemBarRule, /z-index:\s*50/)
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node tests/pixel-ui.test.js`

Expected: FAIL in `keeps the system header sticky to the document viewport` because the `.game-shell` rule does not yet contain `overflow-x: clip` or `overflow-y: visible`.

- [ ] **Step 3: Add the minimal game-shell overflow override**

Change the first rule in `src/styles/pixel-shell.css` to:

```css
.game-shell { min-height: 100vh; overflow-x: clip; overflow-y: visible; color: var(--pixel-ink); background: var(--pixel-page); }
```

Keep the existing `.system-bar` rule unchanged. The later-loaded longhand overflow properties override the legacy `.app-shell` shorthand only for the game shell.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `node tests/pixel-ui.test.js`

Expected: all pixel UI tests pass.

- [ ] **Step 5: Run the full automated verification gate**

Run sequentially:

```powershell
npm test
npm run lint
npm run build
```

Expected: every test passes, ESLint exits 0, and Vite completes a production build without CSS errors.

- [ ] **Step 6: Verify the behavior in a browser**

Start the Vite development server, open the app at desktop and mobile widths, and scroll a Lab page far enough for content to pass beneath the system bar. In each viewport, confirm the system bar remains at `top: 0`, covers scrolling content with its opaque surface, the sidebar/footer retain their current positions, and `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.

- [ ] **Step 7: Re-run the final gate after browser QA**

Stop only the development server started for this task, then run:

```powershell
npm test
npm run lint
npm run build
```

Expected: all commands exit 0.

- [ ] **Step 8: Commit the implementation files**

```powershell
git add tests/pixel-ui.test.js src/styles/pixel-shell.css
git commit -m "fix: keep system header visible while scrolling"
```

Do not stage or commit `SKILL.md`, `node_modules/vite/bin/vite.js`, or the implementation-plan file unless the user separately requests it.

Checkpoint: the top system bar remains visible during scrolling on desktop and mobile, horizontal overflow stays clipped, and all automated checks pass.
