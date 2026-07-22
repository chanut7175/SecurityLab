# Fixed Guide Button and Full-screen Accordion Modal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the tall inline Quest Guide with an always-available fixed GUIDE button that opens a full-screen, accessible accordion modal without disturbing the learner's editor state.

**Architecture:** `ChallengeWorkspace` supplies the current challenge and immutable `courseGuides` entry to a stateful `GuideLauncher`. The launcher preserves open accordion rows for the current challenge, while `GuideModal` renders through a body portal and owns dialog-only focus, Escape, backdrop, scroll-lock, and inert-background behavior. Pure utilities in `src/guide-modal.js` make the state and DOM lifecycle testable without adding a testing dependency.

**Tech Stack:** React 18, React DOM portal, JavaScript, Vite, CSS, Node test runner, ESLint

## Global Constraints

- Work inline on the existing `main` branch; do not create a branch or worktree.
- Use the existing `courseGuides` data without rewriting or shortening teaching content.
- The normal Lab flow becomes Quest Log → Syntax Lens → Code Battle → feedback/tools; the Guide no longer consumes document height.
- Desktop uses a fixed right-center visible `GUIDE` button; widths up to 1000px use a compact top-right control below the system bar.
- The modal sits above the system bar, sidebar, bottom navigation, Goal Companion, and launcher.
- The first accordion item starts open, other items start closed, and multiple items may remain open.
- Expanded rows survive close/reopen for the same challenge and reset to the first row when `challenge.id` changes.
- Modal state is not persisted to localStorage and never changes code, runner results, hints, solution visibility, XP, or completion.
- Preserve Light/Night themes, reduced-motion behavior, keyboard access, and the 390×844 no-horizontal-overflow contract.
- Do not stage or modify unrelated `SKILL.md` or `src/imgs/SClogo1.png` changes.

---

### Task 1: Testable Guide State and Dialog Environment Utilities

**Files:**
- Create: `src/guide-modal.js`
- Create: `tests/guide-modal-state.test.js`

**Interfaces:**
- Consumes: a guide object shaped as `{ beforeYouCode, steps }`, expanded step ID iterables, DOM-like `document` and dialog objects, and keyboard-event-like objects.
- Produces: `isCompleteGuide(guide)`, `getDefaultExpandedStepIds(guide)`, `toggleExpandedStepIds(current, stepId)`, `lockGuideEnvironment(documentLike)`, and `trapGuideFocus(event, dialog)`.

- [ ] **Step 1: Write failing state and environment tests**

Create `tests/guide-modal-state.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getDefaultExpandedStepIds,
  isCompleteGuide,
  lockGuideEnvironment,
  toggleExpandedStepIds,
  trapGuideFocus,
} from '../src/guide-modal.js'

const guide = {
  beforeYouCode: { input: 'in', output: 'out', example: 'example' },
  steps: [{ title: 'First' }, { title: 'Second' }],
}

test('validates complete guide data and defaults only the first step open', () => {
  assert.equal(isCompleteGuide(guide), true)
  assert.equal(isCompleteGuide({ steps: [] }), false)
  assert.deepEqual([...getDefaultExpandedStepIds(guide)], ['guide-step-0'])
  assert.deepEqual([...getDefaultExpandedStepIds(undefined)], [])
})

test('toggles step IDs without mutating the previous Set', () => {
  const initial = new Set(['guide-step-0'])
  const expanded = toggleExpandedStepIds(initial, 'guide-step-1')
  const collapsed = toggleExpandedStepIds(expanded, 'guide-step-0')

  assert.deepEqual([...initial], ['guide-step-0'])
  assert.deepEqual([...expanded], ['guide-step-0', 'guide-step-1'])
  assert.deepEqual([...collapsed], ['guide-step-1'])
})

test('locks body scrolling and background interaction then restores exact values', () => {
  const shell = { inert: false }
  const documentLike = {
    body: { style: { overflow: 'auto' } },
    querySelector(selector) {
      assert.equal(selector, '.game-shell')
      return shell
    },
  }

  const restore = lockGuideEnvironment(documentLike)
  assert.equal(documentLike.body.style.overflow, 'hidden')
  assert.equal(shell.inert, true)
  restore()
  assert.equal(documentLike.body.style.overflow, 'auto')
  assert.equal(shell.inert, false)
})

test('wraps Tab and Shift+Tab inside the dialog', () => {
  const focused = []
  const first = { focus: () => focused.push('first') }
  const middle = { focus: () => focused.push('middle') }
  const last = { focus: () => focused.push('last') }
  const dialog = {
    ownerDocument: { activeElement: last },
    querySelectorAll: () => [first, middle, last],
  }
  let prevented = 0

  assert.equal(trapGuideFocus({ key: 'Tab', shiftKey: false, preventDefault: () => { prevented += 1 } }, dialog), true)
  dialog.ownerDocument.activeElement = first
  assert.equal(trapGuideFocus({ key: 'Tab', shiftKey: true, preventDefault: () => { prevented += 1 } }, dialog), true)
  assert.deepEqual(focused, ['first', 'last'])
  assert.equal(prevented, 2)
  assert.equal(trapGuideFocus({ key: 'Escape' }, dialog), false)
})
```

