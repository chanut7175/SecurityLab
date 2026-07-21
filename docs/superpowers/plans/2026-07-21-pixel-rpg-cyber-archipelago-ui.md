# Secure Quest Cyber Archipelago UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Secure Quest as an original Cyber Archipelago Pixel RPG with responsive World Map/Lab interfaces, Light/Night Mode, animation, and fully Thai compile/test feedback while preserving every learning and runner behavior.

**Architecture:** Keep `App` as the owner of navigation and progress, keep `ChallengeWorkspace` as the owner of editor/runner state, and extract focused presentation components under `src/components/game`. Add pure theme helpers plus a small hook, semantic CSS layers loaded after the current base stylesheet, and data-level Thai test labels so the runner output stays meaningful without runtime translation heuristics.

**Tech Stack:** React 18, Vite 6, JavaScript, CSS custom properties/inline SVG/CSS animation, Node test runner, Vite SSR component tests, existing Web Worker runner, `@fontsource/pixelify-sans` as a locally bundled display font.

## Global Constraints

- No backend, database, router, telemetry, game engine, animation library, CDN, or production authentication is added.
- Map art, emblems, and Byte Guardian must be original Secure Quest SVG/CSS assets; do not copy Pokémon/Pixelmon names or branded assets.
- Body/story text stays at least 18px, Guide copy 19px, Guide step titles 21px, code/editor/output values 17px, controls 16px, and metadata 14px.
- Beginner Guide stays always visible before Syntax Lens and the editor for all 26 missions.
- Existing exercise logic, official solutions, TODO alignment, runner timeout/security boundary, XP, progress, hints, solutions, and glossary behavior remain intact.
- All user-facing compile/test statuses and every test-case label are Thai; JavaScript identifiers, syntax, and values remain English.
- Theme first load follows `prefers-color-scheme`; explicit selection is saved as `secure-quest-theme`; invalid/unavailable storage falls back safely.
- Validate desktop, tablet, and 390×844 mobile with no horizontal overflow or fixed-navigation coverage.
- Respect `prefers-reduced-motion: reduce`; decorative animation must never block runner or navigation state.
- This workspace has no `.git`. Do not initialize Git and do not add commit steps; each task ends with a verification checkpoint.

---

## File Structure

### Create

- `src/theme.js` — pure theme validation/resolution/application helpers.
- `src/hooks/useTheme.js` — React theme state, system listener, and explicit persistence.
- `src/ui-copy.js` — single source of Thai compile/test and game-shell copy.
- `src/components/game/GameShell.jsx` — top system bar, desktop sidebar, mobile navigation, footer.
- `src/components/game/ThemeToggle.jsx` — accessible Light/Night switch.
- `src/components/game/PixelArt.jsx` — original Byte Guardian and reusable biome emblems.
- `src/components/game/WorldMap.jsx` — map SVG/quest path and mission-node selection.
- `src/components/game/MissionCard.jsx` — selected Lab/Final mission details and entry action.
- `src/components/game/TrainerStatus.jsx` — XP, rank, and completion HUD.
- `src/components/game/QuestHeader.jsx` — Lab/Final identity and exercise path.
- `src/components/game/QuestLog.jsx` — mission brief and Final requirements.
- `src/components/game/CodeBattleConsole.jsx` — editor and run/reset controls.
- `src/components/game/BattleLog.jsx` — empty/running/error/fail/pass runner output.
- `src/components/game/LearningTools.jsx` — progressive clue, strategy scroll, system notice.
- `src/styles/pixel-tokens.css` — Light/Night semantic tokens and typography/display-font setup.
- `src/styles/pixel-shell.css` — application shell, pixel frames, navigation, controls, focus.
- `src/styles/pixel-map.css` — World Map, mission card, trainer HUD, quest path.
- `src/styles/pixel-lab.css` — Quest Header/Log, Guide, console, Battle Log, learning tools, glossary.
- `src/styles/pixel-motion.css` — transitions, active-node effects, running/success effects, reduced motion.
- `src/styles/pixel-responsive.css` — 1000px and 720px responsive rules.
- `tests/theme.test.js` — pure theme and pre-paint bootstrap contract.
- `tests/localization.test.js` — Thai labels/copy and official-solution regression.
- `tests/game-shell.test.js` — shell/toggle/Byte Guardian SSR contract.
- `tests/world-map.test.js` — mission states and map accessibility SSR contract.
- `tests/battle-log.test.js` — Thai result states SSR contract.
- `tests/pixel-ui.test.js` — CSS token, focus, responsive, and reduced-motion contracts.

### Modify

- `index.html` — pre-React theme bootstrap and theme color metadata.
- `package.json` / `package-lock.json` — locally bundled Pixelify Sans dependency.
- `src/main.jsx` — font and pixel-style layer imports.
- `src/App.jsx` — compose the extracted Game Shell, World Map, Lab, Project, and Glossary components.
- `src/components/LearningGuide.jsx` — Thai/pixel presentation labels without changing guide data behavior.
- `src/data/course.js` — Thai test-case labels and biome display metadata.
- `src/styles.css` — retain the approved font-floor compatibility layer; new CSS layers override presentation.
- `tests/course-guides.test.js` — retain solution coverage and assert Thai test labels.
- `tests/typography.test.js` — read all CSS layers and preserve font-floor checks.
- `README.md` / `SKILL.md` — durable theme/UI/localization architecture and verification commands.

---

### Task 1: Theme Foundation and Local Pixel Font

**Files:**
- Create: `src/theme.js`
- Create: `src/hooks/useTheme.js`
- Create: `tests/theme.test.js`
- Modify: `index.html`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/main.jsx`

**Interfaces:**
- Produces: `THEME_KEY`, `isTheme(value)`, `resolveTheme(savedTheme, prefersDark)`, `readStoredTheme(storage)`, `writeStoredTheme(theme, storage)`, `shouldFollowSystem(savedTheme)`, `applyTheme(theme, root)`.
- Produces: `useTheme() -> { theme: 'light' | 'dark', toggleTheme(): void }`.
- Consumes later: `GameShell` receives `theme` and `onToggleTheme` from `App`.

- [ ] **Step 1: Write failing theme tests**

```js
// tests/theme.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { applyTheme, isTheme, readStoredTheme, resolveTheme, shouldFollowSystem, writeStoredTheme, THEME_KEY } from '../src/theme.js'

test('accepts only the two supported themes', () => {
  assert.equal(isTheme('light'), true)
  assert.equal(isTheme('dark'), true)
  assert.equal(isTheme('system'), false)
  assert.equal(isTheme(null), false)
})

test('saved choice wins and otherwise system preference decides', () => {
  assert.equal(resolveTheme('light', true), 'light')
  assert.equal(resolveTheme('dark', false), 'dark')
  assert.equal(resolveTheme(null, true), 'dark')
  assert.equal(resolveTheme('broken', false), 'light')
})

test('applies theme to a document-like root', () => {
  const root = { dataset: {} }
  applyTheme('dark', root)
  assert.equal(root.dataset.theme, 'dark')
})

test('storage helpers validate values and survive unavailable storage', () => {
  const values = new Map([['secure-quest-theme', 'dark']])
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
  assert.equal(readStoredTheme(storage), 'dark')
  assert.equal(writeStoredTheme('light', storage), true)
  assert.equal(readStoredTheme(storage), 'light')
  assert.equal(writeStoredTheme('broken', storage), false)
  const blocked = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  assert.equal(readStoredTheme(blocked), null)
  assert.equal(writeStoredTheme('dark', blocked), false)
})

test('system changes are followed only before an explicit override', () => {
  assert.equal(shouldFollowSystem(null), true)
  assert.equal(shouldFollowSystem('broken'), true)
  assert.equal(shouldFollowSystem('light'), false)
  assert.equal(shouldFollowSystem('dark'), false)
})

test('index bootstraps the same storage key before the app module', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.equal(THEME_KEY, 'secure-quest-theme')
  assert.match(html, /secure-quest-theme/)
  assert.ok(html.indexOf('secure-quest-theme') < html.indexOf('/src/main.jsx'))
  assert.match(html, /prefers-color-scheme:\s*dark/)
})
```

- [ ] **Step 2: Run the theme tests and confirm RED**

Run: `node tests/theme.test.js`  
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/theme.js`.

- [ ] **Step 3: Implement the pure theme helpers**

```js
// src/theme.js
export const THEME_KEY = 'secure-quest-theme'

export function isTheme(value) {
  return value === 'light' || value === 'dark'
}

export function resolveTheme(savedTheme, prefersDark) {
  if (isTheme(savedTheme)) return savedTheme
  return prefersDark ? 'dark' : 'light'
}

export function readStoredTheme(storage) {
  try {
    const value = storage.getItem(THEME_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

export function writeStoredTheme(theme, storage) {
  if (!isTheme(theme)) return false
  try {
    storage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function shouldFollowSystem(savedTheme) {
  return !isTheme(savedTheme)
}

export function applyTheme(theme, root = document.documentElement) {
  root.dataset.theme = isTheme(theme) ? theme : 'light'
}
```

- [ ] **Step 4: Implement the hook with safe storage and system tracking**

