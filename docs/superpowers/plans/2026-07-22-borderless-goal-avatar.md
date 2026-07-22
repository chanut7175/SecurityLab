# Borderless Goal Companion Avatar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the framed Goal Companion avatar with a larger borderless mascot that swaps from `ava.png` to `avahover.png` and gently lifts/scales on hover or keyboard focus.

**Architecture:** A small `AvatarArtwork` render unit owns two preloaded, stacked decorative images and is reused by expanded and collapsed companion states. CSS alone controls image opacity, sizing, hover/focus motion, responsive behavior, and reduced-motion fallback; no React hover state or new persistence is introduced.

**Tech Stack:** React 18, JavaScript, Vite, CSS, Node test runner, ESLint

## Global Constraints

- Work inline on the existing `main` branch; do not create a branch or worktree.
- Use existing `src/imgs/ava.png` at rest and existing `src/imgs/avahover.png` on hover/focus; do not edit either PNG.
- Desktop expanded and collapsed avatar size is exactly 200×200px; the companion rail is 540px so the Goal bubble can retain its 328px maximum width.
- Mobile avatar size at `max-width: 720px` is exactly 76×76px.
- Remove the collapsed button's border, background, padding, and rectangular box shadow.
- Hover/focus motion is `translateY(-4px) scale(1.08)` over 180ms.
- `prefers-reduced-motion: reduce` removes transform movement but retains the image swap and keyboard focus indicator.
- Preserve the Goal bubble, current-challenge updates, persistence, fixed positions, and the 390×844 no-horizontal-overflow contract.
- Preserve the existing Thai accessible label on the native collapsed-state button.
- Do not stage or modify unrelated `SKILL.md` or `src/imgs/SClogo1.png` changes.

---

### Task 1: Preloaded Rest and Hover Artwork

**Files:**
- Modify: `src/components/game/GoalCompanion.jsx:1-35`
- Modify: `tests/goal-companion.test.js:42-67`
- Stage existing asset: `src/imgs/avahover.png`

**Interfaces:**
- Consumes: `ava.png`, `avahover.png`, and the existing `GoalCompanionView({ challenge, collapsed, onClose, onOpen })` props.
- Produces: internal `AvatarArtwork({ className })` markup with `.goal-companion-avatar-artwork`, `.goal-companion-avatar-image--rest`, and `.goal-companion-avatar-image--hover` hooks.

- [ ] **Step 1: Add a failing render test for both preloaded assets**

Add this test after the existing collapsed-state render test in `tests/goal-companion.test.js`:

```js
test('preloads resting and hover avatar artwork in expanded and collapsed states', () => {
  const expandedHtml = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))
  const collapsedHtml = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: true,
    onClose() {},
    onOpen() {},
  }))

  for (const html of [expandedHtml, collapsedHtml]) {
    assert.match(html, /goal-companion-avatar-artwork/)
    assert.match(html, /goal-companion-avatar-image--rest/)
    assert.match(html, /goal-companion-avatar-image--hover/)
    assert.match(html, /ava\.png/)
    assert.match(html, /avahover\.png/)
  }
})
```

- [ ] **Step 2: Run the component test and verify RED**

Run:

```powershell
node tests/goal-companion.test.js
```

Expected: FAIL because `avahover.png` and the new artwork class names are absent from the rendered markup.

- [ ] **Step 3: Implement the shared dual-image artwork**

Add the hover import beside the existing avatar import in `src/components/game/GoalCompanion.jsx`:

```jsx
import ava from '../../imgs/ava.png'
import avaHover from '../../imgs/avahover.png'
```

Add this unit below `cleanText`:

```jsx
function AvatarArtwork({ className = '' }) {
  const classes = ['goal-companion-avatar-artwork', className].filter(Boolean).join(' ')

  return (
    <span className={classes} aria-hidden="true">
      <img className="goal-companion-avatar-image goal-companion-avatar-image--rest" src={ava} alt="" />
      <img className="goal-companion-avatar-image goal-companion-avatar-image--hover" src={avaHover} alt="" />
    </span>
  )
}
```

Replace the collapsed button image with the shared unit:

```jsx
<button className="goal-companion-avatar-button" type="button" onClick={onOpen} aria-label="เปิดผู้ช่วยเป้าหมาย">
  <AvatarArtwork />
</button>
```

Replace the expanded image with:

```jsx
<AvatarArtwork className="goal-companion-avatar" />
```

- [ ] **Step 4: Run the component and existing interaction tests and verify GREEN**

Run:

```powershell
node tests/goal-companion.test.js
node tests/goal-companion-interaction.test.js
```

Expected: both commands report `# fail 0`; current mission content and native open/close handlers remain intact.

- [ ] **Step 5: Commit the artwork unit and requested hover asset**

```powershell
git add -- src/components/game/GoalCompanion.jsx src/imgs/avahover.png tests/goal-companion.test.js
git commit -m "feat: preload goal avatar hover artwork"
```

---

### Task 2: Borderless Responsive Hover and Focus Treatment

**Files:**
- Modify: `src/styles/pixel-lab.css:77-101,179-183`
- Modify: `src/styles/pixel-responsive.css:52-62`
- Modify: `src/styles/pixel-motion.css:17-22`
- Modify: `tests/goal-companion-avatar.test.js`

**Interfaces:**
- Consumes: the Task 1 CSS hooks `.goal-companion-avatar-artwork`, `.goal-companion-avatar-image--rest`, and `.goal-companion-avatar-image--hover`.
- Produces: a 200px desktop / 76px mobile borderless avatar with a 540px desktop companion rail, CSS-only image swapping, `translateY(-4px) scale(1.08)` feedback, focus visibility, and reduced-motion behavior.

- [ ] **Step 1: Replace the old crop-only test with failing visual contracts**

Replace `tests/goal-companion-avatar.test.js` with:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
const responsive = readFileSync(new URL('../src/styles/pixel-responsive.css', import.meta.url), 'utf8')
const motion = readFileSync(new URL('../src/styles/pixel-motion.css', import.meta.url), 'utf8')

test('makes the collapsed mascot a borderless 200px control with a visible keyboard focus state', () => {
  const sizeRule = lab.match(/\.goal-companion-avatar,\s*\.goal-companion-avatar-button\s*\{([^}]*)\}/)?.[1] ?? ''
  const buttonRule = lab.match(/\.goal-companion-avatar-button\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(sizeRule, /width:\s*200px/)
  assert.match(sizeRule, /height:\s*200px/)
  assert.match(buttonRule, /padding:\s*0/)
  assert.match(buttonRule, /border:\s*0/)
  assert.match(buttonRule, /background:\s*transparent/)
  assert.match(buttonRule, /box-shadow:\s*none/)
  assert.match(lab, /\.goal-companion-avatar-button:focus-visible\s*\{[^}]*outline:/)
})