- [ ] **Step 2: Run the utility test and verify RED**

Run:

```powershell
node tests/guide-modal-state.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/guide-modal.js`.

- [ ] **Step 3: Implement the pure utilities**

Create `src/guide-modal.js`:

```js
const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  '[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export function isCompleteGuide(guide) {
  return Boolean(guide?.beforeYouCode && Array.isArray(guide.steps) && guide.steps.length)
}

export function getDefaultExpandedStepIds(guide) {
  return new Set(isCompleteGuide(guide) ? ['guide-step-0'] : [])
}

export function toggleExpandedStepIds(current, stepId) {
  const next = new Set(current)
  if (next.has(stepId)) next.delete(stepId)
  else next.add(stepId)
  return next
}

export function lockGuideEnvironment(documentLike) {
  const body = documentLike?.body
  const shell = documentLike?.querySelector?.('.game-shell')
  const previousOverflow = body?.style?.overflow ?? ''
  const previousInert = Boolean(shell?.inert)

  if (body?.style) body.style.overflow = 'hidden'
  if (shell) shell.inert = true

  return function restoreGuideEnvironment() {
    if (body?.style) body.style.overflow = previousOverflow
    if (shell) shell.inert = previousInert
  }
}

export function trapGuideFocus(event, dialog) {
  if (event.key !== 'Tab') return false
  const focusable = Array.from(dialog?.querySelectorAll?.(FOCUSABLE_SELECTOR) ?? [])
  if (!focusable.length) return false

  const first = focusable[0]
  const last = focusable.at(-1)
  const active = dialog.ownerDocument?.activeElement
  const shouldWrapBackward = event.shiftKey && active === first
  const shouldWrapForward = !event.shiftKey && active === last

  if (!shouldWrapBackward && !shouldWrapForward) return false
  event.preventDefault()
  ;(shouldWrapBackward ? last : first).focus()
  return true
}
```

- [ ] **Step 4: Run the utility test and verify GREEN**

Run:

```powershell
node tests/guide-modal-state.test.js
```

Expected: 4 tests PASS, 0 FAIL.

- [ ] **Step 5: Commit Task 1**

```powershell
git add -- src/guide-modal.js tests/guide-modal-state.test.js
git commit -m "feat: add guide modal state utilities"
```

---

### Task 2: Accessible Modal, Accordion, Launcher, and Workspace Integration

**Files:**
- Create: `src/components/game/GuideModal.jsx`
- Create: `src/components/game/GuideLauncher.jsx`
- Create: `tests/guide-modal.test.js`
- Create: `tests/guide-modal-integration.test.js`
- Modify: `src/App.jsx:1-75`

**Interfaces:**
- Consumes: Task 1 utilities, `challenge: { id, title }`, and `guide: { mode, beforeYouCode, steps }`.
- Produces: `GuideModal({ challenge, guide, expandedStepIds, onToggleStep, onClose })`, `GuideModalView(...)`, `GuideAccordionItem(...)`, `GuideLauncher({ challenge, guide })`, and `GuideLauncherView(...)`.