```js
// src/hooks/useTheme.js
import { useEffect, useState } from 'react'
import { applyTheme, readStoredTheme, resolveTheme, shouldFollowSystem, writeStoredTheme } from '../theme'

function getStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

const readSavedTheme = () => readStoredTheme(getStorage())
const getMedia = () => window.matchMedia('(prefers-color-scheme: dark)')

export function useTheme() {
  const [hasOverride, setHasOverride] = useState(() => !shouldFollowSystem(readSavedTheme()))
  const [theme, setTheme] = useState(() => resolveTheme(readSavedTheme(), getMedia().matches))

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    if (hasOverride) return undefined
    const media = getMedia()
    const syncSystemTheme = (event) => setTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', syncSystemTheme)
    return () => media.removeEventListener('change', syncSystemTheme)
  }, [hasOverride])

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    setHasOverride(true)
    writeStoredTheme(nextTheme, getStorage())
  }

  return { theme, toggleTheme }
}
```

- [ ] **Step 5: Add the pre-paint bootstrap**

Insert before the module script in `index.html`:

```html
<meta name="theme-color" content="#f3f0d5" />
<script>
  (() => {
    const key = 'secure-quest-theme'
    let saved = null
    try { saved = localStorage.getItem(key) } catch {}
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.dataset.theme =
      saved === 'light' || saved === 'dark' ? saved : dark ? 'dark' : 'light'
  })()
</script>
```

- [ ] **Step 6: Bundle Pixelify Sans locally**

Run: `npm install @fontsource/pixelify-sans`  
Expected: dependency added to `package.json`, lockfile updated, no install errors.

Add before application CSS imports:

```js
// src/main.jsx
import '@fontsource/pixelify-sans/700.css'
import './styles.css'
```

- [ ] **Step 7: Verify Task 1**

Run: `node tests/theme.test.js`  
Expected: 6 tests, 6 pass, 0 fail.

Run: `npm run lint`  
Expected: exit 0.

Checkpoint: theme resolution, safe persistence, pre-paint bootstrap, and local display font are independently available.

---

### Task 2: Thai Compile/Test Copy and Test Labels

**Files:**
- Create: `src/ui-copy.js`
- Create: `tests/localization.test.js`
- Modify: `src/App.jsx`
- Modify: `src/data/course.js`
- Modify: `tests/course-guides.test.js`

**Interfaces:**
- Produces: `UI_COPY` frozen object used by Battle Log and controls.
- Produces: every `activity.tests[].label` containing at least one Thai code point.
- Consumes: existing test objects retain `{ label, args, expected }`; runner protocol does not change.

- [ ] **Step 1: Write failing localization tests**

```js
// tests/localization.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { labs, finalProject } from '../src/data/course.js'
import { UI_COPY } from '../src/ui-copy.js'

const THAI = /[\u0E00-\u0E7F]/

test('all runner interface copy is Thai', () => {
  for (const value of Object.values(UI_COPY)) {
    assert.match(value, THAI)
  }
})

test('every learner-facing test label is Thai', () => {
  const activities = [...labs.flatMap((lab) => lab.exercises), finalProject]
  for (const activity of activities) {
    for (const testCase of activity.tests) {
      assert.match(testCase.label, THAI, `${activity.id}: ${testCase.label}`)
    }
  }
})
```

- [ ] **Step 2: Run localization tests and confirm RED**

Run: `node tests/localization.test.js`  
Expected: FAIL because `src/ui-copy.js` is missing.

- [ ] **Step 3: Add the Thai copy source**

```js
// src/ui-copy.js
export const UI_COPY = Object.freeze({
  outputTitle: 'ผลการรันและทดสอบ',
  allPass: 'ผ่านทั้งหมด',
  checkCode: 'ตรวจโค้ดอีกครั้ง',
  expected: 'ค่าที่ควรได้',
  received: 'ค่าที่ได้รับ',
  compileError: 'คอมไพล์ไม่สำเร็จ',
  running: 'กำลังคอมไพล์และรันชุดทดสอบ...',
  emptyOutput: 'กดรันภารกิจเพื่อดูผลลัพธ์ตรงนี้',
  runMission: 'รันภารกิจ',
  runningMission: 'กำลังรัน...',
  reset: 'เริ่มโค้ดใหม่',
  missionCleared: 'ภารกิจสำเร็จ',
  testsPassed: 'ผ่านชุดทดสอบทั้งหมดแล้ว!',
  nextMission: 'ภารกิจถัดไป',
})
```

- [ ] **Step 4: Translate every data-level test label**

Replace labels in `src/data/course.js` using this exact activity-ordered list:

```text
1-1: ข้อความที่คล้าย HTML ยังคงเป็นข้อความ | ตัวเลขถูกแปลงเป็นข้อความ | ข้อความว่างยังคงว่าง
1-2: ตัดช่องว่างจากชื่อที่ถูกต้อง | ปฏิเสธชื่อที่มีตัวอักษรเดียว | ปฏิเสธชื่อที่ยาวเกิน 40 ตัวอักษร
1-3: ยอมรับตัวเลขในรูปข้อความ | ปฏิเสธอายุที่ต่ำกว่าช่วง | ปฏิเสธข้อความที่ปนตัวอักษร | ปฏิเสธเลขทศนิยม
1-4: ตัด role ที่ถูกปลอมเข้ามา | เติม bio ที่หายไป | แปลงค่าเป็นข้อความ
1-5: แสดงข้อผิดพลาดการตรวจข้อมูลที่รู้จัก | แสดงข้อผิดพลาดข้อมูลหายที่รู้จัก | ซ่อน stack ภายในระบบ
2-1: เข้าสู่ระบบสำเร็จ | บัญชีที่ไม่รู้จักใช้ข้อความกลาง | รหัสผ่านผิดใช้ข้อความกลาง
2-2: ยอมรับ passphrase ที่ยาวพอ | ปฏิเสธรหัสผ่านสั้น | ปฏิเสธรหัสผ่านต้องห้าม | ปฏิเสธรหัสผ่านยาวเกิน 64 ตัวอักษร
2-3: ไม่มีการล็อกจึงเข้าสู่ระบบได้ | การล็อกที่ยังทำงานปิดกั้นการเข้าสู่ระบบ | การล็อกหมดอายุจึงเข้าสู่ระบบได้
2-4: อุปกรณ์ใหม่ต้องใช้ MFA | การกระทำสำคัญต้องใช้ MFA | ความเสี่ยงสูงต้องใช้ MFA | การใช้งานทั่วไปไม่ต้องใช้ MFA
2-5: ล้มเหลวครั้งแรกยังไม่ล็อก | ล้มเหลวครั้งที่สี่ยังไม่ล็อก | ล้มเหลวครั้งที่ห้าทำให้ถูกล็อก
3-1: ผู้ไม่เข้าสู่ระบบอ่านเอกสารสาธารณะได้ | เจ้าของอ่านเอกสารส่วนตัวได้ | สมาชิกคนอื่นถูกปฏิเสธ | ผู้ดูแลอ่านเอกสารส่วนตัวได้
3-2: เจ้าของแก้เอกสารที่ใช้งานอยู่ได้ | เจ้าของแก้เอกสารที่เก็บถาวรไม่ได้ | ผู้ใช้อื่นถูกปฏิเสธ | ผู้ดูแลแก้เอกสารที่เก็บถาวรได้
3-3: สมาชิกดูข้อมูลได้ | สมาชิกแก้ไขไม่ได้ | บรรณาธิการแก้ไขได้ | ผู้ดูแลลบได้ | role ที่ไม่รู้จักถูกปฏิเสธ
3-4: ผู้ไม่เข้าสู่ระบบเห็นเฉพาะข้อมูลสาธารณะ | สมาชิกเห็นข้อมูลของตนและข้อมูลสาธารณะ | ผู้ดูแลเห็นข้อมูลทั้งหมด
3-5: แผนกและระดับสิทธิ์ตรงกัน | ระดับสิทธิ์ต่ำถูกปฏิเสธ | คนละแผนกถูกปฏิเสธ | การกระทำที่ไม่ใช่การดูถูกปฏิเสธ | ผู้ดูแลได้รับอนุญาต
4-1: Session ใช้งานได้ก่อนหมดอายุ | Session หมดอายุที่ขอบเขตเวลา | ผู้ไม่ยืนยันตัวตนถูกปฏิเสธ | ไม่มี Session จึงถูกปฏิเสธ
4-2: Cookie สำหรับ Production | Cookie สำหรับเครื่องเรียนรู้
4-3: เปลี่ยน Session ID ตอนเข้าสู่ระบบ | เปลี่ยน Session ID เมื่อ role เปลี่ยน | เปลี่ยน Session ID เมื่อรหัสผ่านเปลี่ยน | ไม่เปลี่ยน Session ID เมื่อดูหน้า
4-4: ล้าง Session ที่มีข้อมูลครบ | คืนรูปแบบสะอาดเสมอ
4-5: POST ที่ใช้ Cookie ต้องป้องกัน CSRF | delete ตัวพิมพ์เล็กต้องป้องกัน CSRF | GET ไม่เปลี่ยนข้อมูล | ไม่มีการยืนยันตัวตนด้วย Cookie
5-1: ลบข้อมูลลับทั้งหมด | เก็บบริบทที่ปลอดภัย
5-2: ข้อผิดพลาดการตรวจข้อมูลเป็น 400 | ไม่พบข้อมูลเป็น 404 | รายละเอียดภายในยังถูกซ่อน
5-3: Origin ตรงกันจึงได้รับอนุญาต | suffix ของผู้โจมตีถูกปฏิเสธ | scheme ต่างกันถูกปฏิเสธ
5-4: ช่องโหว่ระดับวิกฤตปิดกั้นการใช้งาน | Package ที่ไม่มีผู้ดูแลต้องตรวจสอบ | เวอร์ชันที่ไม่ล็อกต้องตรวจสอบ | Package ที่แข็งแรงได้รับอนุญาต
5-5: ตัด password และ token | ใช้ตัวตนแบบไม่ระบุชื่อ
final-project: Session หมดอายุคืน 401 | สมาชิกดูเอกสารของทีมได้ | เจ้าของแก้เอกสารส่วนตัวได้ | สมาชิกคนอื่นแก้ไขไม่ได้ | เฉพาะผู้ดูแลเท่านั้นที่ลบได้ | ผู้ดูแลลบได้ | การกระทำที่ไม่รู้จักถูกปฏิเสธโดยค่าเริ่มต้น
```

