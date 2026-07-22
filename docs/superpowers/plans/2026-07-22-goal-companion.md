# Goal Companion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an optional fixed `ava.png` mascot that keeps the current Lab or Final Project title, objective, and security concept visible while learners code.

**Architecture:** A small pure storage module owns the one persisted collapsed boolean. A focused React component renders either the expanded speech bubble or collapsed avatar and always derives mission content from its current `challenge` prop; the shared `ChallengeWorkspace` mounts it for both Labs and the Final Project. Existing pixel styles provide theme-aware desktop and responsive fixed positioning without changing document flow.

**Tech Stack:** React 18, Vite 6, CSS, Node.js built-in test runner, React server rendering, existing Vite SSR test harness.

## Global Constraints

- Work directly on the existing `main` branch; do not create a branch or worktree.
- Keep the original goal inside `QuestLog` unchanged.
- Use the existing `src/imgs/ava.png`; do not add or generate another mascot asset.
- Show the companion only through the shared challenge workspace, covering normal Labs and the Final Project but not the map or glossary.
- Persist only the collapsed boolean under `secure-quest-goal-companion-collapsed`; never persist challenge content.
- Missing, malformed, or inaccessible storage defaults to the expanded state and must not break the Lab.
- Current title, objective, and concept must always come directly from the current `challenge` prop.
- Desktop placement is lower-left above the fixed footer; at widths up to `1000px`, placement is lower-right above the bottom navigation.
- The overlay may cover workspace content but must stay inside the viewport and must not create horizontal page overflow.
- Use existing semantic pixel theme variables so Day and Night modes remain readable.
- Do not change course wording, navigation, scoring, progress, editor/compiler behavior, or the existing `QuestLog`.
- Preserve unrelated working-tree changes, especially `SKILL.md` and `src/imgs/SClogo1.png`; never stage them.

---

### Task 1: Persist the collapsed preference safely

**Files:**
- Create: `src/goal-companion.js`
- Create: `tests/goal-companion-state.test.js`

**Interfaces:**
- Consumes: an optional Storage-compatible object with `getItem(key)` and `setItem(key, value)`.
- Produces: `GOAL_COMPANION_KEY`, `readGoalCompanionCollapsed(storage?) -> boolean`, and `writeGoalCompanionCollapsed(collapsed, storage?) -> boolean` for Task 2.

- [ ] **Step 1: Write the failing storage tests**

Create `tests/goal-companion-state.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GOAL_COMPANION_KEY,
  readGoalCompanionCollapsed,
  writeGoalCompanionCollapsed,
} from '../src/goal-companion.js'

function createStorage(initialValue = null) {
  let value = initialValue
  return {
    getItem(key) {
      assert.equal(key, GOAL_COMPANION_KEY)
      return value
    },
    setItem(key, nextValue) {
      assert.equal(key, GOAL_COMPANION_KEY)
      value = nextValue
    },
    value() {
      return value
    },
  }
}

test('reads only the exact collapsed value and otherwise defaults expanded', () => {
  assert.equal(readGoalCompanionCollapsed(createStorage('true')), true)
  assert.equal(readGoalCompanionCollapsed(createStorage('false')), false)
  assert.equal(readGoalCompanionCollapsed(createStorage(null)), false)
  assert.equal(readGoalCompanionCollapsed(createStorage('1')), false)
  assert.equal(readGoalCompanionCollapsed(createStorage('{bad json')), false)
})

test('writes only boolean collapsed preferences', () => {
  const storage = createStorage()

  assert.equal(writeGoalCompanionCollapsed(true, storage), true)
  assert.equal(storage.value(), 'true')
  assert.equal(writeGoalCompanionCollapsed(false, storage), true)
  assert.equal(storage.value(), 'false')
  assert.equal(writeGoalCompanionCollapsed('true', storage), false)
  assert.equal(storage.value(), 'false')
})

test('survives missing or inaccessible storage', () => {
  const blockedStorage = {
    getItem() {
      throw new Error('blocked')
    },
    setItem() {
      throw new Error('blocked')
    },
  }

  assert.equal(readGoalCompanionCollapsed(null), false)
  assert.equal(readGoalCompanionCollapsed(blockedStorage), false)
  assert.equal(writeGoalCompanionCollapsed(true, null), false)
  assert.equal(writeGoalCompanionCollapsed(true, blockedStorage), false)
})
```