- [ ] **Step 1: Write failing modal render and interaction tests**

Create `tests/guide-modal.test.js`:

```js
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { findHostElements } from './react-elements.js'

let server
let GuideModalView
let GuideLauncherView

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  ;({ GuideModalView } = await server.ssrLoadModule('/src/components/game/GuideModal.jsx'))
  ;({ GuideLauncherView } = await server.ssrLoadModule('/src/components/game/GuideLauncher.jsx'))
})

after(async () => server?.close())

const challenge = { id: '1-1', title: 'Render Safe Text' }
const guide = {
  mode: 'practice',
  beforeYouCode: { input: 'รับ input', output: 'คืน string', example: '<b>Hello</b>' },
  steps: [
    { title: 'อ่าน input', instruction: 'อ่าน parameter', syntax: 'function safe(input)', why: 'รู้จุดรับข้อมูล', checkpoint: 'เห็น input' },
    { title: 'คืนข้อความ', instruction: 'ใช้ String', syntax: 'return String(input)', why: 'ไม่ execute', checkpoint: 'ได้ string' },
  ],
}

test('renders a labelled modal with before-you-code content and the first step open', () => {
  const html = renderToStaticMarkup(React.createElement(GuideModalView, {
    challenge,
    guide,
    expandedStepIds: new Set(['guide-step-0']),
    onToggleStep() {},
    onClose() {},
  }))

  assert.match(html, /role="dialog"/)
  assert.match(html, /aria-modal="true"/)
  assert.match(html, /Render Safe Text/)
  assert.match(html, /รับ input/)
  assert.match(html, /คืน string/)
  assert.match(html, /aria-expanded="true"/)
  assert.match(html, /อ่าน parameter/)
  assert.match(html, /aria-expanded="false"/)
  assert.doesNotMatch(html, /ใช้ String/)
})

test('wires close, backdrop, and independent accordion actions', () => {
  const actions = []
  const view = React.createElement(GuideModalView, {
    challenge,
    guide,
    expandedStepIds: new Set(['guide-step-0']),
    onToggleStep: (id) => actions.push(id),
    onClose: () => actions.push('close'),
  })
  const buttons = findHostElements(view, (element) => element.type === 'button')
  buttons.find((button) => button.props['aria-label'] === 'ปิดคู่มือภารกิจ').props.onClick()
  buttons.find((button) => button.props['aria-controls']?.endsWith('guide-step-1-panel')).props.onClick()

  const backdrop = findHostElements(view, (element) => element.props.className === 'guide-modal-backdrop').at(0)
  const marker = {}
  backdrop.props.onClick({ target: marker, currentTarget: marker })
  backdrop.props.onClick({ target: {}, currentTarget: marker })

  assert.deepEqual(actions, ['close', 'guide-step-1', 'close'])
})

test('renders the launcher closed or open and provides a missing-guide warning', () => {
  const closed = renderToStaticMarkup(React.createElement(GuideLauncherView, {
    challenge,
    guide,
    open: false,
    expandedStepIds: new Set(['guide-step-0']),
    onOpen() {},
    onClose() {},
    onToggleStep() {},
  }))
  const missing = renderToStaticMarkup(React.createElement(GuideModalView, {
    challenge,
    expandedStepIds: new Set(),
    onToggleStep() {},
    onClose() {},
  }))

  assert.match(closed, /เปิดคู่มือภารกิจ/)
  assert.doesNotMatch(closed, /role="dialog"/)
  assert.match(missing, /role="alert"/)
  assert.match(missing, /ไกด์ของข้อนี้ยังไม่สมบูรณ์/)
  assert.doesNotMatch(missing, /guide-accordion-trigger/)
})
```