Keep `args`, `expected`, solution code, and test order byte-for-byte unchanged.

- [ ] **Step 5: Use `UI_COPY` in the existing output and controls**

Import `UI_COPY` in `src/App.jsx` and replace only learner-facing strings:

```jsx
<strong>{UI_COPY.outputTitle}</strong>
{result && (
  <span className={result.passed ? 'status-pass' : 'status-fail'}>
    {result.passed ? UI_COPY.allPass : UI_COPY.checkCode}
  </span>
)}
<dt>{UI_COPY.expected}</dt>
<dt>{UI_COPY.received}</dt>
<strong>✕ {UI_COPY.compileError}</strong>
<button className="run-button" type="button" onClick={compileAndTest} disabled={running}>
  <span aria-hidden="true">▶</span>
  {running ? UI_COPY.runningMission : UI_COPY.runMission}
</button>
```

- [ ] **Step 6: Extend the course regression**

Append to `tests/course-guides.test.js`:

```js
test('uses Thai learner-facing test labels', () => {
  const activities = [...labs.flatMap((lab) => lab.exercises), finalProject]
  for (const activity of activities) {
    for (const testCase of activity.tests) {
      assert.match(testCase.label, /[\u0E00-\u0E7F]/)
    }
  }
})
```

- [ ] **Step 7: Verify Task 2**

Run: `node tests/localization.test.js`  
Expected: 2 tests, 2 pass.

Run: `node tests/course-guides.test.js`  
Expected: all Guide, official-solution, and Thai-label tests pass.

Checkpoint: the existing interface and all runner test names are Thai without changing runner semantics.

---

### Task 3: Pixel Game Shell, Theme Toggle, and Original Mascot

**Files:**
- Create: `src/components/game/GameShell.jsx`
- Create: `src/components/game/ThemeToggle.jsx`
- Create: `src/components/game/PixelArt.jsx`
- Create: `src/styles/pixel-tokens.css`
- Create: `src/styles/pixel-shell.css`
- Create: `tests/game-shell.test.js`
- Modify: `src/App.jsx`
- Modify: `src/main.jsx`

**Interfaces:**
- `GameShell({ view, setView, completedItems, theme, onToggleTheme, children })`.
- `ThemeToggle({ theme, onToggle })`.
- `ByteGuardian({ size = 'medium' })` and `BiomeEmblem({ biome, label })`.
- Consumes: `useTheme()`, `labs`, `finalProject`.
- Produces: shared shell used by Map, Lab, Project, and Glossary.

- [ ] **Step 1: Write the failing shell test**

```js
// tests/game-shell.test.js
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let GameShell

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: GameShell } = await server.ssrLoadModule('/src/components/game/GameShell.jsx'))
})

after(async () => server?.close())

test('renders the pixel game navigation, status, theme control, and content', () => {
  const html = renderToStaticMarkup(React.createElement(GameShell, {
    view: 'map',
    setView() {},
    completedItems: [],
    theme: 'light',
    onToggleTheme() {},
    children: React.createElement('p', null, 'Game stage'),
  }))
  assert.match(html, /SECURE QUEST/)
  assert.match(html, /เมนูภารกิจ/)
  assert.match(html, /แผนที่โลก/)
  assert.match(html, /Lab ปัจจุบัน/)
  assert.match(html, /Final Boss/)
  assert.match(html, /เปลี่ยนเป็นโหมดกลางคืน/)
  assert.match(html, /Byte Guardian/)
  assert.match(html, /Game stage/)
})
```

- [ ] **Step 2: Run shell test and confirm RED**

Run: `node tests/game-shell.test.js`  
Expected: FAIL because `GameShell.jsx` is missing.

- [ ] **Step 3: Implement the accessible theme toggle**

```jsx
// src/components/game/ThemeToggle.jsx
export default function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark'
  const label = dark ? 'เปลี่ยนเป็นโหมดกลางวัน' : 'เปลี่ยนเป็นโหมดกลางคืน'
  return (
    <button
      className="theme-toggle pixel-button"
      type="button"
      aria-label={label}
      aria-pressed={dark}
      onClick={onToggle}
    >
      <span aria-hidden="true">{dark ? '☾' : '☀'}</span>
      <span>{dark ? 'NIGHT' : 'LIGHT'}</span>
    </button>
  )
}
```

- [ ] **Step 4: Implement original code-native pixel art**

```jsx
// src/components/game/PixelArt.jsx
const BIOME_SYMBOLS = {
  input: '01',
  identity: '02',
  access: '03',
  session: '04',
  ops: '05',
  boss: 'B',
}

export function ByteGuardian({ size = 'medium' }) {
  return (
    <svg className={`byte-guardian byte-guardian--${size}`} viewBox="0 0 96 96" role="img" aria-label="Byte Guardian">
      <path className="guardian-shadow" d="M20 78h56v8H20z" />
      <path className="guardian-body" d="M24 20h48v8h8v40h-8v8H24v-8h-8V28h8z" />
      <path className="guardian-screen" d="M28 32h40v28H28z" />
      <path className="guardian-eye" d="M36 40h8v8h-8zm16 0h8v8h-8z" />
      <path className="guardian-spark" d="M72 8h8v8h8v8h-8v8h-8v-8h-8v-8h8z" />
    </svg>
  )
}

export function BiomeEmblem({ biome, label }) {
  return (
    <span className={`biome-emblem biome-emblem--${biome}`} role="img" aria-label={label}>
      {BIOME_SYMBOLS[biome] ?? '?'}
    </span>
  )
}
```

- [ ] **Step 5: Implement `GameShell` and integrate theme state**

```jsx
// src/components/game/GameShell.jsx
import { finalProject, totalLabExercises } from '../../data/course'
import ThemeToggle from './ThemeToggle'
import { ByteGuardian } from './PixelArt'

export default function GameShell({ view, setView, completedItems, theme, onToggleTheme, children }) {
  const xp = completedItems.reduce(
    (total, id) => total + (id === finalProject.id ? 500 : 100),
    0,
  )
  const cleared = completedItems.length
  const nav = [
    ['map', '▦', 'แผนที่โลก'],
    ['lab', '<>', 'Lab ปัจจุบัน'],
    ['project', '♛', 'Final Boss'],
    ['glossary', '?', 'คลังคำศัพท์'],
  ]
  return (
    <div className="game-shell">
      <header className="system-bar">
        <button className="pixel-logo" type="button" onClick={() => setView('map')}>SECURE QUEST</button>
        <span className="system-status">SYSTEM STATUS: <strong>พร้อมทำภารกิจ</strong></span>
        <div className="system-actions">
          <span className="xp-counter">⚡ {xp.toLocaleString()} XP</span>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </header>
      <aside className="game-sidebar">
        <h2>เมนูภารกิจ</h2>
        <div className="guardian-card"><ByteGuardian size="small" /><span>Byte Guardian</span></div>
        <nav aria-label="เมนูหลัก">
          {nav.map(([id, icon, label]) => (
            <button className={view === id ? 'active' : ''} type="button" key={id} onClick={() => setView(id)}>
              <span aria-hidden="true">{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-progress"><span>ภารกิจสำเร็จ</span><strong>{cleared}/{totalLabExercises + 1}</strong></div>
      </aside>
      <main className="game-stage">{children}</main>
      <footer className="game-footer"><span>SECURE QUEST SYSTEM</span><span>ข้อมูลจำลอง · Frontend-only</span></footer>
    </div>
  )
}
```

In `App`, import `GameShell` and `useTheme`, call the hook, replace `AppHeader` and `site-footer`, and wrap the current view:

```jsx
import GameShell from './components/game/GameShell'
import { useTheme } from './hooks/useTheme'

// Inside App:
const { theme, toggleTheme } = useTheme()
return (
  <GameShell
    view={view}
    setView={setView}
    completedItems={completedItems}
    theme={theme}
    onToggleTheme={toggleTheme}
  >
    {view === 'map' && <Dashboard completed={completed} openLab={openLab} openProject={() => setView('project')} />}
    {view === 'lab' && (
      <LabPage
        labIndex={labIndex}
        exerciseIndex={exerciseIndex}
        completed={completed}
        selectExercise={setExerciseIndex}
        completeChallenge={completeChallenge}
        goBack={() => setView('map')}
        goNextLab={goNextLab}
      />
    )}
    {view === 'project' && (
      <ProjectPage
        completed={completed}
        completeChallenge={completeChallenge}
        goBack={() => setView('map')}
      />
    )}
    {view === 'glossary' && <GlossaryPage goBack={() => setView('map')} />}
  </GameShell>
)
```

- [ ] **Step 6: Add semantic tokens and shell CSS**

