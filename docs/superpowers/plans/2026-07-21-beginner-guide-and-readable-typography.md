# Beginner Guide and Readable Typography Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Secure Quest readable at an extra-large default size and add an always-visible, exercise-specific beginner guide to all 25 lab challenges and the Final Project.

**Architecture:** Keep executable challenge data in `course.js`, put authored teaching copy in a guide map keyed by challenge ID, validate that map with pure functions and Node tests, and render it through one focused React component inside `ChallengeWorkspace`. Apply a final typography layer after the existing theme so the visual redesign does not change compiler, XP, or progress behavior.

**Tech Stack:** React 18, JavaScript ES modules, Vite 6, Node 20 built-in test runner, CSS.

## Global Constraints

- The application remains frontend-only with no backend, database, real authentication, or real authorization state.
- All 25 lab exercises and `final-project` receive manually authored, challenge-specific guides.
- Lab guides contain 4–7 steps; the Final Project contains 6–8 steps.
- Worked examples use `walkthrough`; all other activities use `practice`.
- The new default sizes are body 18px, guide copy 19px, guide headings 20–22px, code 17px, controls at least 16px, and metadata at least 14px.
- Guide content remains visible above Syntax Lens and the Editor. Hints remain progressive and solutions retain their existing behavior.
- Do not modify runner restrictions, challenge tests, correct solutions, XP, progress persistence, or course order.
- Do not initialize Git or create commits because this workspace has no `.git` directory.

---

## File Map

- Create `src/guide-validator.js`: pure schema and course-coverage validation.
- Create `src/data/course-guides.js`: 26 manually authored guide records.
- Create `src/components/LearningGuide.jsx`: guide and missing-guide UI.
- Create `tests/guide-validator.test.js`: validator red/green unit tests.
- Create `tests/course-guides.test.js`: real-course coverage, progression, numbered-marker, and solution-regression tests.
- Create `tests/learning-guide.test.js`: server-rendered component behavior tests through Vite SSR.
- Create `tests/typography.test.js`: exact design-token and selector regression tests.
- Modify `src/data/course.js`: align non-example starter comments with numbered guide steps.
- Modify `src/App.jsx`: look up and render a guide before Syntax Lens.
- Modify `src/styles.css`: add guide design and extra-large typography overrides.
- Modify `package.json`: add the Node test command.
- Modify `README.md` and `SKILL.md`: document the durable guide architecture and verification command.

---

### Task 1: Guide validation contract

**Files:**
- Create: `tests/guide-validator.test.js`
- Create: `src/guide-validator.js`
- Modify: `package.json`

**Interfaces:**
- Produces: `validateGuide(guide, { minSteps, maxSteps }) => string[]`
- Produces: `validateCourseGuides(labs, finalProject, guides) => string[]`
- Consumes: course objects shaped like the existing `labs` and `finalProject` exports.

- [ ] **Step 1: Add the test command**

Add this script without changing existing scripts:

```json
"test": "node --test"
```

- [ ] **Step 2: Write the failing validator tests**

Create `tests/guide-validator.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { validateGuide } from '../src/guide-validator.js'

const validStep = {
  title: 'ประกาศตัวแปร',
  instruction: 'สร้างตัวแปรสำหรับเก็บค่าที่จัดรูปแล้ว',
  syntax: 'const normalized = ...',
  why: 'เพื่อใช้ค่าเดียวกันในการตรวจและส่งกลับ',
  checkpoint: 'normalized เป็น string ที่ไม่มีช่องว่างหัวท้าย',
}

const validGuide = {
  mode: 'practice',
  beforeYouCode: {
    input: 'รับค่าชื่อจาก parameter value',
    output: 'คืน object ที่มี ok และ value',
    example: '"  Mira  " → { ok: true, value: "Mira" }',
  },
  steps: Array.from({ length: 4 }, (_, index) => ({
    ...validStep,
    title: `${index + 1}. ${validStep.title}`,
  })),
}

test('accepts a complete practice guide', () => {
  assert.deepEqual(validateGuide(validGuide, { minSteps: 4, maxSteps: 7 }), [])
})

test('reports missing before-you-code and step fields', () => {
  const errors = validateGuide({
    mode: 'practice',
    beforeYouCode: { input: '', output: '', example: '' },
    steps: [{ title: '', instruction: '', syntax: '', why: '', checkpoint: '' }],
  }, { minSteps: 4, maxSteps: 7 })

  assert.ok(errors.some((error) => error.includes('beforeYouCode.input')))
  assert.ok(errors.some((error) => error.includes('steps must contain 4-7 items')))
  assert.ok(errors.some((error) => error.includes('steps[0].checkpoint')))
})

test('rejects an unsupported mode', () => {
  const errors = validateGuide({ ...validGuide, mode: 'locked-wizard' })
  assert.ok(errors.some((error) => error.includes('mode')))
})
```