Create `tests/guide-modal-integration.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const launcher = readFileSync(new URL('../src/components/game/GuideLauncher.jsx', import.meta.url), 'utf8')
const modal = readFileSync(new URL('../src/components/game/GuideModal.jsx', import.meta.url), 'utf8')

test('replaces the inline learning guide with one shared fixed launcher', () => {
  assert.doesNotMatch(app, /import LearningGuide/)
  assert.doesNotMatch(app, /<LearningGuide/)
  assert.match(app, /import GuideLauncher from ['"]\.\/components\/game\/GuideLauncher['"]/)
  assert.equal((app.match(/<GuideLauncher challenge=\{challenge\} guide=\{courseGuides\[challenge\.id\]\}\s*\/>/g) ?? []).length, 1)
  assert.ok(app.indexOf('<section className="syntax-lens"') < app.indexOf('<GuideLauncher'))
})

test('preserves accordion state across close and resets it for a new challenge', () => {
  assert.match(launcher, /useState\(\(\) => getDefaultExpandedStepIds\(guide\)\)/)
  assert.match(launcher, /setExpandedStepIds\(getDefaultExpandedStepIds\(guide\)\)/)
  assert.match(launcher, /\[challenge\.id, guide\]/)
  assert.match(launcher, /toggleExpandedStepIds\(current, stepId\)/)
})

test('implements portal layering, Escape, focus trapping, and environment cleanup', () => {
  assert.match(modal, /createPortal/)
  assert.match(modal, /event\.key === 'Escape'/)
  assert.match(modal, /trapGuideFocus\(event, dialogRef\.current\)/)
  assert.match(modal, /lockGuideEnvironment\(document\)/)
  assert.match(modal, /return restoreEnvironment/)
})
```

- [ ] **Step 2: Run modal tests and verify RED**

Run:

```powershell
node tests/guide-modal.test.js
node tests/guide-modal-integration.test.js
```

Expected: both commands FAIL because the Guide components and App integration do not exist.

- [ ] **Step 3: Implement the modal and accordion view**

Create `src/components/game/GuideModal.jsx` with these complete responsibilities and exports:

```jsx
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { isCompleteGuide, lockGuideEnvironment, trapGuideFocus } from '../../guide-modal'

export function GuideAccordionItem({ challengeId, item, index, expanded, onToggle }) {
  const stepId = `guide-step-${index}`
  const triggerId = `guide-${challengeId}-${stepId}-trigger`
  const panelId = `guide-${challengeId}-${stepId}-panel`
  return (
    <li className={'guide-accordion-item ' + (expanded ? 'is-expanded' : '')}>
      <button className="guide-accordion-trigger" id={triggerId} type="button" aria-expanded={expanded} aria-controls={panelId} onClick={() => onToggle(stepId)}>
        <span className="guide-accordion-number" aria-hidden="true">{index + 1}</span>
        <span className="guide-accordion-title">{item.title}</span>
        <code className="guide-accordion-preview">{item.syntax}</code>
        <span className="guide-accordion-indicator" aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      {expanded && (
        <div className="guide-accordion-panel" id={panelId} role="region" aria-labelledby={triggerId}>
          <div className="guide-accordion-copy">
            <p>{item.instruction}</p>
            <div className="guide-reason"><strong>ทำไมต้องทำ</strong><p>{item.why}</p></div>
            <div className="guide-checkpoint"><strong>เช็กตัวเอง</strong><p>{item.checkpoint}</p></div>
          </div>
          <pre className="guide-modal-syntax"><code>{item.syntax}</code></pre>
        </div>
      )}
    </li>
  )
}

export function GuideModalView({ challenge, guide, expandedStepIds, onToggleStep, onClose, dialogRef, closeButtonRef }) {
  const headingId = `guide-modal-${challenge.id}-heading`
  const complete = isCompleteGuide(guide)
  return (
    <div className="guide-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="guide-modal" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={headingId}>
        <header className="guide-modal-header">
          <div><span>{complete && guide.mode === 'walkthrough' ? 'ดูตัวอย่างไปทีละบรรทัด' : 'คู่มือภารกิจ'}</span><h2 id={headingId}>{challenge.title}</h2>{complete && <small>{guide.steps.length} ขั้น</small>}</div>
          <button ref={closeButtonRef} className="guide-modal-close pixel-button" type="button" aria-label="ปิดคู่มือภารกิจ" onClick={onClose}>×</button>
        </header>
        <div className="guide-modal-body">
          {!complete ? (
            <div className="guide-warning" role="alert"><span aria-hidden="true">🧭</span><div><strong>ไกด์ของข้อนี้ยังไม่สมบูรณ์</strong><p>คุณยังใช้ Editor, Test Results, Hint และเฉลยได้ตามปกติ</p></div></div>
          ) : (
            <>
              <section className="guide-modal-before-code" aria-labelledby={`${headingId}-before`}>
                <h3 id={`${headingId}-before`}>เตรียมตัวก่อนเริ่ม</h3>
                <dl>
                  <div><dt>📥 Input ที่ได้รับ</dt><dd>{guide.beforeYouCode.input}</dd></div>
                  <div><dt>📤 Output ที่ต้องคืน</dt><dd>{guide.beforeYouCode.output}</dd></div>
                  <div><dt>🧪 ตัวอย่าง</dt><dd><code>{guide.beforeYouCode.example}</code></dd></div>
                </dl>
              </section>
              <section className="guide-modal-path" aria-labelledby={`${headingId}-path`}>
                <h3 id={`${headingId}-path`}>เส้นทางภารกิจ</h3>
                <ol>{guide.steps.map((item, index) => <GuideAccordionItem key={`${challenge.id}-${item.title}`} challengeId={challenge.id} item={item} index={index} expanded={expandedStepIds.has(`guide-step-${index}`)} onToggle={onToggleStep} />)}</ol>
              </section>
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default function GuideModal(props) {
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)
  useEffect(() => {
    const restoreEnvironment = lockGuideEnvironment(document)
    closeButtonRef.current?.focus()
    function handleKeyDown(event) {
      if (event.key === 'Escape') props.onClose()
      else trapGuideFocus(event, dialogRef.current)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      return restoreEnvironment()
    }
  }, [props.onClose])
  return createPortal(<GuideModalView {...props} dialogRef={dialogRef} closeButtonRef={closeButtonRef} />, document.body)
}
```