```css
/* src/styles/pixel-tokens.css */
:root,
:root[data-theme="light"] {
  --pixel-page: #f3f0d5;
  --pixel-surface: #fffde8;
  --pixel-elevated: #ffffff;
  --pixel-ink: #132019;
  --pixel-muted: #526056;
  --pixel-border: #172019;
  --pixel-shadow: #7f846f;
  --pixel-accent: #20c968;
  --pixel-accent-strong: #087b3c;
  --pixel-blue: #1479cf;
  --pixel-warning: #f3c431;
  --pixel-danger: #d64343;
  --pixel-success: #18a957;
  --pixel-editor: #11180f;
  --pixel-output: #172013;
  --pixel-font: "Pixelify Sans", "Cascadia Code", monospace;
}

:root[data-theme="dark"] {
  --pixel-page: #08120f;
  --pixel-surface: #111e18;
  --pixel-elevated: #18281f;
  --pixel-ink: #eef8df;
  --pixel-muted: #a5b8a6;
  --pixel-border: #7be49a;
  --pixel-shadow: #020805;
  --pixel-accent: #42ef84;
  --pixel-accent-strong: #9dffc0;
  --pixel-blue: #4db7ff;
  --pixel-warning: #ffd75c;
  --pixel-danger: #ff7373;
  --pixel-success: #5dff9e;
  --pixel-editor: #07100c;
  --pixel-output: #0d1811;
}
```

```css
/* src/styles/pixel-shell.css */
.game-shell { min-height: 100vh; color: var(--pixel-ink); background: var(--pixel-page); }
.system-bar { position: sticky; z-index: 50; top: 0; display: grid; grid-template-columns: auto 1fr auto; align-items: center; min-height: 58px; border-bottom: 3px solid var(--pixel-border); background: var(--pixel-surface); }
.pixel-logo, .system-status, .xp-counter, .game-sidebar h2, .game-footer { font-family: var(--pixel-font); }
.game-sidebar { position: fixed; z-index: 30; top: 58px; bottom: 30px; left: 0; width: 244px; padding: 20px 14px; border-right: 3px solid var(--pixel-border); background: var(--pixel-surface); }
.game-sidebar nav { display: grid; gap: 10px; }
.game-sidebar nav button, .pixel-button { min-height: 44px; border: 2px solid var(--pixel-border); color: var(--pixel-ink); background: var(--pixel-elevated); box-shadow: 4px 4px 0 var(--pixel-shadow); }
.game-sidebar nav button.active { color: #07130b; background: var(--pixel-accent); }
.game-stage { min-height: calc(100vh - 88px); margin-left: 244px; padding: 28px; }
.game-footer { position: fixed; z-index: 40; right: 0; bottom: 0; left: 0; display: flex; justify-content: space-between; min-height: 30px; padding: 7px 12px; color: #eff9dd; background: #142016; }
.game-shell :focus-visible { outline: 3px solid var(--pixel-warning); outline-offset: 3px; }
.pixel-button:active, .game-sidebar nav button:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--pixel-shadow); }
```

Import after the existing stylesheet in `src/main.jsx`:

```js
import './styles/pixel-tokens.css'
import './styles/pixel-shell.css'
```

- [ ] **Step 7: Verify Task 3**

Run: `node tests/game-shell.test.js`  
Expected: 1 test passes.

Run: `npm test`  
Expected: all existing and new tests pass.

Checkpoint: all views render inside the themed pixel shell with keyboard-visible navigation and an original mascot.

---

### Task 4: Interactive Cyber Archipelago World Map

**Files:**
- Create: `src/components/game/WorldMap.jsx`
- Create: `src/components/game/MissionCard.jsx`
- Create: `src/components/game/TrainerStatus.jsx`
- Create: `src/styles/pixel-map.css`
- Create: `tests/world-map.test.js`
- Modify: `src/App.jsx`
- Modify: `src/data/course.js`
- Modify: `src/main.jsx`

**Interfaces:**
- `WorldMap({ labs, completed, selectedId, onSelect, onEnterLab, onEnterProject })`; it imports the shared `finalProject` record for Boss selection.
- `getMissionState(lab, completed, activeLabId) -> 'completed' | 'active' | 'available'`.
- `MissionCard({ mission, completed, onEnter, finalMission = false })`.
- `TrainerStatus({ completedCount, total, xp })`.
- Add `biome: 'input' | 'identity' | 'access' | 'session' | 'ops'` and `worldName` to each Lab.

- [ ] **Step 1: Write failing map tests**

```js
// tests/world-map.test.js
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let WorldMap
let getMissionState

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: WorldMap, getMissionState } = await server.ssrLoadModule('/src/components/game/WorldMap.jsx'))
})
after(async () => server?.close())

const lab = { id: 'input-guardian', number: 1, title: 'Input Guardian', worldName: 'Input Forest', biome: 'input', exercises: [{ id: '1-1' }, { id: '1-2' }], skills: [], description: 'demo' }

test('derives accessible mission states without hard locks', () => {
  assert.equal(getMissionState(lab, new Set(['1-1', '1-2']), 'other'), 'completed')
  assert.equal(getMissionState(lab, new Set(), lab.id), 'active')
  assert.equal(getMissionState(lab, new Set(), 'other'), 'available')
})

test('renders mission nodes and selected mission details', () => {
  const html = renderToStaticMarkup(React.createElement(WorldMap, {
    labs: [lab],
    completed: new Set(),
    selectedId: lab.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /Cyber Archipelago/)
  assert.match(html, /เลือก Input Forest/)
  assert.match(html, /สถานะ กำลังทำ/)
  assert.match(html, /เข้าสู่ Lab/)
  assert.match(html, /Boss Fortress/)
})
```

- [ ] **Step 2: Run map tests and confirm RED**

Run: `node tests/world-map.test.js`  
Expected: FAIL because `WorldMap.jsx` is missing.

- [ ] **Step 3: Add biome metadata**

Add the following fields to Labs 1–5 and the Final Project in `src/data/course.js`:

```js
// Lab 1
biome: 'input',
worldName: 'Input Forest',
// Lab 2
biome: 'identity',
worldName: 'Identity City',
// Lab 3
biome: 'access',
worldName: 'Access Arena',
// Lab 4
biome: 'session',
worldName: 'Session Harbor',
// Lab 5
biome: 'ops',
worldName: 'Ops Observatory',
// Final Project
biome: 'boss',
worldName: 'Boss Fortress',
skills: ['Session', 'Authentication', 'Authorization', 'Safe failure'],
```

- [ ] **Step 4: Implement state derivation and the responsive SVG map**

```jsx
// src/components/game/WorldMap.jsx
import MissionCard from './MissionCard'
import TrainerStatus from './TrainerStatus'
import { BiomeEmblem } from './PixelArt'
import { finalProject } from '../../data/course'

const POSITIONS = [[17, 63], [31, 30], [49, 54], [67, 27], [80, 60]]

export function getMissionState(lab, completed, activeLabId) {
  if (lab.exercises.every((exercise) => completed.has(exercise.id))) return 'completed'
  if (lab.id === activeLabId) return 'active'
  return 'available'
}

export default function WorldMap({ labs, completed, selectedId, onSelect, onEnterLab, onEnterProject }) {
  const bossSelected = selectedId === finalProject.id
  const selectedIndex = labs.findIndex((lab) => lab.id === selectedId)
  const selected = bossSelected ? finalProject : selectedIndex >= 0 ? labs[selectedIndex] : labs[0]
  const active = labs.find((lab) => lab.exercises.some((item) => !completed.has(item.id))) ?? labs.at(-1)
  return (
    <section className="world-screen" aria-labelledby="world-title">
      <header className="world-heading"><span>WORLD MAP</span><h1 id="world-title">Cyber Archipelago</h1><p>เลือกพื้นที่ฝึก แล้วพิชิตภารกิจ Web Security ทีละด่าน</p></header>
      <div className="world-layout">
        <div className="archipelago-frame">
          <svg className="archipelago-map" viewBox="0 0 100 76" role="group" aria-label="แผนที่ภารกิจ Cyber Archipelago">
            <path className="ocean" d="M1 1h98v74H1z" />
            <path className="route" d="M17 63 31 30 49 54 67 27 80 60 93 38" />
            {labs.map((lab, index) => {
              const [x, y] = POSITIONS[index]
              const state = getMissionState(lab, completed, active.id)
              return (
                <g className={`map-node map-node--${state}`} key={lab.id} transform={`translate(${x} ${y})`}>
                  <rect x="-7" y="-7" width="14" height="14" rx="1" />
                  <foreignObject x="-6" y="-6" width="12" height="12">
                    <button type="button" aria-label={`เลือก ${lab.worldName} สถานะ ${state === 'completed' ? 'ผ่านแล้ว' : state === 'active' ? 'กำลังทำ' : 'พร้อมเล่น'}`} onClick={() => onSelect(lab.id)}>
                      <BiomeEmblem biome={lab.biome} label="" />
                    </button>
                  </foreignObject>
                </g>
              )
            })}
            <g className="map-node map-node--boss" transform="translate(93 38)">
              <rect x="-7" y="-7" width="14" height="14" rx="1" />
              <foreignObject x="-6" y="-6" width="12" height="12">
                <button type="button" aria-label="เลือก Boss Fortress" onClick={() => onSelect(finalProject.id)}>♛</button>
              </foreignObject>
            </g>
          </svg>
          <div className="mobile-quest-path" aria-label="เส้นทางภารกิจสำหรับมือถือ">
            {labs.map((lab, index) => <button type="button" key={lab.id} onClick={() => onSelect(lab.id)}><span>{index + 1}</span><strong>{lab.worldName}</strong></button>)}
          </div>
        </div>
        <aside className="world-status-stack">
          <MissionCard
            mission={selected}
            completed={completed}
            finalMission={bossSelected}
            onEnter={bossSelected ? onEnterProject : () => onEnterLab(selected.number - 1, 0)}
          />
          <TrainerStatus completedCount={completed.size} total={26} xp={[...completed].reduce((sum, id) => sum + (id === 'final-project' ? 500 : 100), 0)} />
        </aside>
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Implement Mission Card and Trainer Status**

```jsx
// src/components/game/MissionCard.jsx
import { BiomeEmblem } from './PixelArt'