- [ ] **Step 2: Run the focused test and verify the missing module failure**

Run:

```powershell
npm test -- --test-name-pattern="collapsed|storage"
```

Expected: FAIL because `src/goal-companion.js` does not exist.

- [ ] **Step 3: Implement the minimal guarded storage module**

Create `src/goal-companion.js`:

```js
export const GOAL_COMPANION_KEY = 'secure-quest-goal-companion-collapsed'

function resolveStorage(storage) {
  return storage === undefined ? globalThis.localStorage : storage
}

export function readGoalCompanionCollapsed(storage) {
  try {
    const target = resolveStorage(storage)
    if (!target || typeof target.getItem !== 'function') return false
    return target.getItem(GOAL_COMPANION_KEY) === 'true'
  } catch {
    return false
  }
}

export function writeGoalCompanionCollapsed(collapsed, storage) {
  if (typeof collapsed !== 'boolean') return false

  try {
    const target = resolveStorage(storage)
    if (!target || typeof target.setItem !== 'function') return false
    target.setItem(GOAL_COMPANION_KEY, String(collapsed))
    return true
  } catch {
    return false
  }
}
```

- [ ] **Step 4: Run the focused test and verify it passes**

Run:

```powershell
node --test tests/goal-companion-state.test.js
```

Expected: 3 tests PASS and 0 tests FAIL.

- [ ] **Step 5: Commit the storage contract**

```powershell
git add -- src/goal-companion.js tests/goal-companion-state.test.js
git commit -m "feat: persist goal companion preference"
```

Before committing, run `git status --short` and confirm `SKILL.md` and `src/imgs/SClogo1.png` are not staged.

---

### Task 2: Build the accessible mascot and speech bubble

**Files:**
- Create: `src/components/game/GoalCompanion.jsx`
- Create: `tests/goal-companion.test.js`

**Interfaces:**
- Consumes: Task 1's `readGoalCompanionCollapsed(storage?)` and `writeGoalCompanionCollapsed(collapsed, storage?)`; a `challenge` object containing optional `id`, `title`, `objective`, and `concept`; optional injected `storage` for deterministic tests.
- Produces: default `GoalCompanion({ challenge, storage? })` and pure named `GoalCompanionView({ challenge, collapsed, onClose, onOpen })` for behavioral rendering tests.

- [ ] **Step 1: Write failing rendering and interaction-contract tests**

Create `tests/goal-companion.test.js`:

```js
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { findHostElements } from './react-elements.js'

let server
let GoalCompanion
let GoalCompanionView

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  ;({ default: GoalCompanion, GoalCompanionView } = await server.ssrLoadModule('/src/components/game/GoalCompanion.jsx'))
})

after(async () => server?.close())

const firstChallenge = {
  id: '1-1',
  title: 'Render Safe Text',
  objective: 'คืนข้อความโดยไม่ execute HTML',
  concept: 'Treat input as data',
}

const nextChallenge = {
  id: '2-1',
  title: 'Generic Login Response',
  objective: 'ใช้ข้อความล้มเหลวแบบเดียวกัน',
  concept: 'Generic authentication response',
}

function createStorage(value) {
  return {
    getItem() {
      return value
    },
    setItem() {},
  }
}

test('renders the current mission title, objective, concept, and existing mascot', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanion, {
    challenge: firstChallenge,
    storage: createStorage('false'),
  }))

  assert.match(html, /ภารกิจปัจจุบัน/)
  assert.match(html, /Render Safe Text/)
  assert.match(html, /คืนข้อความโดยไม่ execute HTML/)
  assert.match(html, /Treat input as data/)
  assert.match(html, /ava\.png/)
  assert.match(html, /aria-label="ปิดผู้ช่วยเป้าหมาย"/)
})

test('initializes collapsed from storage and leaves a labeled mascot button', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanion, {
    challenge: firstChallenge,
    storage: createStorage('true'),
  }))

  assert.match(html, /goal-companion--collapsed/)
  assert.match(html, /aria-label="เปิดผู้ช่วยเป้าหมาย"/)
  assert.match(html, /ava\.png/)
  assert.doesNotMatch(html, /คืนข้อความโดยไม่ execute HTML/)
})

test('wires native buttons to close and reopen the companion', () => {
  const actions = []
  const expanded = React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose: () => actions.push('close'),
    onOpen: () => actions.push('open'),
  })
  const closeButton = findHostElements(expanded, (element) =>
    element.type === 'button' && element.props['aria-label'] === 'ปิดผู้ช่วยเป้าหมาย',
  ).at(0)
  closeButton.props.onClick()

  const collapsed = React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: true,
    onClose: () => actions.push('close'),
    onOpen: () => actions.push('open'),
  })
  const openButton = findHostElements(collapsed, (element) =>
    element.type === 'button' && element.props['aria-label'] === 'เปิดผู้ช่วยเป้าหมาย',
  ).at(0)
  openButton.props.onClick()

  assert.deepEqual(actions, ['close', 'open'])
})

test('renders newly supplied challenge content without retaining the old mission', () => {
  const firstHtml = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))
  const nextHtml = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: nextChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))

  assert.match(firstHtml, /Render Safe Text/)
  assert.match(nextHtml, /Generic Login Response/)
  assert.match(nextHtml, /Generic authentication response/)
  assert.doesNotMatch(nextHtml, /Render Safe Text/)
})

test('omits missing mission sections instead of rendering empty labels', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: { id: 'missing', title: 'Minimal mission' },
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))

  assert.match(html, /Minimal mission/)
  assert.doesNotMatch(html, />เป้าหมาย</)
  assert.doesNotMatch(html, />แนวคิด Security</)
  assert.doesNotMatch(html, /undefined/)
})
```

- [ ] **Step 2: Run the focused test and verify the missing component failure**

Run:

```powershell
node --test tests/goal-companion.test.js
```

Expected: FAIL because `src/components/game/GoalCompanion.jsx` does not exist.

- [ ] **Step 3: Implement the component and pure view**

Create `src/components/game/GoalCompanion.jsx`:

```jsx
import { useState } from 'react'
import ava from '../../imgs/ava.png'
import {
  readGoalCompanionCollapsed,
  writeGoalCompanionCollapsed,
} from '../../goal-companion'

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function GoalCompanionView({ challenge = {}, collapsed, onClose, onOpen }) {
  const title = cleanText(challenge.title)
  const objective = cleanText(challenge.objective)
  const concept = cleanText(challenge.concept)
  const headingId = title ? `goal-companion-title-${challenge.id ?? 'current'}` : undefined

  if (collapsed) {
    return (
      <aside className="goal-companion goal-companion--collapsed">
        <button className="goal-companion-avatar-button" type="button" onClick={onOpen} aria-label="เปิดผู้ช่วยเป้าหมาย">
          <img src={ava} alt="" aria-hidden="true" />
        </button>
      </aside>
    )
  }

  return (
    <aside className="goal-companion">
      <img className="goal-companion-avatar" src={ava} alt="" aria-hidden="true" />
      <div
        className="goal-companion-bubble"
        role="note"
        aria-labelledby={headingId}
        aria-label={headingId ? undefined : 'ผู้ช่วยเป้าหมายปัจจุบัน'}
      >
        <header className="goal-companion-bubble-header">
          <span>ภารกิจปัจจุบัน</span>
          <button type="button" onClick={onClose} aria-label="ปิดผู้ช่วยเป้าหมาย">×</button>
        </header>
        {title && <h2 id={headingId}>{title}</h2>}
        {objective && <section><strong>เป้าหมาย</strong><p>{objective}</p></section>}
        {concept && <section><strong>แนวคิด Security</strong><p>{concept}</p></section>}
      </div>
    </aside>
  )
}

export default function GoalCompanion({ challenge, storage }) {
  const [collapsed, setCollapsed] = useState(() => readGoalCompanionCollapsed(storage))

  function updateCollapsed(nextCollapsed) {
    setCollapsed(nextCollapsed)
    writeGoalCompanionCollapsed(nextCollapsed, storage)
  }

  return (
    <GoalCompanionView
      challenge={challenge}
      collapsed={collapsed}
      onClose={() => updateCollapsed(true)}
      onOpen={() => updateCollapsed(false)}
    />
  )
}
```