- [ ] **Step 4: Implement the fixed launcher and challenge reset behavior**

Create `src/components/game/GuideLauncher.jsx`:

```jsx
import { useCallback, useEffect, useRef, useState } from 'react'
import { getDefaultExpandedStepIds, toggleExpandedStepIds } from '../../guide-modal'
import GuideModal from './GuideModal'

export function GuideLauncherView({ challenge, guide, open, expandedStepIds, onOpen, onClose, onToggleStep, launcherRef }) {
  return (
    <>
      <button ref={launcherRef} className="guide-launcher pixel-button" type="button" aria-label="เปิดคู่มือภารกิจ" aria-haspopup="dialog" aria-expanded={open} onClick={onOpen}>
        <span aria-hidden="true">🧭</span><strong>GUIDE</strong>
      </button>
      {open && <GuideModal challenge={challenge} guide={guide} expandedStepIds={expandedStepIds} onToggleStep={onToggleStep} onClose={onClose} />}
    </>
  )
}

export default function GuideLauncher({ challenge, guide }) {
  const [open, setOpen] = useState(false)
  const [expandedStepIds, setExpandedStepIds] = useState(() => getDefaultExpandedStepIds(guide))
  const launcherRef = useRef(null)

  useEffect(() => {
    setExpandedStepIds(getDefaultExpandedStepIds(guide))
  }, [challenge.id, guide])

  const handleClose = useCallback(() => {
    setOpen(false)
    const schedule = globalThis.requestAnimationFrame ?? ((callback) => globalThis.setTimeout(callback, 0))
    schedule(() => launcherRef.current?.focus())
  }, [])

  function handleToggleStep(stepId) {
    setExpandedStepIds((current) => toggleExpandedStepIds(current, stepId))
  }

  return <GuideLauncherView challenge={challenge} guide={guide} open={open} expandedStepIds={expandedStepIds} onOpen={() => setOpen(true)} onClose={handleClose} onToggleStep={handleToggleStep} launcherRef={launcherRef} />
}
```

- [ ] **Step 5: Replace the inline Guide in `ChallengeWorkspace`**

Modify `src/App.jsx`:

```jsx
// Remove:
import LearningGuide from './components/LearningGuide'

// Add with the other game component imports:
import GuideLauncher from './components/game/GuideLauncher'

// Remove from ChallengeWorkspace:
<LearningGuide challengeId={challenge.id} guide={courseGuides[challenge.id]} />

// Add once beside GoalCompanion, after the ordinary workspace content:
<GuideLauncher challenge={challenge} guide={courseGuides[challenge.id]} />
<GoalCompanion challenge={challenge} />
```

- [ ] **Step 6: Run modal and integration tests and verify GREEN**

Run:

```powershell
node tests/guide-modal-state.test.js
node tests/guide-modal.test.js
node tests/guide-modal-integration.test.js
```

Expected: all Task 1 and Task 2 tests PASS with 0 failures.

- [ ] **Step 7: Run existing guide and workspace regressions**

Run:

```powershell
node tests/learning-guide.test.js
node tests/goal-companion.test.js
node tests/runner.test.js
```

Expected: existing guide data fallback, Goal Companion, and runner tests remain PASS.

- [ ] **Step 8: Commit Task 2**

```powershell
git add -- src/App.jsx src/components/game/GuideModal.jsx src/components/game/GuideLauncher.jsx tests/guide-modal.test.js tests/guide-modal-integration.test.js
git commit -m "feat: open quest guide in modal"
```

---

### Task 3: Pixel Styling, Responsive Placement, and Motion Contracts

**Files:**
- Modify: `src/styles/pixel-lab.css`
- Modify: `src/styles/pixel-responsive.css`
- Modify: `src/styles/pixel-motion.css`
- Create: `tests/guide-modal-css.test.js`

**Interfaces:**
- Consumes: `.guide-launcher`, `.guide-modal-backdrop`, `.guide-modal`, `.guide-modal-header`, `.guide-modal-body`, `.guide-modal-before-code`, and `.guide-accordion-*` hooks from Task 2.
- Produces: a fixed desktop launcher, full-viewport modal layer, scrollable body, responsive top-right compact launcher, mobile full-screen dialog, and reduced-motion fallback.

- [ ] **Step 1: Write failing CSS contracts**

Create `tests/guide-modal-css.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
const responsive = readFileSync(new URL('../src/styles/pixel-responsive.css', import.meta.url), 'utf8')
const motion = readFileSync(new URL('../src/styles/pixel-motion.css', import.meta.url), 'utf8')

test('fixes the desktop launcher at the right-center above content', () => {
  const rule = lab.match(/\.guide-launcher\s*\{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /position:\s*fixed/)
  assert.match(rule, /z-index:\s*40/)
  assert.match(rule, /top:\s*50%/)
  assert.match(rule, /right:\s*14px/)
  assert.match(rule, /translateY\(-50%\)/)
})

test('uses a viewport modal with a sticky header and internally scrolling body', () => {
  assert.match(lab, /\.guide-modal-backdrop\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*0;[^}]*z-index:\s*80/)
  assert.match(lab, /\.guide-modal\s*\{[^}]*max-height:\s*calc\(100dvh\s*-\s*48px\);[^}]*overflow:\s*hidden/)
  assert.match(lab, /\.guide-modal-header\s*\{[^}]*position:\s*sticky;[^}]*top:\s*0/)
  assert.match(lab, /\.guide-modal-body\s*\{[^}]*overflow-y:\s*auto/)
  assert.match(lab, /\.guide-accordion-trigger\s*\{[^}]*grid-template-columns:/)
})

test('moves the compact launcher below the header and makes the mobile dialog full screen', () => {
  assert.match(responsive, /@media\s*\(max-width:\s*1000px\)[\s\S]*?\.guide-launcher\s*\{[^}]*top:\s*78px;[^}]*right:\s*12px;[^}]*transform:\s*none/)
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.guide-modal-backdrop\s*\{[^}]*padding:\s*0/)
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.guide-modal\s*\{[^}]*width:\s*100%;[^}]*height:\s*100dvh;[^}]*max-height:\s*none/)
  assert.match(responsive, /\.guide-accordion-panel\s*\{[^}]*grid-template-columns:\s*1fr/)
})

test('removes guide motion for reduced-motion users', () => {
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.guide-modal,[\s\S]*?\.guide-accordion-panel\s*\{[^}]*animation:\s*none/)
})
```