export default function MissionCard({ mission, completed, onEnter, finalMission = false }) {
  const total = finalMission ? 1 : mission.exercises.length
  const done = finalMission
    ? Number(completed.has(mission.id))
    : mission.exercises.filter((exercise) => completed.has(exercise.id)).length
  const percent = (done / total) * 100
  return (
    <article className="mission-card pixel-frame">
      <header><BiomeEmblem biome={mission.biome} label={mission.worldName} /><div><span>{finalMission ? 'FINAL BOSS' : `LAB ${String(mission.number).padStart(2, '0')}`}</span><h2>{mission.worldName}</h2></div></header>
      <p>{mission.subtitle}</p>
      <div className="pixel-progress" aria-label={`ผ่านแล้ว ${done} จาก ${total} ภารกิจ`}><span style={{ width: `${percent}%` }} /></div>
      <strong>{done}/{total} COMPLETE</strong>
      <div className="mission-skills">{mission.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
      <button className="enter-mission pixel-button" type="button" onClick={onEnter}>{finalMission ? 'เข้าสู่ Final Boss' : 'เข้าสู่ Lab'}</button>
    </article>
  )
}
```

```jsx
// src/components/game/TrainerStatus.jsx
import { ByteGuardian } from './PixelArt'

export default function TrainerStatus({ completedCount, total, xp }) {
  const rank = completedCount >= total ? 'MASTER' : completedCount >= 15 ? 'ACE' : completedCount >= 5 ? 'SCOUT' : 'ROOKIE'
  return (
    <article className="trainer-status pixel-frame">
      <h2>สถานะผู้ฝึก</h2><ByteGuardian size="medium" />
      <dl><div><dt>RANK</dt><dd>{rank}</dd></div><div><dt>XP</dt><dd>{xp.toLocaleString()}</dd></div><div><dt>MISSION</dt><dd>{completedCount}/{total}</dd></div></dl>
    </article>
  )
}
```

- [ ] **Step 6: Replace Dashboard with a selected-mission World Map page**

Keep `selectedMissionId` inside the Dashboard/World Map wrapper, initialized from the first incomplete Lab. Pass the existing `openLab` and `openProject` callbacks unchanged. Remove the old hero, card grid, and learning-loop JSX only after the map renders.

```jsx
function Dashboard({ completed, openLab, openProject }) {
  const activeLab = labs.find((lab) => lab.exercises.some((exercise) => !completed.has(exercise.id))) ?? labs.at(-1)
  const [selectedMissionId, setSelectedMissionId] = useState(activeLab.id)
  return <WorldMap labs={labs} completed={completed} selectedId={selectedMissionId} onSelect={setSelectedMissionId} onEnterLab={openLab} onEnterProject={openProject} />
}
```

- [ ] **Step 7: Add World Map CSS and import it**

Implement `pixel-map.css` with a three-area desktop map/status layout, thick frame, ocean grid, stepped island nodes, state text/icons, and a mobile quest path. Required core rules:

```css
.world-layout { display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 24px; }
.archipelago-frame, .pixel-frame { border: 3px solid var(--pixel-border); background: var(--pixel-surface); box-shadow: 5px 5px 0 var(--pixel-shadow); }
.archipelago-map { display: block; width: 100%; min-height: 540px; }
.ocean { fill: color-mix(in srgb, var(--pixel-blue) 30%, var(--pixel-page)); }
.route { fill: none; stroke: var(--pixel-border); stroke-width: 1; stroke-dasharray: 2 2; }
.map-node rect { fill: var(--pixel-elevated); stroke: var(--pixel-border); stroke-width: 1; }
.map-node button { width: 100%; height: 100%; border: 0; color: var(--pixel-ink); background: transparent; }
.map-node--active rect { fill: var(--pixel-warning); }
.map-node--completed rect { fill: var(--pixel-accent); }
.map-node--boss rect { fill: var(--pixel-danger); }
.world-status-stack { display: grid; align-content: start; gap: 20px; }
.mission-card, .trainer-status { padding: 20px; }
.mission-card > header { display: grid; grid-template-columns: auto 1fr; gap: 14px; align-items: center; }
.mission-card h2, .trainer-status h2 { margin: 0; font-family: var(--pixel-font); }
.mission-skills { display: flex; flex-wrap: wrap; gap: 7px; margin: 16px 0; }
.mission-skills span { padding: 5px 7px; border: 2px solid var(--pixel-border); background: var(--pixel-page); }
.enter-mission { width: 100%; background: var(--pixel-accent); }
.trainer-status dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.trainer-status dl > div { padding: 8px; border: 2px solid var(--pixel-border); text-align: center; }
.pixel-progress { height: 18px; padding: 3px; border: 2px solid var(--pixel-border); background: var(--pixel-page); }
.pixel-progress span { display: block; height: 100%; background: repeating-linear-gradient(90deg, var(--pixel-accent) 0 10px, transparent 10px 12px); }
.mobile-quest-path { display: none; }
```

Import `./styles/pixel-map.css` after shell CSS in `src/main.jsx`.

- [ ] **Step 8: Verify Task 4**

Run: `node tests/world-map.test.js`  
Expected: 2 tests pass.

Run: `npm test` and `npm run lint`  
Expected: both exit 0.

Checkpoint: the Dashboard is an interactive, accessible original Cyber Archipelago with no hard Lab lock.

---

### Task 5: Quest UI, Code Battle Console, and Thai Battle Log

**Files:**
- Create: `src/components/game/QuestHeader.jsx`
- Create: `src/components/game/QuestLog.jsx`
- Create: `src/components/game/CodeBattleConsole.jsx`
- Create: `src/components/game/BattleLog.jsx`
- Create: `src/components/game/LearningTools.jsx`
- Create: `tests/battle-log.test.js`
- Modify: `src/App.jsx`
- Modify: `src/components/LearningGuide.jsx`

**Interfaces:**
- `QuestHeader({ lab, exerciseIndex, completed, selectExercise, onBack })`.
- `QuestLog({ challenge, project, isComplete })`.
- `CodeBattleConsole({ code, lineCount, running, project, onCodeChange, onKeyDown, onRun, onReset })`.
- `BattleLog({ result, running, formatOutput })`.
- `LearningTools({ challenge, hintIndex, solutionOpen, onNextHint, onToggleSolution, onApplySolution })`.
- `ChallengeWorkspace` retains all state and passes callbacks; child components are stateless.

- [ ] **Step 1: Write failing Battle Log SSR tests**

```js
// tests/battle-log.test.js
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let BattleLog
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: BattleLog } = await server.ssrLoadModule('/src/components/game/BattleLog.jsx'))
})
after(async () => server?.close())

const formatOutput = (value) => JSON.stringify(value)

test('renders Thai empty and running states', () => {
  assert.match(renderToStaticMarkup(React.createElement(BattleLog, { result: null, running: false, formatOutput })), /กดรันภารกิจ/)
  assert.match(renderToStaticMarkup(React.createElement(BattleLog, { result: null, running: true, formatOutput })), /กำลังคอมไพล์/)
})

test('renders Thai failed result details', () => {
  const result = { ok: true, passed: false, results: [{ passed: false, label: 'ตรวจค่าทดสอบ', expected: true, actual: false }] }
  const html = renderToStaticMarkup(React.createElement(BattleLog, { result, running: false, formatOutput }))
  assert.match(html, /ตรวจโค้ดอีกครั้ง/)
  assert.match(html, /ค่าที่ควรได้/)
  assert.match(html, /ค่าที่ได้รับ/)
})

test('renders Thai all-pass state', () => {
  const result = { ok: true, passed: true, results: [{ passed: true, label: 'ตรวจค่าทดสอบ' }] }
  assert.match(renderToStaticMarkup(React.createElement(BattleLog, { result, running: false, formatOutput })), /ผ่านทั้งหมด/)
})
```

- [ ] **Step 2: Run Battle Log tests and confirm RED**

Run: `node tests/battle-log.test.js`  
Expected: FAIL because `BattleLog.jsx` is missing.

- [ ] **Step 3: Implement `BattleLog`**

```jsx
// src/components/game/BattleLog.jsx
import { UI_COPY } from '../../ui-copy'