test('crossfades to hover artwork and lifts the avatar for mouse and keyboard users', () => {
  const imageRule = lab.match(/\.goal-companion-avatar-image\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(imageRule, /object-fit:\s*cover/)
  assert.match(imageRule, /transition:\s*opacity 180ms ease/)
  assert.match(lab, /\.goal-companion-avatar-image--rest\s*\{\s*opacity:\s*1/)
  assert.match(lab, /\.goal-companion-avatar-image--hover\s*\{\s*opacity:\s*0/)
  assert.match(lab, /translateY\(-4px\) scale\(1\.08\)/)
  assert.match(lab, /\.goal-companion-avatar-button:is\(:hover,\s*:focus-visible\)/)
  assert.match(lab, /\.goal-companion-avatar:hover[\s\S]*?\.goal-companion-avatar-image--hover[\s\S]*?opacity:\s*1/)
})

test('uses a 76px mobile avatar and removes movement for reduced motion', () => {
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion-avatar,\s*\.goal-companion-avatar-button\s*\{[^}]*width:\s*76px;[^}]*height:\s*76px/,
  )
  assert.match(
    motion,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.goal-companion-avatar:hover,\s*\.goal-companion-avatar-button:is\(:hover,\s*:focus-visible\)\s*\{[^}]*transform:\s*none/,
  )
  assert.doesNotMatch(motion, /goal-companion-avatar-image--hover[^}]*opacity:\s*0\s*!important/)
})
```

- [ ] **Step 2: Run the avatar test and verify RED**

Run:

```powershell
node tests/goal-companion-avatar.test.js
```

Expected: all three tests FAIL because the current control is 66px, framed, single-image, and has no hover/reduced-motion contracts.

- [ ] **Step 3: Replace framed avatar styles with borderless dual-image styles**

Replace the existing avatar blocks in `src/styles/pixel-lab.css` with:

```css
.goal-companion-avatar,
.goal-companion-avatar-button {
  flex: 0 0 auto;
  width: 200px;
  height: 200px;
  transition: transform 180ms ease;
}
.goal-companion-avatar { display: block; }
.goal-companion-avatar-button {
  display: block;
  padding: 0;
  border: 0;
  color: var(--pixel-ink);
  background: transparent;
  box-shadow: none;
  cursor: pointer;
  appearance: none;
}
.goal-companion-avatar-artwork {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  filter: drop-shadow(4px 4px 0 var(--pixel-shadow));
}
.goal-companion-avatar-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  image-rendering: pixelated;
  transition: opacity 180ms ease;
}
.goal-companion-avatar-image--rest { opacity: 1; }
.goal-companion-avatar-image--hover { opacity: 0; }
.goal-companion-avatar:hover,
.goal-companion-avatar-button:is(:hover, :focus-visible) {
  transform: translateY(-4px) scale(1.08);
}
.goal-companion-avatar:hover .goal-companion-avatar-image--rest,
.goal-companion-avatar-button:is(:hover, :focus-visible) .goal-companion-avatar-image--rest { opacity: 0; }
.goal-companion-avatar:hover .goal-companion-avatar-image--hover,
.goal-companion-avatar-button:is(:hover, :focus-visible) .goal-companion-avatar-image--hover { opacity: 1; }
.goal-companion-avatar-button:focus-visible {
  outline: 3px dashed var(--pixel-warning);
  outline-offset: 3px;
}
```

Remove `.goal-companion-avatar-button` from the existing combined `:active` selector so only the Goal bubble close button keeps the rectangular pressed treatment:

```css
.goal-companion-bubble-header button:active {
  transform: translate(2px, 2px);
  box-shadow: none;
}
```

- [ ] **Step 4: Apply the approved mobile size**

Replace the two avatar size rules inside `@media (max-width: 720px)` in `src/styles/pixel-responsive.css` with:

```css
.goal-companion-avatar,
.goal-companion-avatar-button { width: 76px; height: 76px; }
```

- [ ] **Step 5: Disable avatar movement under reduced motion without disabling the artwork swap**

Add this rule inside the existing `@media (prefers-reduced-motion: reduce)` block in `src/styles/pixel-motion.css`:

```css
.goal-companion-avatar:hover,
.goal-companion-avatar-button:is(:hover, :focus-visible) { transform: none; }
```

- [ ] **Step 6: Run focused tests and verify GREEN**

Run:

```powershell
node tests/goal-companion-avatar.test.js
node tests/goal-companion-viewport.test.js
node tests/goal-companion-overflow.test.js
node tests/goal-companion-css-syntax.test.js
```

Expected: every command reports `# fail 0`; mobile width and bubble overflow contracts remain intact.

- [ ] **Step 7: Run complete verification**

Run:

```powershell
npm test
npm run lint
npm run build
git diff --check
```

Expected: the full suite reports `# fail 0`, ESLint exits 0, Vite completes its production build, and `git diff --check` emits no errors. Do not stage build-generated `dist/index.html` hash changes.

- [ ] **Step 8: Commit the borderless interaction**

```powershell
git add -- src/styles/pixel-lab.css src/styles/pixel-responsive.css src/styles/pixel-motion.css tests/goal-companion-avatar.test.js
git diff --cached --check
git commit -m "feat: style borderless goal avatar"
```

- [ ] **Step 9: Confirm only unrelated pre-existing files remain dirty**

Run:

```powershell
git status --short
git log -3 --oneline
```

Expected: no Goal Companion source, test, spec, plan, or hover asset remains uncommitted; only the pre-existing user-owned `SKILL.md` and `src/imgs/SClogo1.png` changes may remain.