- [ ] **Step 2: Run the CSS test and verify RED**

Run:

```powershell
node tests/guide-modal-css.test.js
```

Expected: all four tests FAIL because the Guide selectors do not exist.

- [ ] **Step 3: Add desktop pixel-modal styles**

Append this block to `src/styles/pixel-lab.css`:

```css
.guide-launcher {
  position: fixed;
  z-index: 40;
  top: 50%;
  right: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 126px;
  min-height: 54px;
  padding: 10px 14px;
  border-color: var(--pixel-border);
  color: var(--pixel-on-bright);
  background: var(--pixel-accent);
  box-shadow: 4px 4px 0 var(--pixel-shadow);
  transform: translateY(-50%);
}
.guide-launcher > span { font-size: 22px; }
.guide-launcher > strong { font-family: var(--pixel-font); letter-spacing: .08em; }
.guide-launcher:active { transform: translate(3px, calc(-50% + 3px)); }
.guide-modal-backdrop {
  position: fixed;
  z-index: 80;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: color-mix(in srgb, #020a08 78%, transparent);
}
.guide-modal {
  display: flex;
  flex-direction: column;
  width: min(1180px, 100%);
  max-height: calc(100dvh - 48px);
  overflow: hidden;
  border: 3px solid var(--pixel-border);
  color: var(--pixel-ink);
  background: var(--pixel-page);
  box-shadow: 8px 8px 0 var(--pixel-shadow);
  animation: guide-modal-enter 160ms steps(3);
}
.guide-modal-header {
  position: sticky;
  z-index: 2;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 18px 20px;
  border-bottom: 3px solid var(--pixel-border);
  background: var(--pixel-surface);
}
.guide-modal-header span, .guide-modal-header small { color: var(--pixel-accent-strong); font-family: var(--pixel-font); }
.guide-modal-header h2 { margin: 3px 0; font-family: var(--pixel-font); }
.guide-modal-close { flex: 0 0 auto; width: 48px; height: 48px; padding: 0; color: var(--pixel-ink); background: var(--pixel-elevated); }
.guide-modal-body { padding: 22px; overflow-x: hidden; overflow-y: auto; scrollbar-gutter: stable; }
.guide-modal-before-code { padding: 18px; border: 2px solid var(--pixel-border); background: var(--pixel-surface); box-shadow: 3px 3px 0 var(--pixel-shadow); }
.guide-modal-before-code h3, .guide-modal-path h3 { margin: 0 0 14px; font-family: var(--pixel-font); }
.guide-modal-before-code dl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 0; }
.guide-modal-before-code dl > div { min-width: 0; padding: 14px; border: 2px solid var(--pixel-border); background: var(--pixel-elevated); }
.guide-modal-before-code dt { color: var(--pixel-accent-strong); font-weight: 900; }
.guide-modal-before-code dd { margin: 8px 0 0; overflow-wrap: anywhere; }
.guide-modal-path { margin-top: 22px; }
.guide-modal-path ol { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
.guide-accordion-item { border: 2px solid var(--pixel-border); background: var(--pixel-surface); box-shadow: 3px 3px 0 var(--pixel-shadow); }
.guide-accordion-trigger {
  display: grid;
  grid-template-columns: 46px minmax(180px, .7fr) minmax(220px, 1fr) 34px;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 14px;
  border: 0;
  color: var(--pixel-ink);
  background: transparent;
  text-align: left;
}
.guide-accordion-trigger:hover, .guide-accordion-trigger:focus-visible { background: var(--pixel-elevated); }
.guide-accordion-number { display: grid; place-items: center; width: 42px; height: 42px; border: 2px solid var(--pixel-border); color: var(--pixel-on-bright); background: var(--pixel-warning); font-family: var(--pixel-font); }
.guide-accordion-title { min-width: 0; font-weight: 900; }
.guide-accordion-preview { min-width: 0; overflow: hidden; color: var(--pixel-accent-strong); text-overflow: ellipsis; white-space: nowrap; }
.guide-accordion-indicator { font-family: var(--pixel-font); font-size: 26px; text-align: center; }
.guide-accordion-panel { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, .65fr); gap: 18px; padding: 18px; border-top: 2px solid var(--pixel-border); animation: guide-accordion-open 140ms steps(3); }
.guide-accordion-copy > p { margin-top: 0; }
.guide-reason, .guide-checkpoint { padding: 12px; background: var(--pixel-elevated); }
.guide-reason + .guide-checkpoint { margin-top: 10px; }
.guide-reason p, .guide-checkpoint p { margin: 5px 0 0; }
.guide-modal-syntax { align-self: start; max-width: 100%; margin: 0; padding: 14px; overflow: auto; border: 2px solid var(--pixel-border); color: #d9ffe9; background: #07130b; white-space: pre-wrap; }
@keyframes guide-modal-enter { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes guide-accordion-open { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
```