- [ ] **Step 4: Run the component and storage tests**

Run:

```powershell
node --test tests/goal-companion-state.test.js tests/goal-companion.test.js
```

Expected: 8 tests PASS and 0 tests FAIL.

- [ ] **Step 5: Lint the new JavaScript and JSX**

Run:

```powershell
npx eslint src/goal-companion.js src/components/game/GoalCompanion.jsx tests/goal-companion-state.test.js tests/goal-companion.test.js
```

Expected: exit code 0 with no lint errors.

- [ ] **Step 6: Commit the accessible companion behavior**

```powershell
git add -- src/components/game/GoalCompanion.jsx tests/goal-companion.test.js
git commit -m "feat: add goal companion controls"
```

Confirm only the two Task 2 files are staged for this commit.

---

### Task 3: Mount and position the companion across Lab and Final Project

**Files:**
- Modify: `src/App.jsx: import block and ChallengeWorkspace return`
- Modify: `src/styles/pixel-lab.css: append base Goal Companion styles`
- Modify: `src/styles/pixel-responsive.css: append the <=1000px and <=720px Goal Companion rules`
- Modify: `tests/goal-companion.test.js: add shared-workspace integration contract`
- Modify: `tests/pixel-ui.test.js: add fixed and responsive CSS contracts`

**Interfaces:**
- Consumes: Task 2's default `GoalCompanion({ challenge })`.
- Produces: one companion instance inside the shared `ChallengeWorkspace`; `.goal-companion`, `.goal-companion-bubble`, `.goal-companion-avatar`, and `.goal-companion-avatar-button` style contracts.

- [ ] **Step 1: Add failing integration and CSS-contract tests**

At the top of `tests/goal-companion.test.js`, add:

```js
import { readFileSync } from 'node:fs'
```

Append to `tests/goal-companion.test.js`:

```js
test('mounts the current challenge companion in the shared workspace', () => {
  const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')

  assert.match(appSource, /import GoalCompanion from ['"]\.\/components\/game\/GoalCompanion['"]/)
  assert.match(appSource, /<GoalCompanion challenge=\{challenge\}\s*\/>/)
  assert.equal((appSource.match(/<GoalCompanion challenge=\{challenge\}\s*\/>/g) ?? []).length, 1)
})
```

Append to `tests/pixel-ui.test.js`:

```js
test('keeps the goal companion fixed, bounded, and above workspace content', () => {
  const companionRule = lab.match(/\.goal-companion\s*\{([^}]*)\}/)?.[1] ?? ''
  const bubbleRule = lab.match(/\.goal-companion-bubble\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(companionRule, /position:\s*fixed/)
  assert.match(companionRule, /left:\s*14px/)
  assert.match(companionRule, /bottom:\s*42px/)
  assert.match(companionRule, /z-index:\s*35/)
  assert.match(bubbleRule, /max-height:\s*min\(48vh,\s*360px\)/)
  assert.match(bubbleRule, /overflow-y:\s*auto/)
  assert.match(bubbleRule, /background:\s*var\(--pixel-elevated\)/)
  assert.match(lab, /\.goal-companion-bubble::before/)
  assert.match(lab, /\.goal-companion--collapsed\s*\{[^}]*width:\s*auto/)
})

test('moves the goal companion above the mobile bottom navigation', () => {
  assert.match(responsive, /@media\s*\(max-width:\s*1000px\)[\s\S]*?\.goal-companion\s*\{[^}]*right:\s*16px;[^}]*bottom:\s*112px;[^}]*left:\s*auto;[^}]*flex-direction:\s*row-reverse/)
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion\s*\{[^}]*width:\s*min\(390px,\s*calc\(100vw\s*-\s*28px\)\)/)
  assert.match(responsive, /\.goal-companion-bubble::before\s*\{[^}]*right:\s*-12px;[^}]*left:\s*auto/)
})
```