export default function BattleLog({ result, running, formatOutput }) {
  return (
    <section className="battle-log" aria-live="polite" aria-label="ผลการรันและทดสอบ">
      <header><strong>{UI_COPY.outputTitle}</strong>{result && <span className={result.passed ? 'status-pass' : 'status-fail'}>{result.passed ? UI_COPY.allPass : UI_COPY.checkCode}</span>}</header>
      <div className="battle-log-body">
        {running && <div className="running-state"><span className="pixel-loader" aria-hidden="true" /><strong>{UI_COPY.running}</strong></div>}
        {!running && !result && <div className="empty-console"><span aria-hidden="true">▸_</span><p>{UI_COPY.emptyOutput}</p></div>}
        {!running && result && !result.ok && <div className="compile-error"><strong>✕ {UI_COPY.compileError}</strong><pre>{result.error}</pre></div>}
        {!running && result?.ok && <div className="test-list">{result.results.map((item, index) => (
          <article className={item.passed ? 'pass' : 'fail'} style={{ '--result-index': index }} key={`${item.label}-${index}`}>
            <div><span aria-hidden="true">{item.passed ? '✓' : '✕'}</span><strong>{item.label}</strong></div>
            {!item.passed && <dl><div><dt>{UI_COPY.expected}</dt><dd><pre>{formatOutput(item.expected)}</pre></dd></div><div><dt>{UI_COPY.received}</dt><dd><pre>{formatOutput(item.actual)}</pre></dd></div></dl>}
          </article>
        ))}</div>}
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Implement Quest Log and Quest Header**

```jsx
// src/components/game/QuestLog.jsx
export default function QuestLog({ challenge, project = false, isComplete = false }) {
  return (
    <section className="quest-log" aria-labelledby={`quest-${challenge.id}`}>
      <header><span>{project ? 'FINAL QUEST' : challenge.example ? 'ภารกิจตัวอย่าง' : 'ภารกิจของคุณ'}</span><span aria-label={`ความยาก ${challenge.difficulty ?? 4} ดาว`}>{'★'.repeat(challenge.difficulty ?? 4)}</span></header>
      <p className="concept-label">{challenge.concept}</p>
      <h1 id={`quest-${challenge.id}`}>{challenge.title}</h1>
      <p>{challenge.story}</p>
      <div className="quest-objective"><strong>เป้าหมาย</strong><p>{challenge.objective}</p></div>
      {isComplete && <span className="quest-complete">✓ ผ่านแล้ว</span>}
      {project && challenge.requirements && <div className="project-requirements">{challenge.requirements.map(([number, title, description]) => <article key={number}><span>{number}</span><strong>{title}</strong><p>{description}</p></article>)}</div>}
    </section>
  )
}
```

```jsx
// src/components/game/QuestHeader.jsx
import { BiomeEmblem } from './PixelArt'

export default function QuestHeader({ lab, exerciseIndex, completed, selectExercise, onBack }) {
  const done = lab.exercises.filter((exercise) => completed.has(exercise.id)).length
  return (
    <section className="quest-header">
      <button className="back-button pixel-button" type="button" onClick={onBack}>← กลับแผนที่</button>
      <div className="quest-header-title"><BiomeEmblem biome={lab.biome} label={lab.worldName} /><div><span>LAB {String(lab.number).padStart(2, '0')} · {done}/5</span><h1>{lab.worldName}</h1><p>{lab.subtitle}</p></div></div>
      <div className="exercise-stepper" aria-label="ข้อใน Lab">{lab.exercises.map((exercise, index) => {
        const passed = completed.has(exercise.id)
        return <button type="button" key={exercise.id} className={exerciseIndex === index ? 'active' : passed ? 'done' : ''} onClick={() => selectExercise(index)} aria-label={`ข้อ ${index + 1}: ${exercise.title}${passed ? ' ผ่านแล้ว' : ''}`}><span>{passed ? '✓' : index + 1}</span><small>{index === 0 ? 'ตัวอย่าง' : `ข้อ ${index + 1}`}</small></button>
      })}</div>
    </section>
  )
}
```

- [ ] **Step 5: Implement Code Battle Console**

```jsx
// src/components/game/CodeBattleConsole.jsx
import { UI_COPY } from '../../ui-copy'

export default function CodeBattleConsole({ code, lineCount, running, project, onCodeChange, onKeyDown, onRun, onReset }) {
  return (
    <section className="code-battle-console" aria-label="พื้นที่เขียนโค้ด">
      <header><strong>CODE BATTLE · solution.js</strong><span>{lineCount} บรรทัด · JavaScript</span></header>
      <div className="editor-area"><div className="line-numbers" aria-hidden="true">{Array.from({ length: lineCount }, (_, index) => <span key={index}>{index + 1}</span>)}</div><textarea aria-label="JavaScript code" value={code} onChange={onCodeChange} onKeyDown={onKeyDown} spellCheck="false" autoCapitalize="off" autoCorrect="off" /></div>
      <footer><button className="run-button pixel-button" type="button" onClick={onRun} disabled={running}>⚡ {running ? UI_COPY.runningMission : UI_COPY.runMission}</button><button className="tool-button pixel-button" type="button" onClick={onReset}>↻ {UI_COPY.reset}</button><span className="runner-boundary">Pure JS · No DOM · {project ? '2s' : '1.5s'} timeout</span></footer>
    </section>
  )
}
```

- [ ] **Step 6: Extract Learning Tools without changing state**

Move the existing hint/solution/system-warning JSX into `LearningTools.jsx`. Keep exactly these callback rules:

```jsx
export default function LearningTools({ challenge, hintIndex, solutionOpen, onNextHint, onToggleSolution, onApplySolution }) {
  const lastHint = hintIndex >= challenge.hints.length - 1
  return (
    <div className="learning-tools">
      <section className="hint-card pixel-frame"><header><strong>💡 ไอเทมคำใบ้</strong><span>เปิดทีละใบโดยไม่เสีย XP</span></header>{hintIndex >= 0 ? <ol className="hint-list">{challenge.hints.slice(0, hintIndex + 1).map((hint) => <li key={hint}>{hint}</li>)}</ol> : <p>อ่านเป้าหมายและ Battle Log ก่อน แล้วค่อยเปิดคำใบ้เมื่อจำเป็น</p>}<button className="pixel-button" type="button" onClick={onNextHint} disabled={lastHint}>{hintIndex < 0 ? 'เปิดคำใบ้แรก' : lastHint ? 'เปิดครบแล้ว' : 'คำใบ้ถัดไป'}</button></section>
      <section className="solution-card pixel-frame"><header><strong>📜 Strategy Scroll</strong><span>{challenge.example ? 'ตัวอย่างข้อแรกเปิดไว้ให้เรียนตาม' : 'เปิดเมื่ออยากเปรียบเทียบแนวคิด'}</span></header><p>{challenge.explanation}</p><button className="pixel-button" type="button" onClick={onToggleSolution}>{solutionOpen ? 'ซ่อนเฉลย' : 'ดูเฉลย'}</button>{solutionOpen && <div className="solution-code"><div><span>SECURE SOLUTION</span><button type="button" onClick={onApplySolution}>ใส่ใน Editor</button></div><pre><code>{challenge.solution}</code></pre></div>}</section>
      <aside className="server-boundary"><span aria-hidden="true">!</span><p><strong>ประกาศจากระบบ:</strong> Lab ใช้ mock data ใน browser เท่านั้น ระบบจริงต้อง validate, authenticate และ authorize ซ้ำที่ server ทุก request</p></aside>
    </div>
  )
}
```

- [ ] **Step 7: Recompose `ChallengeWorkspace` with stateless children**

Keep all existing state and functions. Replace its return with this order:

```jsx
<div className={`challenge-workspace ${project ? 'project-workspace' : ''}`} style={{ '--accent': accent }}>
  <QuestLog challenge={challenge} project={project} isComplete={isComplete} />
  <LearningGuide challengeId={challenge.id} guide={courseGuides[challenge.id]} />
  <section className="syntax-lens" aria-labelledby={`syntax-${challenge.id}`}>
    <div className="mini-heading">
      <span aria-hidden="true">🔎</span>
      <div><strong id={`syntax-${challenge.id}`}>Syntax Lens</strong><small>ส่วนนี้ของโค้ดหมายถึงอะไร?</small></div>
    </div>
    <div className="syntax-grid">
      {challenge.syntax.map(([syntax, description]) => (
        <article key={syntax}><code>{syntax}</code><p>{description}</p></article>
      ))}
    </div>
  </section>
  <div className="battle-workbench">
    <CodeBattleConsole code={code} lineCount={lineCount} running={running} project={project} onCodeChange={(event) => setCode(event.target.value)} onKeyDown={handleEditorKeyDown} onRun={compileAndTest} onReset={() => { setCode(challenge.starterCode); setResult(null) }} />
    <BattleLog result={result} running={running} formatOutput={formatOutput} />
  </div>
  {result?.passed && <section className="victory-banner" role="status"><span aria-hidden="true">✦</span><div><strong>{UI_COPY.missionCleared}</strong><h2>{UI_COPY.testsPassed}</h2><p>รับ +{project ? 500 : 100} XP</p></div>{onNext && <button type="button" onClick={onNext}>{UI_COPY.nextMission} →</button>}</section>}
  <LearningTools challenge={challenge} hintIndex={hintIndex} solutionOpen={solutionOpen} onNextHint={showNextHint} onToggleSolution={() => setSolutionOpen((open) => !open)} onApplySolution={() => { setCode(challenge.solution); setResult(null) }} />
</div>
```


Replace `LabPage` with the complete composition below; Final Project keeps a boss-specific header but reuses `ChallengeWorkspace`.

```jsx
function LabPage({ labIndex, exerciseIndex, completed, selectExercise, completeChallenge, goBack, goNextLab }) {
  const lab = labs[labIndex]
  const challenge = lab.exercises[exerciseIndex]
  function nextChallenge() {
    if (exerciseIndex < lab.exercises.length - 1) selectExercise(exerciseIndex + 1)
    else goNextLab()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <>
      <QuestHeader lab={lab} exerciseIndex={exerciseIndex} completed={completed} selectExercise={selectExercise} onBack={goBack} />
      <ChallengeWorkspace key={challenge.id} challenge={challenge} accent={lab.color} isComplete={completed.has(challenge.id)} completeChallenge={completeChallenge} onNext={nextChallenge} />
    </>
  )
}
```

- [ ] **Step 8: Update Beginner Guide labels**

Change visual text only:

```jsx
<h3 id={`guide-${challengeId}`}>Quest Guide: ทำภารกิจไปพร้อมกันทีละขั้น</h3>
<h4>เตรียมตัวก่อนเริ่ม</h4>
<h4>เส้นทางภารกิจ</h4>
```

Keep `beforeYouCode`, `steps`, order, warning, syntax, why, and checkpoint rendering unchanged.

- [ ] **Step 9: Verify Task 5**

Run: `node tests/battle-log.test.js`  
Expected: 3 tests pass.

Run: `npm test` and `npm run lint`  
Expected: all pass.

Checkpoint: Lab and Final runner flows use the new Quest/Console/Battle components and all result states are Thai.

---

### Task 6: Pixel Lab Styling, Motion, Night Palette, and Responsive Layout

**Files:**
- Create: `src/styles/pixel-lab.css`
- Create: `src/styles/pixel-motion.css`
- Create: `src/styles/pixel-responsive.css`
- Create: `tests/pixel-ui.test.js`
- Modify: `src/main.jsx`
- Modify: `src/styles.css`
- Modify: `tests/typography.test.js`

**Interfaces:**
- Produces: class contracts used by Tasks 3–5.
- Consumes: semantic tokens from `pixel-tokens.css`.
- Must preserve exact font-floor variables from existing `styles.css`.

- [ ] **Step 1: Write failing CSS contract tests**

```js
// tests/pixel-ui.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (name) => readFileSync(new URL(`../src/styles/${name}`, import.meta.url), 'utf8')
const tokens = read('pixel-tokens.css')
const shell = read('pixel-shell.css')
const map = read('pixel-map.css')
const lab = read('pixel-lab.css')
const motion = read('pixel-motion.css')
const responsive = read('pixel-responsive.css')

test('defines both semantic theme palettes', () => {
  assert.match(tokens, /data-theme="light"/)
  assert.match(tokens, /data-theme="dark"/)
  for (const name of ['--pixel-page', '--pixel-surface', '--pixel-ink', '--pixel-border', '--pixel-accent', '--pixel-editor']) {
    assert.ok(tokens.split(name).length >= 3, `${name} must exist in both themes`)
  }
})

test('provides pixel focus, map, lab, and console contracts', () => {
  assert.match(shell, /:focus-visible/)
  assert.match(map, /\.archipelago-map/)
  assert.match(lab, /\.learning-guide/)
  assert.match(lab, /\.battle-workbench/)
  assert.match(lab, /\.battle-log/)
})

test('stacks guide and workbench on mobile without shrinking fonts', () => {
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)/)
  assert.match(responsive, /\.guide-step\s*\{[^}]*grid-template-columns:\s*1fr/)
  assert.match(responsive, /\.battle-workbench\s*\{[^}]*grid-template-columns:\s*1fr/)
})

test('turns off decorative motion for reduced-motion users', () => {
  assert.match(motion, /prefers-reduced-motion:\s*reduce/)
  assert.match(motion, /animation-duration:\s*0\.01ms/)
})
```

- [ ] **Step 2: Run CSS tests and confirm RED**

Run: `node tests/pixel-ui.test.js`  
Expected: FAIL because pixel Lab/motion/responsive files are missing.

- [ ] **Step 3: Implement Lab and Guide styling**

```css
/* src/styles/pixel-lab.css */
.quest-header, .quest-log, .learning-guide, .syntax-lens, .code-battle-console, .battle-log, .hint-card, .solution-card, .server-boundary { border: 3px solid var(--pixel-border); border-radius: 0; color: var(--pixel-ink); background: var(--pixel-surface); box-shadow: 5px 5px 0 var(--pixel-shadow); }
.quest-header { margin-bottom: 24px; padding: 20px; }
.quest-header-title { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: center; }
.quest-log { position: relative; max-width: 900px; margin: 0 auto 28px; padding: 24px; }
.quest-log::before { content: "QUEST LOG"; position: absolute; top: -14px; left: 18px; padding: 4px 8px; border: 2px solid var(--pixel-border); font-family: var(--pixel-font); background: var(--pixel-warning); }
.learning-guide { margin: 28px 0; padding: 28px; }
.guide-heading h3, .guide-step h5, .before-code h4, .guide-steps > h4 { color: var(--pixel-ink); }
.before-code, .guide-step { border: 2px solid var(--pixel-border); border-radius: 0; background: var(--pixel-elevated); box-shadow: 3px 3px 0 var(--pixel-shadow); }
.guide-step-number { border: 2px solid var(--pixel-border); border-radius: 0; color: #07130b; background: var(--pixel-warning); }
.guide-reason { background: color-mix(in srgb, var(--pixel-warning) 25%, var(--pixel-elevated)); }
.guide-checkpoint { background: color-mix(in srgb, var(--pixel-accent) 20%, var(--pixel-elevated)); }
.guide-syntax { border: 2px solid var(--pixel-border); border-radius: 0; color: #ddf8dd; background: var(--pixel-editor); }
.battle-workbench { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(360px, .92fr); border: 3px solid var(--pixel-border); box-shadow: 6px 6px 0 var(--pixel-shadow); }
.code-battle-console, .battle-log { min-width: 0; border: 0; box-shadow: none; }
.code-battle-console { border-right: 3px solid var(--pixel-border); background: var(--pixel-editor); }
.code-battle-console > header, .battle-log > header { min-height: 48px; padding: 12px 16px; color: #e8f8de; background: #152015; }
.editor-area textarea { color: #e8f8de; background: var(--pixel-editor); }
.battle-log { background: var(--pixel-output); }
.battle-log-body { min-height: 360px; padding: 16px; color: #e8f8de; }
.test-list article { border: 2px solid color-mix(in srgb, var(--pixel-border) 60%, transparent); border-radius: 0; background: color-mix(in srgb, var(--pixel-output) 80%, #ffffff 4%); }
.victory-banner { border: 3px solid var(--pixel-border); border-radius: 0; background: color-mix(in srgb, var(--pixel-accent) 25%, var(--pixel-surface)); box-shadow: 5px 5px 0 var(--pixel-shadow); }
.learning-tools .server-boundary { grid-column: 1 / -1; }
.glossary-grid article, .search-box { border: 3px solid var(--pixel-border); border-radius: 0; color: var(--pixel-ink); background: var(--pixel-surface); box-shadow: 4px 4px 0 var(--pixel-shadow); }
```

- [ ] **Step 4: Implement motion with reduced-motion protection**

```css
/* src/styles/pixel-motion.css */
:root { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
.game-shell, .pixel-frame, .quest-log, .learning-guide, .battle-log, button { transition: color 160ms steps(2), background-color 160ms steps(2), border-color 160ms steps(2), box-shadow 160ms steps(2); }
.map-node--active { animation: node-float 1.8s steps(3) infinite; transform-box: fill-box; transform-origin: center; }
.map-node--active rect { animation: node-pulse 1.2s steps(2) infinite; }
.pixel-loader { display: block; width: 160px; height: 14px; border: 2px solid currentColor; background: linear-gradient(90deg, var(--pixel-accent) 0 34%, transparent 34%); animation: loader-sweep .8s steps(4) infinite; }
.test-list article { animation: result-enter 240ms steps(3) both; animation-delay: calc(var(--result-index) * 70ms); }
.victory-banner { animation: victory-pop 420ms steps(4) both; }
@keyframes node-float { 50% { translate: 0 -2px; } }
@keyframes node-pulse { 50% { stroke-width: 2; } }
@keyframes loader-sweep { to { background-position: 160px 0; } }
@keyframes result-enter { from { opacity: 0; translate: 0 8px; } }
@keyframes victory-pop { 0% { scale: .96; } 60% { scale: 1.02; } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { scroll-behavior: auto !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
}
```

- [ ] **Step 5: Implement desktop/tablet/mobile responsive rules**

```css
/* src/styles/pixel-responsive.css */
@media (max-width: 1000px) {
  .game-stage { margin-left: 0; padding-bottom: 100px; }
  .game-sidebar { top: auto; right: 12px; bottom: 38px; left: 12px; display: block; width: auto; height: 62px; padding: 7px; border: 3px solid var(--pixel-border); }
  .game-sidebar > h2, .guardian-card, .sidebar-progress { display: none; }
  .game-sidebar nav { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
  .game-sidebar nav button { min-height: 42px; }
  .world-layout, .battle-workbench { grid-template-columns: 1fr; }
  .world-status-stack { grid-template-columns: 1fr 1fr; }
  .code-battle-console { border-right: 0; border-bottom: 3px solid var(--pixel-border); }
}
@media (max-width: 720px) {
  .system-bar { grid-template-columns: 1fr auto; padding: 8px 10px; }
  .system-status { display: none; }
  .xp-counter { font-size: 14px; }
  .game-stage { padding: 18px 14px 110px; }
  .archipelago-map { display: none; }
  .mobile-quest-path { display: grid; gap: 12px; padding: 18px; }
  .mobile-quest-path button { display: grid; grid-template-columns: 42px 1fr; align-items: center; min-height: 58px; border: 2px solid var(--pixel-border); color: var(--pixel-ink); background: var(--pixel-elevated); box-shadow: 3px 3px 0 var(--pixel-shadow); text-align: left; }
  .world-status-stack { grid-template-columns: 1fr; }
  .learning-guide { padding: 18px; }
  .guide-heading, .before-code dl, .guide-step, .battle-workbench, .learning-tools { grid-template-columns: 1fr; }
  .guide-syntax { width: 100%; }
  .project-requirements { grid-template-columns: 1fr; }
  .game-footer { display: none; }
}
```

- [ ] **Step 6: Import all final style layers**

```js
// src/main.jsx import order
import '@fontsource/pixelify-sans/700.css'
import './styles.css'
import './styles/pixel-tokens.css'
import './styles/pixel-shell.css'
import './styles/pixel-map.css'
import './styles/pixel-lab.css'
import './styles/pixel-motion.css'
import './styles/pixel-responsive.css'
```

Keep `styles.css` unchanged as the compatibility/font-floor base. All new pixel files load later and must provide the explicit overriding selectors; do not delete legacy rules during this task.

- [ ] **Step 7: Update typography tests to aggregate the CSS layers**

Read `styles.css`, `pixel-tokens.css`, `pixel-lab.css`, and `pixel-responsive.css` into one `css` string before running existing regex assertions. Keep all existing floor assertions.

```js
const css = [
  '../src/styles.css',
  '../src/styles/pixel-tokens.css',
  '../src/styles/pixel-lab.css',
  '../src/styles/pixel-responsive.css',
].map((path) => readFileSync(new URL(path, import.meta.url), 'utf8')).join('\n')
```

- [ ] **Step 8: Verify Task 6**

Run: `node tests/pixel-ui.test.js`  
Expected: 4 tests pass.

Run: `node tests/typography.test.js`  
Expected: approved typography tests pass.

Run: `npm test && npm run lint && npm run build`  
Expected: all pass; Vite builds the locally bundled font and all CSS layers.

Checkpoint: both themes, full pixel visual language, motion, focus, Lab UI, and responsive fallbacks are implemented.

---

### Task 7: Final Project, Glossary, Browser QA, and Durable Documentation

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/styles/pixel-lab.css`
- Modify: `src/styles/pixel-responsive.css`
- Modify: `README.md`
- Modify: `SKILL.md`
- Test: all test files and browser flows

**Interfaces:**
- Consumes every component and token contract from Tasks 1–6.
- Produces the final integrated app and durable project handoff.

- [ ] **Step 1: Complete Final Boss and Glossary presentation**

Use the shared shell and pixel frame styles. Final Project must render:

```jsx
<section className="boss-header">
  <button className="back-button pixel-button" type="button" onClick={goBack}>← กลับแผนที่</button>
  <BiomeEmblem biome="boss" label="Boss Fortress" />
  <span>FINAL PROJECT · 500 XP</span>
  <h1>Secure Docs: Final Boss</h1>
  <p>{finalProject.subtitle}</p>
  <div className="readiness-meter" aria-label={`ผ่าน Lab แล้ว ${clearedCount} จาก 5`}><span style={{ width: `${(clearedCount / 5) * 100}%` }} /></div>
</section>
```

Glossary keeps query/filter state and data, using this complete composition:

```jsx
function GlossaryPage({ goBack }) {
  const [query, setQuery] = useState('')
  const filtered = glossary.filter(([term, definition]) => (term + ' ' + definition).toLowerCase().includes(query.toLowerCase()))
  return (
    <section className="glossary-page pixel-glossary">
      <button className="back-button pixel-button" type="button" onClick={goBack}>← กลับแผนที่</button>
      <header className="glossary-heading">
        <span>SECURITY DATABASE</span>
        <h1>คลังคำศัพท์ Security</h1>
        <p>ค้นคำที่เจอในภารกิจ พร้อมคำอธิบายที่นำไปใช้ได้จริง</p>
        <label className="search-box"><span aria-hidden="true">⌕</span><span className="sr-only">ค้นหาคำศัพท์</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหา AuthN, Session, Allowlist..." /></label>
      </header>
      <div className="glossary-grid">{filtered.map(([term, definition], index) => <article key={term}><span>{String(index + 1).padStart(2, '0')}</span><h2>{term}</h2><p>{definition}</p></article>)}</div>
      {filtered.length === 0 && <p className="no-results">ยังไม่มีคำนี้ในคลัง ลองค้นด้วยคำที่สั้นลงนะ</p>}
    </section>
  )
}
```

- [ ] **Step 2: Add final theme-specific and boss styles**

```css
.boss-header { padding: 28px; border: 3px solid var(--pixel-border); color: var(--pixel-ink); background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--pixel-danger) 18%, var(--pixel-surface)) 0 12px, var(--pixel-surface) 12px 24px); box-shadow: 6px 6px 0 var(--pixel-shadow); text-align: center; }
.boss-header .biome-emblem { margin-inline: auto; }
.readiness-meter { width: min(520px, 100%); height: 20px; margin: 18px auto; padding: 3px; border: 2px solid var(--pixel-border); background: var(--pixel-page); }
.readiness-meter span { display: block; height: 100%; background: repeating-linear-gradient(90deg, var(--pixel-warning) 0 12px, transparent 12px 14px); }
:root[data-theme="dark"] .archipelago-map { filter: saturate(.86) brightness(.82); }
:root[data-theme="dark"] .boss-header { box-shadow: 6px 6px 0 var(--pixel-shadow), 0 0 24px color-mix(in srgb, var(--pixel-danger) 35%, transparent); }
```

- [ ] **Step 3: Run fresh automated verification**

Run: `npm test`  
Expected: every test passes, including Guide coverage, official solutions, Thai labels, theme, shell, map, Battle Log, typography, and CSS contracts.

Run: `npm run lint`  
Expected: exit 0.

Run: `npm run build`  
Expected: production build succeeds with no unresolved font or CSS assets.

- [ ] **Step 4: Browser QA the Light desktop flow**

Start: `npm run dev -- --host 127.0.0.1`.

Using the in-app browser:

1. Open `http://127.0.0.1:5173/`.
2. Confirm World Map, original Byte Guardian, five Lab nodes, Boss Fortress, Mission Card, and Trainer Status.
3. Select a different map node and confirm the Mission Card changes without navigation.
4. Enter Lab 1 question 2.
5. Confirm Quest Log → Beginner Guide → Syntax Lens → Code Battle Console order.
6. Confirm five TODO markers and five Guide steps.
7. Run starter code; expect `ตรวจโค้ดอีกครั้ง`, Thai test labels, `ค่าที่ควรได้`, and `ค่าที่ได้รับ`.
8. Open one hint, reveal/apply solution, run again; expect `ผ่านทั้งหมด` and `ภารกิจสำเร็จ`.