- [ ] **Step 4: Add tablet and mobile layout rules**

Append to the existing matching media blocks in `src/styles/pixel-responsive.css`:

```css
@media (max-width: 1000px) {
  .guide-launcher {
    top: 78px;
    right: 12px;
    min-width: 52px;
    min-height: 48px;
    padding: 8px 10px;
    transform: none;
  }
  .guide-launcher > strong { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .guide-launcher:active { transform: translate(3px, 3px); }
}

@media (max-width: 720px) {
  .guide-modal-backdrop { padding: 0; }
  .guide-modal { width: 100%; height: 100dvh; max-height: none; border: 0; box-shadow: none; }
  .guide-modal-header { padding: 12px; }
  .guide-modal-header h2 { font-size: 18px; }
  .guide-modal-body { padding: 14px; }
  .guide-modal-before-code { padding: 14px; }
  .guide-modal-before-code dl { grid-template-columns: 1fr; }
  .guide-accordion-trigger { grid-template-columns: 42px minmax(0, 1fr) 30px; gap: 10px; padding: 10px; }
  .guide-accordion-preview { grid-column: 2 / 3; }
  .guide-accordion-indicator { grid-column: 3; grid-row: 1 / 3; }
  .guide-accordion-panel { grid-template-columns: 1fr; padding: 14px; }
}
```

- [ ] **Step 5: Add reduced-motion behavior**

Inside the existing `@media (prefers-reduced-motion: reduce)` block in `src/styles/pixel-motion.css`, add:

```css
  .guide-modal,
  .guide-accordion-panel { animation: none; }
```

- [ ] **Step 6: Run CSS and focused feature tests and verify GREEN**

Run:

```powershell
node tests/guide-modal-css.test.js
node tests/guide-modal-state.test.js
node tests/guide-modal.test.js
node tests/guide-modal-integration.test.js
```

Expected: all Guide Modal tests PASS with 0 failures.

- [ ] **Step 7: Perform browser QA at desktop and mobile sizes**

Run:

```powershell
npm run dev -- --host 127.0.0.1
```

Verify at 1280×720 and 390×844:

- GUIDE follows viewport scrolling and does not overlap the system bar.
- Opening removes the inline guide gap and locks the page behind the modal.
- The modal header stays visible while modal content scrolls.
- The first step opens initially; other steps toggle independently.
- Close, Escape, and backdrop dismiss; dialog clicks do not dismiss.
- Focus enters the close button, stays in the dialog, and returns to GUIDE.
- Light and Night themes remain readable.
- Mobile has no horizontal overflow and the compact GUIDE does not collide with bottom navigation or Goal Companion.

- [ ] **Step 8: Run full verification**

Run:

```powershell
npm test
npm run lint
npm run build
git diff --check
```

Expected: every command exits 0; the test summary reports 0 failures; build output completes successfully; diff check prints no whitespace errors.

- [ ] **Step 9: Commit Task 3**

```powershell
git add -- src/styles/pixel-lab.css src/styles/pixel-responsive.css src/styles/pixel-motion.css tests/guide-modal-css.test.js
git commit -m "feat: style responsive guide modal"
```