- [ ] **Step 2: Run focused tests and verify they fail on missing integration/styles**

Run:

```powershell
node --test tests/goal-companion.test.js tests/pixel-ui.test.js
```

Expected: FAIL because `App.jsx` does not mount `GoalCompanion` and no `.goal-companion` CSS exists.

- [ ] **Step 3: Mount the companion once in the shared workspace**

Add this import with the other game component imports in `src/App.jsx`:

```jsx
import GoalCompanion from './components/game/GoalCompanion'
```

Inside `ChallengeWorkspace`, place the companion after `LearningTools` and before the closing workspace `</div>`:

```jsx
      <LearningTools challenge={challenge} hintIndex={hintIndex} solutionOpen={solutionOpen} onNextHint={showNextHint} onToggleSolution={() => setSolutionOpen((open) => !open)} onApplySolution={() => { setCode(challenge.solution); setResult(null) }} />
      <GoalCompanion challenge={challenge} />
```

Do not add separate instances to `LabPage` or `ProjectPage`; their shared `ChallengeWorkspace` already supplies the current normal challenge or `finalProject`.

- [ ] **Step 4: Add theme-aware fixed desktop styling**

Append to `src/styles/pixel-lab.css`:

```css
.goal-companion {
  position: fixed;
  z-index: 35;
  bottom: 42px;
  left: 14px;
  display: flex;
  align-items: flex-end;
  gap: 10px;
  width: min(420px, calc(100vw - 28px));
  pointer-events: none;
}
.goal-companion > * { pointer-events: auto; }
.goal-companion--collapsed { width: auto; }
.goal-companion-avatar {
  flex: 0 0 auto;
  width: 82px;
  height: 82px;
  object-fit: contain;
  image-rendering: pixelated;
  filter: drop-shadow(4px 4px 0 var(--pixel-shadow));
}
.goal-companion-avatar-button {
  display: grid;
  place-items: center;
  width: 66px;
  height: 66px;
  padding: 4px;
  border: 2px solid var(--pixel-border);
  color: var(--pixel-ink);
  background: var(--pixel-elevated);
  box-shadow: 4px 4px 0 var(--pixel-shadow);
}
.goal-companion-avatar-button img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  image-rendering: pixelated;
}
.goal-companion-bubble {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  max-width: 328px;
  max-height: min(48vh, 360px);
  padding: 14px;
  overflow-y: auto;
  border: 3px solid var(--pixel-border);
  color: var(--pixel-ink);
  background: var(--pixel-elevated);
  box-shadow: 5px 5px 0 var(--pixel-shadow);
}
.goal-companion-bubble::before {
  position: absolute;
  bottom: 18px;
  left: -12px;
  width: 18px;
  height: 18px;
  border-bottom: 3px solid var(--pixel-border);
  border-left: 3px solid var(--pixel-border);
  background: var(--pixel-elevated);
  content: "";
  transform: rotate(45deg);
}
.goal-companion-bubble-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: var(--pixel-accent-strong);
  font-family: var(--pixel-font);
  font-size: 13px;
  letter-spacing: .04em;
}
.goal-companion-bubble-header button {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 2px solid var(--pixel-border);
  color: var(--pixel-ink);
  background: var(--pixel-surface);
  box-shadow: 2px 2px 0 var(--pixel-shadow);
  font-size: 22px;
  line-height: 1;
}
.goal-companion-bubble h2 {
  margin: 8px 0 10px;
  font-family: var(--pixel-font);
  font-size: 20px;
  line-height: 1.15;
}
.goal-companion-bubble section {
  padding-top: 9px;
  border-top: 2px solid var(--pixel-border);
}
.goal-companion-bubble section + section { margin-top: 9px; }
.goal-companion-bubble section strong {
  color: var(--pixel-accent-strong);
  font-family: var(--pixel-font);
  font-size: 14px;
}
.goal-companion-bubble p {
  margin: 4px 0 0;
  color: var(--pixel-ink);
  font-size: 15px;
  line-height: 1.45;
}
.goal-companion-avatar-button:active,
.goal-companion-bubble-header button:active {
  transform: translate(2px, 2px);
  box-shadow: none;
}
```