- [ ] **Step 3: Run the test and observe RED**

Run: `npm test -- tests/guide-validator.test.js`

Expected: FAIL because `src/guide-validator.js` does not exist.

- [ ] **Step 4: Implement the validator**

Create `src/guide-validator.js`:

```js
const BEFORE_FIELDS = ['input', 'output', 'example']
const STEP_FIELDS = ['title', 'instruction', 'syntax', 'why', 'checkpoint']

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

export function validateGuide(guide, { minSteps = 4, maxSteps = 8 } = {}) {
  if (!guide || typeof guide !== 'object') return ['guide must be an object']

  const errors = []
  if (!['walkthrough', 'practice'].includes(guide.mode)) {
    errors.push('mode must be walkthrough or practice')
  }

  for (const field of BEFORE_FIELDS) {
    if (!hasText(guide.beforeYouCode?.[field])) {
      errors.push(`beforeYouCode.${field} must contain text`)
    }
  }

  if (!Array.isArray(guide.steps) || guide.steps.length < minSteps || guide.steps.length > maxSteps) {
    errors.push(`steps must contain ${minSteps}-${maxSteps} items`)
  }

  for (const [index, step] of (guide.steps ?? []).entries()) {
    for (const field of STEP_FIELDS) {
      if (!hasText(step?.[field])) errors.push(`steps[${index}].${field} must contain text`)
    }
  }

  return errors
}

function numberedTodoMarkers(code) {
  return [...String(code).matchAll(/TODO\s+(\d+)/g)].map((match) => Number(match[1]))
}

export function validateCourseGuides(labs, finalProject, guides) {
  const labChallenges = labs.flatMap((lab) => lab.exercises.map((challenge) => ({ challenge, lab })))
  const activities = [...labChallenges, { challenge: finalProject, lab: null }]
  const expectedIds = new Set(activities.map(({ challenge }) => challenge.id))
  const errors = []

  for (const id of Object.keys(guides)) {
    if (!expectedIds.has(id)) errors.push(`${id}: guide has no matching activity`)
  }

  for (const { challenge, lab } of activities) {
    const guide = guides[challenge.id]
    if (!guide) {
      errors.push(`${challenge.id}: guide is missing`)
      continue
    }

    const minSteps = challenge.id === finalProject.id ? 6 : 4
    const maxSteps = challenge.id === finalProject.id ? 8 : 7
    for (const error of validateGuide(guide, { minSteps, maxSteps })) {
      errors.push(`${challenge.id}: ${error}`)
    }

    const expectedMode = challenge.example ? 'walkthrough' : 'practice'
    if (guide.mode !== expectedMode) errors.push(`${challenge.id}: mode must be ${expectedMode}`)

    if (!challenge.example) {
      const markers = numberedTodoMarkers(challenge.starterCode)
      const expectedMarkers = Array.from({ length: guide.steps.length }, (_, index) => index + 1)
      if (JSON.stringify(markers) !== JSON.stringify(expectedMarkers)) {
        errors.push(`${challenge.id}: numbered TODO markers must be 1-${guide.steps.length}`)
      }
    }

    if (lab?.number <= 2 && guide.steps.length < 5) {
      errors.push(`${challenge.id}: Labs 1-2 require at least 5 steps`)
    }
  }

  return errors
}
```

- [ ] **Step 5: Run the validator tests and observe GREEN**

Run: `npm test -- tests/guide-validator.test.js`

Expected: 3 tests pass, 0 fail.

- [ ] **Step 6: Run lint for the task checkpoint**

Run: `npm run lint`