- [ ] **Step 5: Browser QA Night Mode and persistence**

1. Toggle Night Mode with the system-bar control.
2. Confirm `document.documentElement.dataset.theme === 'dark'`.
3. Reload and confirm Night Mode remains before interaction.
4. Check Guide copy 19px, editor 17px, controls at least 16px, metadata at least 14px.
5. Confirm keyboard focus is visible on theme, navigation, map node, run, hint, and solution controls.
6. Confirm browser console has no errors.

- [ ] **Step 6: Browser QA mobile 390×844**

1. Set viewport to 390×844.
2. Confirm SVG map is replaced by the vertical mobile quest path.
3. Confirm World Map/Mission Card/Trainer Status are single-column.
4. Enter a Lab and confirm Guide, editor, and Battle Log stack.
5. Confirm `scrollWidth <= clientWidth`.
6. Confirm bottom navigation remains inside the viewport and does not cover Run/Hint/Solution controls.
7. Test theme toggle in mobile Night and Light Mode.
8. Reset viewport and finalize browser tabs.

- [ ] **Step 7: Update durable documentation**

Add to `README.md`:

```markdown
- Cyber Archipelago Pixel RPG World Map and Quest/Battle Lab interface
- Light/Night Mode follows the system on first use and remembers an explicit choice
- Compile/Test statuses and all test-case labels are Thai
- Original code-native Byte Guardian and biome emblems
```

Add to `SKILL.md`:

```markdown
- Pixel UI components live in `src/components/game`; visual layers live in `src/styles/pixel-*.css` and load after `src/styles.css`.
- Theme helpers live in `src/theme.js` and `src/hooks/useTheme.js`; the saved key is `secure-quest-theme`, with system preference as the unsaved fallback.
- Learner-facing runner copy lives in `src/ui-copy.js`; all `course.js` test labels must contain Thai.
- Preserve the original SVG/CSS asset rule, typography floors, reduced-motion behavior, and 390×844 no-overflow contract.
```

- [ ] **Step 8: Final verification checkpoint**

Run again after docs:

```bash
npm test
npm run lint
npm run build
```

Expected: tests pass, lint exit 0, production build exit 0. Record Browser QA evidence for Light desktop, Night persistence, and 390×844 mobile. Stop the development server.

Checkpoint: the approved Pixel RPG, Thai localization, theme, animation, accessibility, responsive, and documentation acceptance criteria are all satisfied.

