# Island Hover and Route Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Strengthen desktop island hover/focus feedback and add naturally staggered motion to the dashed route between islands.

**Architecture:** Keep island interaction CSS-only and preserve absolute positioning so siblings never reflow. Split the existing continuous SVG route into five equivalent curve segments, animate each segment's dash offset with CSS, and stop all new motion under the existing reduced-motion media query.

**Tech Stack:** React 18 JSX, SVG, CSS animations, Node.js test runner, Vite 6.

## Global Constraints

- Hover and keyboard focus use `translateY(-10px) scale(1.16)` over 220ms with a soft deceleration curve.
- The route contains five visually continuous SVG path segments from Lab 1 through the Boss.
- Route segments use constant linear dash motion and negative staggered animation delays.
- Under `prefers-reduced-motion: reduce`, route animation is disabled and hover/focus transform remains disabled.
- Preserve map positions, island assets, progress state, sticky header work, sidebar, themes, mobile mission rows, and the 390×844 no-overflow contract.
- Do not stage or commit `SKILL.md`, `node_modules/vite/bin/vite.js`, `src/imgs/SCLogo.png`, or implementation files unless the user explicitly chooses a Git completion option.

---

### Task 1: Strengthen Island Hover and Focus Feedback

**Files:**
- Modify: `tests/pixel-ui.test.js`
- Modify: `src/styles/pixel-map.css`

**Interfaces:**
- Consumes: `.island-node` and `.island-node:is(:hover, :focus-visible)`.
- Produces: a 220ms `translateY(-10px) scale(1.16)` transform shared by pointer hover and keyboard focus.

- [ ] **Step 1: Change the existing hover contract to the new values**

Replace the hover assertions in `tests/pixel-ui.test.js` with:

```js
test('composes the art map and enlarges only the hovered or focused island', () => {
  const islandRule = map.match(/\.island-node\s*\{([^}]*)\}/)?.[1] ?? ''
  const hoverRule = map.match(/\.island-node:is\(:hover,\s*:focus-visible\)\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(map, /\.island-map\s*\{[^}]*background-image:\s*var\(--ocean-background\)/)
  assert.match(islandRule, /position:\s*absolute/)
  assert.match(islandRule, /transition:\s*transform 220ms cubic-bezier\(\.2,\s*\.8,\s*\.2,\s*1\)/)
  assert.match(hoverRule, /translateY\(-10px\)\s*scale\(1\.16\)/)
  assert.match(map, /\.island-node--locked/)
  assert.match(map, /\.island-routes/)
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node tests/pixel-ui.test.js`

Expected: FAIL because the current transition is 180ms ease-out and the hover transform is `translateY(-8px) scale(1.12)`.

- [ ] **Step 3: Implement the minimal hover/focus change**

In `src/styles/pixel-map.css`, change only these two rules:

```css
.island-node { position: absolute; z-index: 2; top: var(--island-top); left: var(--island-left); width: var(--island-width); padding: 0; border: 0; color: var(--pixel-ink); background: transparent; cursor: pointer; transform-origin: center bottom; transition: transform 220ms cubic-bezier(.2, .8, .2, 1), filter 220ms cubic-bezier(.2, .8, .2, 1); }
.island-node:is(:hover, :focus-visible) { z-index: 12; transform: translateY(-10px) scale(1.16); filter: saturate(1.08) brightness(1.05); }
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `node tests/pixel-ui.test.js`

Expected: all pixel UI tests pass.

Checkpoint: pointer hover and keyboard focus enlarge only the targeted absolute-positioned island with the approved values.

---

### Task 2: Animate Five Staggered Route Segments

**Files:**
- Modify: `tests/world-map.test.js`
- Modify: `tests/pixel-ui.test.js`
- Modify: `src/components/game/WorldMap.jsx`
- Modify: `src/styles/pixel-map.css`
- Modify: `src/styles/pixel-motion.css`

**Interfaces:**
- Produces: five `<path className="island-route">` elements inside `.island-routes`.
- Produces: `route-flow` keyframes ending at `stroke-dashoffset: -3.3`.
- Preserves: `WorldMap` props and all IslandNode/map-model interfaces.

- [ ] **Step 1: Add failing SVG and motion contracts**

Append to `tests/world-map.test.js`:

```js
test('renders five independently animated route segments', () => {
  const html = renderToStaticMarkup(worldMapElement({
    completedIds: [],
    onSelect() {},
    onEnterProject() {},
  }))

  assert.equal((html.match(/class="island-route"/g) ?? []).length, 5)
})
```

Append to `tests/pixel-ui.test.js`:

```js
test('animates staggered dashed routes and stops them for reduced motion', () => {
  assert.match(map, /\.island-route\s*\{[^}]*animation:\s*route-flow 1\.35s linear infinite/)
  assert.match(map, /\.island-route:nth-child\(2\)\s*\{[^}]*animation-delay:\s*-\.18s/)
  assert.match(map, /\.island-route:nth-child\(5\)\s*\{[^}]*animation-delay:\s*-\.72s/)
  assert.match(motion, /@keyframes route-flow\s*\{[^}]*stroke-dashoffset:\s*-3\.3/)
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.island-route\s*\{[^}]*animation:\s*none/)
})
```

- [ ] **Step 2: Run focused tests and verify RED**

Run: `node tests/world-map.test.js`

Expected: FAIL because the rendered map has one route path without `class="island-route"`.

Run: `node tests/pixel-ui.test.js`

Expected: FAIL because route animation, delays, keyframes, and the explicit reduced-motion override do not exist.

- [ ] **Step 3: Split the route without changing its visible curve**

Replace the route path inside `src/components/game/WorldMap.jsx` with:

```jsx
<svg className="island-routes" viewBox="0 0 100 56" aria-hidden="true">
  <path className="island-route" d="M12 39 C20 35 22 26 27 25" />
  <path className="island-route" d="M27 25 C32 24 39 38 44 39" />
  <path className="island-route" d="M44 39 C49 40 55 26 59 25" />
  <path className="island-route" d="M59 25 C63 24 70 38 74 39" />
  <path className="island-route" d="M74 39 C78 40 84 28 89 27" />
</svg>
```

The explicit cubic control points preserve the reflections previously implied by the original SVG `S` commands.

- [ ] **Step 4: Add route animation and staggered delays**

In `src/styles/pixel-map.css`, replace `.island-routes path` with:

```css
.island-route { fill: none; stroke: rgba(255, 255, 255, .94); stroke-width: 1.25; stroke-linecap: round; stroke-dasharray: 1 2.3; filter: drop-shadow(0 2px 0 rgba(8, 36, 67, .45)); animation: route-flow 1.35s linear infinite; }
.island-route:nth-child(2) { animation-delay: -.18s; }
.island-route:nth-child(3) { animation-delay: -.36s; }
.island-route:nth-child(4) { animation-delay: -.54s; }
.island-route:nth-child(5) { animation-delay: -.72s; }
```

- [ ] **Step 5: Define motion and reduced-motion behavior**

In `src/styles/pixel-motion.css`, add before the reduced-motion media query:

```css
@keyframes route-flow { to { stroke-dashoffset: -3.3; } }
```

Inside the existing reduced-motion media query, add:

```css
.island-route { animation: none; }
```

- [ ] **Step 6: Run focused tests and verify GREEN**

Run: `node tests/world-map.test.js`

Expected: all World Map tests pass.

Run: `node tests/pixel-ui.test.js`

Expected: all pixel UI tests pass.

- [ ] **Step 7: Run the full automated gate**

Run sequentially:

```powershell
npm test
npm run lint
npm run build
```

Expected: all tests pass, ESLint exits 0, and Vite completes a production build.

- [ ] **Step 8: Perform browser acceptance checks**

At a desktop viewport, measure every island before and during hover/focus. Confirm the target uses `translateY(-10px) scale(1.16)`, raises above siblings, and does not move any sibling bounding box. Confirm five route paths have a running `route-flow` animation with delays `0s`, `-0.18s`, `-0.36s`, `-0.54s`, and `-0.72s`.

Emulate reduced motion and confirm every route path reports no running animation and island hover/focus transform remains disabled. At 390×844, confirm the art map stays hidden and `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.

- [ ] **Step 9: Run the final verification gate**

Stop only the development server started for browser QA, then run:

```powershell
npm test
npm run lint
npm run build
git diff --check
```

Expected: all commands exit 0.

- [ ] **Step 10: Offer Git completion options**

Because the work is being performed directly on `main` with pre-existing uncommitted changes, do not stage implementation files automatically. Present the user with commit, branch/PR, keep-uncommitted, and discard options after verification.

Checkpoint: five route segments flow with staggered timing, island feedback is stronger and natural, reduced motion is static, responsive behavior is unchanged, and all verification is green.