Expected: exit code 0 with no ESLint errors.

---

### Task 2: Author all guide content and align starter markers

**Files:**
- Create: `tests/course-guides.test.js`
- Create: `src/data/course-guides.js`
- Modify: `src/data/course.js`

**Interfaces:**
- Consumes: `labs`, `finalProject`, `validateCourseGuides`.
- Produces: `courseGuides: Record<string, LearningGuide>` keyed by all 26 activity IDs.

- [ ] **Step 1: Write the failing real-course coverage tests**

Create `tests/course-guides.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { labs, finalProject, totalLabExercises } from '../src/data/course.js'
import { courseGuides } from '../src/data/course-guides.js'
import { validateCourseGuides } from '../src/guide-validator.js'

test('provides a valid guide for all 25 exercises and the Final Project', () => {
  assert.equal(totalLabExercises, 25)
  assert.equal(Object.keys(courseGuides).length, 26)
  assert.deepEqual(validateCourseGuides(labs, finalProject, courseGuides), [])
})

test('uses detailed progression by lab', () => {
  for (const lab of labs) {
    for (const exercise of lab.exercises) {
      const guide = courseGuides[exercise.id]
      assert.equal(guide.mode, exercise.example ? 'walkthrough' : 'practice')
      if (lab.number <= 2) assert.ok(guide.steps.length >= 5)
      if (lab.number >= 4) assert.ok(guide.steps.length <= 5)
    }
  }
  assert.ok(courseGuides['final-project'].steps.length >= 6)
})

test('keeps every official solution passing its test cases', () => {
  const activities = [...labs.flatMap((lab) => lab.exercises), finalProject]
  for (const activity of activities) {
    const solutionFunction = new Function(
      `${activity.solution}; return ${activity.functionName};`,
    )()
    for (const testCase of activity.tests) {
      const actual = solutionFunction(...structuredClone(testCase.args))
      assert.deepEqual(actual, testCase.expected, `${activity.id}: ${testCase.label}`)
    }
  }
})
```

- [ ] **Step 2: Run the coverage test and observe RED**

Run: `npm test -- tests/course-guides.test.js`

Expected: FAIL because `src/data/course-guides.js` does not exist.

- [ ] **Step 3: Create the guide constructors and an empty map**

Start `src/data/course-guides.js` with:

```js
function step(title, instruction, syntax, why, checkpoint) {
  return { title, instruction, syntax, why, checkpoint }
}

function guide(mode, input, output, example, steps) {
  return {
    mode,
    beforeYouCode: { input, output, example },
    steps,
  }
}

export const courseGuides = {}

export { guide, step }
```

Run: `npm test -- tests/course-guides.test.js`

Expected: FAIL with 0 guides instead of 26 and missing-guide validation errors.

- [ ] **Step 4: Author the 26 guide records**

Replace the empty map with manually authored Thai entries. Use `guide(...)` and `step(...)`; do not derive copy from solutions at runtime. The exact coverage and instructional sequence is:

| ID | Before-you-code input → output example | Ordered step titles |
|---|---|---|
| 1-1 | `<b>Hello</b>` → the same text string | รู้จัก parameter `input`; แปลงด้วย `String`; ส่งค่าด้วย `return`; สังเกตว่าไม่ได้ execute HTML; กด Compile และอ่าน test |
| 1-2 | `"  Mira  "` → `{ ok: true, value: "Mira" }` | สร้าง `normalized`; แปลงเป็น string; ตัดช่องว่าง; ตรวจช่วง 2–40; คืน `{ ok, value }` |
| 1-3 | `"18"` → `true` | สร้าง `age`; แปลงด้วย `Number`; ตรวจ integer; ตรวจช่วง 13–120; คืนผลรวมเงื่อนไข |
| 1-4 | profile with forged role → object without role | สร้าง object ใหม่; เลือก displayName; เลือก bio; ใช้ fallback; ไม่คัดลอก role |
| 1-5 | unknown internal error → generic Thai message | สร้าง message allowlist; ใส่ public codes; อ่าน `error?.code`; ใช้ fallback; คืนข้อความสาธารณะ |
| 2-1 | account/password booleans → uniform auth result | อ่าน boolean inputs; คำนวณผลยืนยันตัวตน; รวม failure message; สร้าง success response; เปรียบเทียบ test cases |
| 2-2 | password + blocked list → boolean | ตรวจ type; ตรวจความยาว 15–64; normalize เพื่อเทียบ; ตรวจ blocklist; รวมเงื่อนไขทั้งหมด |
| 2-3 | login state + now → allow/deny boolean | ตรวจ state; อ่าน lockedUntil; อนุญาตเมื่อไม่มี lock; เทียบเวลาปัจจุบัน; คืน boolean |
| 2-4 | risk context → require-MFA boolean | อ่าน risk score; ตรวจ threshold; ตรวจ new device; ตรวจ privileged action; รวมด้วย OR |
| 2-5 | attempts + now → next lock state | เพิ่ม attempts; เก็บ nextAttempts; ตรวจ threshold 5; คำนวณ 300000ms; สร้าง state ใหม่; คืน state |
| 3-1 | user + document → can-view boolean | ปฏิเสธข้อมูลที่ขาด; ตรวจ admin; ตรวจ owner; รวมกฎอนุญาต; deny by default |
| 3-2 | user + document → can-edit boolean | guard user/document; ตรวจ admin; ตรวจ owner; ตรวจสถานะเอกสาร; คืน false เมื่อไม่ผ่าน |
| 3-3 | role + action → permission boolean | สร้าง permissions map; เลือกรายการตาม role; ตรวจ action; ใช้ optional chaining; fallback เป็น false |
| 3-4 | user + records → visible records | เริ่ม `filter`; อนุญาต public; ตรวจว่ามี user; ตรวจ owner/admin; คืน predicate boolean |
| 3-5 | user/resource/action → attribute decision | guard input; admin shortcut; จำกัด action เป็น view; เทียบ department; เทียบ clearance และ deny |
| 4-1 | session + now → active boolean | ตรวจ session; ตรวจ authenticated; ตรวจ finite expiry; เปรียบเทียบ now; บังคับ boolean |
| 4-2 | production boolean → cookie options | สร้าง options object; ตั้ง httpOnly; ตั้ง Secure ตาม environment; ตั้ง SameSite และ path |
| 4-3 | privilege event → rotate boolean | สร้าง event allowlist; ใส่ login/MFA/role change; ใช้ includes; unknown event เป็น false |
| 4-4 | session → cleared logout state | สร้าง object ใหม่; ล้าง sessionId; ล้าง user; ตั้ง authenticated false และ expiry 0 |
| 4-5 | method + cookie-auth flag → CSRF boolean | normalize method; สร้าง unsafe-method allowlist; ตรวจ cookie auth; ตรวจ method; รวมทั้งสองเงื่อนไข |
| 5-1 | event with secrets → redacted event | แยก password/token; เก็บ safe fields; สร้าง object ใหม่; ตรวจว่า secret หาย; คืนผล |
| 5-2 | internal error → public status/code | อ่าน public code; map known errors; คืน known response; สร้าง generic 500; ไม่ใช้ message/stack |
| 5-3 | origin + allowlist → exact-match boolean | ตรวจชนิดรายการ; ใช้ exact string; เรียก includes; ห้าม substring/wildcard shortcut |
| 5-4 | package health → allow/review/block | ตรวจ critical ก่อน; คืน block; ตรวจ maintenance/review; คืน review; ค่า default เป็น allow |
| 5-5 | raw event → four-field security event | สร้าง object ใหม่; เลือก type/userId/ip/timestamp; fallback anonymous; ไม่ spread ค่าอื่น; คืน event |
| final-project | request policy → `{ allowed, status, reason }` | destructure request; ตรวจ active session; คืน 401; allowlist request/action; สร้าง isAdmin/isOwner; บังคับ view/edit/delete; deny by default |

For every step, write all five fields in natural Thai. `syntax` is a short fragment only; it must not contain the activity's complete solution. `why` must connect the action to security or predictable program behavior. `checkpoint` must describe an observable intermediate value, not merely say “เสร็จแล้ว.”

- [ ] **Step 5: Align starter-code comments with guide steps**

For each non-example activity in `src/data/course.js`, replace the single generic comment with sequential markers matching its guide count. Keep the function signature and intentionally incomplete return. Example for `1-2`:

```js
starterCode: `function validateDisplayName(value) {
  // TODO 1: สร้างตัวแปร normalized
  // TODO 2: แปลง value เป็น string
  // TODO 3: ตัดช่องว่างหัวท้าย
  // TODO 4: ตรวจความยาว 2-40 ตัว
  // TODO 5: คืน { ok, value: normalized }
  return { ok: false, value }
}`,
```

For the Final Project, number the existing mission comments `TODO 1` through `TODO 7` in the same order as its guide. Do not add TODO markers to the five worked examples because their code is already complete.

- [ ] **Step 6: Run course tests and observe GREEN**

Run: `npm test -- tests/course-guides.test.js`

Expected: 3 tests pass, 0 fail, and the official solutions remain unchanged.

- [ ] **Step 7: Run the whole suite and lint**

Run: `npm test`

Expected: all validator and course-guide tests pass.

Run: `npm run lint`

Expected: exit code 0.

---

### Task 3: Render the guide above the editor

**Files:**
- Create: `tests/learning-guide.test.js`
- Create: `src/components/LearningGuide.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `challengeId: string`, `guide: LearningGuide | undefined`.
- Produces: an always-visible `.learning-guide` section or a `.guide-warning[role="alert"]` fallback.

- [ ] **Step 1: Write failing server-render tests**

Create `tests/learning-guide.test.js`:

```js
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let viteServer
let LearningGuide

before(async () => {
  viteServer = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: LearningGuide } = await viteServer.ssrLoadModule('/src/components/LearningGuide.jsx'))
})

after(async () => {
  await viteServer?.close()
})

const guide = {
  mode: 'practice',
  beforeYouCode: {
    input: 'รับ value',
    output: 'คืน object',
    example: 'Mira → { ok: true }',
  },
  steps: [{
    title: 'ประกาศตัวแปร',
    instruction: 'สร้างตัวแปร normalized',
    syntax: 'const normalized = ...',
    why: 'ใช้ค่าที่จัดรูปแล้วเพียงค่าเดียว',
    checkpoint: 'normalized เป็น string',
  }],
}

test('renders before-you-code content and every step field', () => {
  const html = renderToStaticMarkup(React.createElement(LearningGuide, { challengeId: '1-2', guide }))
  assert.match(html, /ก่อนเริ่มเขียน/)
  assert.match(html, /ทำตามทีละขั้น/)
  assert.match(html, /const normalized =/)
  assert.match(html, /ทำไมต้องทำ/)
  assert.match(html, /เช็กตัวเอง/)
})