- [ ] **Step 5: Add responsive inward-opening placement**

Append to `src/styles/pixel-responsive.css`:

```css
@media (max-width: 1000px) {
  .goal-companion {
    right: 16px;
    bottom: 112px;
    left: auto;
    flex-direction: row-reverse;
    width: min(420px, calc(100vw - 32px));
  }
  .goal-companion--collapsed { width: auto; }
  .goal-companion-bubble::before {
    right: -12px;
    left: auto;
    border: 0;
    border-top: 3px solid var(--pixel-border);
    border-right: 3px solid var(--pixel-border);
  }
}

@media (max-width: 720px) {
  .goal-companion { width: min(390px, calc(100vw - 28px)); }
  .goal-companion--collapsed { width: auto; }
  .goal-companion-avatar { width: 60px; height: 60px; }
  .goal-companion-avatar-button { width: 58px; height: 58px; }
  .goal-companion-bubble {
    max-height: min(45vh, 320px);
    padding: 12px;
  }
  .goal-companion-bubble h2 { font-size: 18px; }
  .goal-companion-bubble p { font-size: 14px; }
}
```

- [ ] **Step 6: Run focused integration, component, state, and CSS tests**

Run:

```powershell
node --test tests/goal-companion-state.test.js tests/goal-companion.test.js tests/pixel-ui.test.js
```

Expected: all focused tests PASS and 0 tests FAIL.

- [ ] **Step 7: Run the complete automated verification suite**

Run each command separately:

```powershell
npm test
npm run lint
npm run build
```

Expected:

- `npm test`: all tests PASS and 0 tests FAIL.
- `npm run lint`: exit code 0 with no ESLint errors.
- `npm run build`: exit code 0 and Vite writes the production bundle to `dist/`.

- [ ] **Step 8: Verify the approved user experience in the browser**

Run:

```powershell
npm run dev
```

Check all of the following before stopping the server:

1. Open a normal Lab at desktop width. Confirm the companion is lower-left above the footer and stays fixed while scrolling from Quest Log to the editor.
2. Confirm the open bubble shows the current title, objective, and security concept and the original `QuestLog` remains unchanged.
3. Close the bubble, refresh, and confirm only the small avatar remains. Reopen it with mouse and keyboard.
4. Change exercises and Labs in both expanded and collapsed states. Confirm reopening always shows the new challenge and never the previous one.
5. Enter the unlocked Final Project and confirm its title, objective, and concept appear.
6. Toggle Day/Night Mode and confirm readable text, borders, buttons, shadow, and visible keyboard focus.
7. Test widths `1000px`, `720px`, and `390px`. Confirm the companion moves lower-right above the bottom navigation, opens inward, scrolls internally when needed, and introduces no horizontal overflow.
8. Confirm the system header, footer, bottom navigation, editor controls, and compiler remain usable.

Expected: every check passes without console errors or layout overflow.

- [ ] **Step 9: Commit the shared integration and responsive design**

```powershell
git add -- src/App.jsx src/styles/pixel-lab.css src/styles/pixel-responsive.css tests/goal-companion.test.js tests/pixel-ui.test.js
git commit -m "feat: show current goal companion in challenges"
```

Run `git status --short` before committing and verify only Task 3 files are staged; leave `SKILL.md` and `src/imgs/SClogo1.png` untouched and unstaged.