test('renders a non-blocking warning when guide data is missing', () => {
  const html = renderToStaticMarkup(React.createElement(LearningGuide, { challengeId: 'missing' }))
  assert.match(html, /role="alert"/)
  assert.match(html, /ไกด์ของข้อนี้ยังไม่สมบูรณ์/)
})
```

- [ ] **Step 2: Run the component test and observe RED**

Run: `npm test -- tests/learning-guide.test.js`

Expected: FAIL because `LearningGuide.jsx` does not exist.

- [ ] **Step 3: Implement `LearningGuide`**

Create `src/components/LearningGuide.jsx`:

```jsx
export default function LearningGuide({ challengeId, guide }) {
  if (!guide?.beforeYouCode || !Array.isArray(guide.steps)) {
    return (
      <section className="guide-warning" role="alert">
        <span aria-hidden="true">🧭</span>
        <div>
          <strong>ไกด์ของข้อนี้ยังไม่สมบูรณ์</strong>
          <p>คุณยังใช้ Editor, Test Results, Hint และเฉลยได้ตามปกติ</p>
        </div>
      </section>
    )
  }

  const { beforeYouCode, steps, mode } = guide
  return (
    <section className="learning-guide" aria-labelledby={`guide-${challengeId}`}>
      <header className="guide-heading">
        <div><span aria-hidden="true">🧭</span></div>
        <div>
          <span className="guide-mode">{mode === 'walkthrough' ? 'ดูตัวอย่างไปทีละบรรทัด' : 'เขียนตามลำดับนี้ได้เลย'}</span>
          <h3 id={`guide-${challengeId}`}>Beginner Guide: ทำไปพร้อมกันทีละขั้น</h3>
          <p>ไม่ต้องจำทุกอย่างในครั้งเดียว อ่านหนึ่งขั้น แล้วกลับไปเขียนหนึ่งส่วนใน Editor</p>
        </div>
      </header>

      <div className="before-code">
        <h4>ก่อนเริ่มเขียน</h4>
        <dl>
          <div><dt>📥 Input ที่ได้รับ</dt><dd>{beforeYouCode.input}</dd></div>
          <div><dt>📤 Output ที่ต้องคืน</dt><dd>{beforeYouCode.output}</dd></div>
          <div><dt>🧪 ตัวอย่าง</dt><dd><code>{beforeYouCode.example}</code></dd></div>
        </dl>
      </div>

      <div className="guide-steps">
        <h4>ทำตามทีละขั้น</h4>
        <ol>
          {steps.map((item, index) => (
            <li className="guide-step" key={`${challengeId}-${item.title}`}>
              <span className="guide-step-number" aria-hidden="true">{index + 1}</span>
              <div className="guide-step-copy">
                <h5>{item.title}</h5>
                <p>{item.instruction}</p>
                <div className="guide-reason"><strong>ทำไมต้องทำ</strong><p>{item.why}</p></div>
                <div className="guide-checkpoint"><strong>เช็กตัวเอง</strong><p>{item.checkpoint}</p></div>
              </div>
              <pre className="guide-syntax"><code>{item.syntax}</code></pre>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run the component tests and observe GREEN**

Run: `npm test -- tests/learning-guide.test.js`

Expected: 2 tests pass, 0 fail.

- [ ] **Step 5: Integrate the component into `ChallengeWorkspace`**

Add imports in `src/App.jsx`:

```jsx
import LearningGuide from './components/LearningGuide'
import { courseGuides } from './data/course-guides'
```

Render it immediately after `</section>` for `.mission-brief` and before `.syntax-lens`:

```jsx
<LearningGuide challengeId={challenge.id} guide={courseGuides[challenge.id]} />
```

Do not pass setters, completion callbacks, code, results, or solution state into this component.

- [ ] **Step 6: Run all automated checks for the task checkpoint**

Run: `npm test`

Expected: all tests pass.

Run: `npm run lint`

Expected: exit code 0.

Run: `npm run build`

Expected: Vite production build exits 0. On Windows, approve the existing scoped `npm run build` escalation if esbuild reports `spawn EPERM`.

---

### Task 4: Apply extra-large typography and responsive guide layout

**Files:**
- Create: `tests/typography.test.js`
- Modify: `src/styles.css`

**Interfaces:**
- Produces CSS custom properties: `--font-body`, `--font-guide`, `--font-step-title`, `--font-code`, `--font-control`, `--font-meta`.
- Produces responsive classes consumed by `LearningGuide.jsx`.

- [ ] **Step 1: Write the failing typography contract test**

Create `tests/typography.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8')

test('defines the approved extra-large type scale', () => {
  assert.match(css, /--font-body:\s*18px/)
  assert.match(css, /--font-guide:\s*19px/)
  assert.match(css, /--font-step-title:\s*21px/)
  assert.match(css, /--font-code:\s*17px/)
  assert.match(css, /--font-control:\s*16px/)
  assert.match(css, /--font-meta:\s*14px/)
})

test('provides guide and mobile stacking selectors', () => {
  assert.match(css, /\.learning-guide\s*\{/)
  assert.match(css, /\.guide-step\s*\{/)
  assert.match(css, /@media\(max-width:720px\)/)
  assert.match(css, /\.guide-step\s*\{\s*grid-template-columns:\s*1fr/)
})
```

- [ ] **Step 2: Run the typography test and observe RED**

Run: `npm test -- tests/typography.test.js`

Expected: FAIL because the approved custom properties and guide selectors do not exist.

- [ ] **Step 3: Add the approved type tokens and global readability overrides**

Append a final, clearly commented typography layer to `src/styles.css` so it wins over the compact legacy rules:

```css
/* Beginner-readable typography layer */
:root {
  --font-body: 18px;
  --font-guide: 19px;
  --font-step-title: 21px;
  --font-code: 17px;
  --font-control: 16px;
  --font-meta: 14px;
}

body { font-size: var(--font-body); }
body .app-shell p { font-size: var(--font-body); line-height: 1.72; }
body .app-shell button,
body .app-shell input { font-size: var(--font-control); }
body .app-shell code,
body .app-shell pre,
body .app-shell textarea,
body .app-shell .line-numbers { font-size: var(--font-code); }
body .app-shell small,
body .app-shell .eyebrow,
body .app-shell .mission-pill,
body .app-shell .cleared-pill,
body .app-shell .difficulty,
body .app-shell .concept-label,
body .app-shell .runner-boundary,
body .app-shell .status-pass,
body .app-shell .status-fail,
body .app-shell dt,
body .app-shell .progress-ring span { font-size: var(--font-meta); }
```

Keep display headings larger than these values. Do not globally resize emoji-only elements marked `aria-hidden="true"`.

- [ ] **Step 4: Add the guide-card layout**

Append:

```css
.learning-guide { margin: 28px 0; padding: 28px; border: 2px solid #dcd5ff; border-radius: 22px; background: linear-gradient(145deg,#fff,#f6f3ff); }
.guide-heading { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: start; }
.guide-heading>div:first-child { display: grid; place-items: center; width: 54px; height: 54px; border-radius: 16px; background: #eae4ff; font-size: 28px; }
.guide-heading h3 { margin: 4px 0; font-size: 28px; }
.guide-heading p,
.guide-step p,
.before-code dd { font-size: var(--font-guide); line-height: 1.72; }
.guide-mode { color: var(--accent); font-size: var(--font-meta); font-weight: 900; letter-spacing: .04em; }
.before-code { margin: 24px 0; padding: 22px; border-radius: 16px; background: #fff; }
.before-code h4,
.guide-steps>h4 { margin: 0 0 14px; font-size: 23px; }
.before-code dl { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin: 0; }
.before-code dl>div { min-width: 0; padding: 16px; border-radius: 12px; background: #f7f5ff; }
.before-code dt { margin-bottom: 8px; color: #5a42cc; font-weight: 900; }
.before-code dd { margin: 0; overflow-wrap: anywhere; }
.guide-steps ol { display: flex; flex-direction: column; gap: 14px; margin: 0; padding: 0; list-style: none; }
.guide-step { display: grid; grid-template-columns: auto minmax(0,1fr) minmax(230px,.55fr); gap: 18px; align-items: start; padding: 20px; border: 1px solid #e2def2; border-radius: 16px; background: #fff; }
.guide-step-number { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; color: #fff; background: var(--accent); font-size: 20px; font-weight: 950; }
.guide-step h5 { margin: 4px 0 8px; font-size: var(--font-step-title); }
.guide-step p { margin: 4px 0 12px; }
.guide-reason,
.guide-checkpoint { padding: 12px 14px; border-radius: 10px; }
.guide-reason { background: #fff8df; }
.guide-checkpoint { margin-top: 9px; background: #eafff7; }
.guide-reason strong,
.guide-checkpoint strong { font-size: var(--font-control); }
.guide-syntax { min-width: 0; margin: 0; padding: 16px; overflow-x: auto; border-radius: 12px; color: #dfe6fa; background: #11182a; white-space: pre-wrap; overflow-wrap: anywhere; }
.guide-warning { display: flex; gap: 14px; margin: 28px 0; padding: 20px; border: 2px solid #f0b84b; border-radius: 16px; background: #fff8df; }
.guide-warning p { margin: 4px 0 0; }
```

Add these declarations inside the existing `@media(max-width:720px)` block:

```css
.learning-guide { padding: 18px; }
.guide-heading { grid-template-columns: 1fr; }
.before-code dl { grid-template-columns: 1fr; }
.guide-step { grid-template-columns: 1fr; }
.guide-step-number { width: 38px; height: 38px; }
.guide-syntax { width: 100%; }
```

- [ ] **Step 5: Run typography tests and observe GREEN**

Run: `npm test -- tests/typography.test.js`

Expected: 2 tests pass, 0 fail.

- [ ] **Step 6: Run all automated checks**

Run: `npm test`

Expected: all tests pass.

Run: `npm run lint`

Expected: exit code 0.

Run: `npm run build`

Expected: Vite build exits 0.

---

### Task 5: Browser QA and durable documentation

**Files:**
- Modify: `README.md`
- Modify: `SKILL.md`

**Interfaces:**
- Consumes: completed course-guide UI and the existing browser-test surface.
- Produces: documented run/test workflow and verified desktop/mobile acceptance evidence.

- [ ] **Step 1: Establish the browser RED baseline before CSS changes if not already captured**

At a Lab challenge page, record computed sizes for `.story-text`, `.editor-area textarea`, and the smallest visible instructional label. Expected old-state evidence: body/instructional text below 18px and code below 17px. This proves the readability regression check is meaningful.

- [ ] **Step 2: Start the development server for GREEN browser verification**

Run: `npm run dev -- --host 127.0.0.1`

Expected: Vite reports a local URL on port 5173 or the next available port.

- [ ] **Step 3: Verify a worked example on desktop**

Using the in-app Browser skill, open Lab 1 challenge 1 and verify:

- `Beginner Guide` appears above `Syntax Lens`;
- mode text says the learner is viewing a walkthrough;
- input/output/example and every step field are visible;
- computed guide copy is 19px and editor text is 17px;
- Compile & Test still passes and awards the existing 100 XP behavior.

- [ ] **Step 4: Verify a practice challenge on desktop**

Open Lab 1 challenge 2 and verify:

- all five guide steps are visible without opening anything;
- Starter Code contains `TODO 1` through `TODO 5`;
- the first compile still shows failing tests;
- Hint opens one item at a time;
- Apply Solution followed by Compile & Test passes;
- no complete solution is present in the guide syntax fragments.

- [ ] **Step 5: Verify difficulty progression and Final Project**

Inspect one activity from Labs 3, 4, and 5 and confirm their guide counts and reduced scaffolding match the approved progression. Inspect Final Project and confirm 6–8 integration steps, then compile the official solution and confirm all seven project test cases pass.

- [ ] **Step 6: Verify mobile responsiveness**

Set viewport to 390×844 and verify:

- before-you-code cards and guide steps stack to one column;
- document `scrollWidth` is no greater than viewport width;
- guide code fragments scroll internally if needed;
- bottom navigation does not cover active learning controls;
- no visible instructional text computes below 14px.

Reset the viewport after the check and finalize all browser QA tabs.

- [ ] **Step 7: Update documentation**

In `README.md`, add `npm test` to “ตรวจสอบก่อนส่งงาน” and describe Beginner Guide, numbered TODO markers, and the extra-large type scale.

In `SKILL.md`, add durable knowledge that:

```markdown
- Beginner-guide copy lives in `src/data/course-guides.js` and is validated against all activities with `npm test`.
- `src/components/LearningGuide.jsx` renders always-visible guidance; missing data must warn without blocking the editor.
- The approved readability floor is 18px lesson copy, 19px guide copy, 17px code, 16px controls, and 14px metadata.
```

Do not stage or commit `SKILL.md`.

- [ ] **Step 8: Run fresh completion verification**

Run: `npm test`

Expected: all tests pass, 0 fail.

Run: `npm run lint`

Expected: exit code 0.

Run: `npm run build`

Expected: exit code 0 and generated worker/CSS/JS assets in `dist/`.

Confirm the browser console contains no errors, stop the development server, and report the exact test counts and build result.

---

## Plan Self-Review Checklist

- Spec coverage: Tasks 2–4 implement all 26 guides, progression, always-visible UI, failure behavior, exact typography, and mobile layout; Task 5 covers browser and documentation acceptance.
- TDD order: Every new JavaScript module/component and the typography contract has a failing test before implementation.
- Interface consistency: `courseGuides[challenge.id]`, `validateGuide`, `validateCourseGuides`, and `LearningGuide({ challengeId, guide })` use the same names across all tasks.
- Intentional numbered markers: occurrences of `TODO 1`, `TODO 2`, and related text are learner-facing starter-code markers required by the approved spec, not unfinished plan placeholders.
- No unrelated refactor: runner, solutions, test cases, XP, localStorage progress, and routing remain unchanged.
- Repository state: no commit steps are included because this workspace is not a Git repository.
