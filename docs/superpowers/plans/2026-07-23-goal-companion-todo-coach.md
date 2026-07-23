# Goal Companion TODO Coach Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a progressive “สิ่งที่ต้องทำ” section to the Avatar Coach so all 25 Coding Lab Missions explain every security edit with a clearly unsafe Starter example while revealing less direct guidance from Mission 1 through Mission 5.

**Architecture:** A pure `buildGoalCompanionTasks(challenge)` function converts existing TODO markers, editable-region metadata, progression level, and optional Coach overrides into a UI-neutral task list. Course validation owns metadata integrity, while a focused React presentation component renders the list between Objective and Security Concept without reading learner code or duplicating the Data Contract. Existing Goal Companion scrolling and responsive layout remain the viewport boundary.

**Tech Stack:** React 18, Vite 6 SSR test harness, JavaScript ES modules, CSS, Node.js built-in test runner, existing course-schema and Mission Contract validators.

## Global Constraints

- Work directly on the existing `main` branch; do not create a branch or worktree.
- Mission Contract data remains the source of truth; do not create a second independent TODO list.
- Marker order comes only from `starterCode` comments matching `// TODO(edit-id):`.
- Stable identity comes only from `editableRegions[].id`; never pair tasks by array position.
- Security purpose and relevant data come only from `editableRegions[].securityRole` and `editableRegions[].requiredPaths`.
- Optional `coach.edits[editId]` may override only display-only `unsafeCode` and learner-facing `prompt`.
- Every progression level displays every valid TODO; progression changes hint distance, not required work.
- Unknown progression uses Independent guidance, the least revealing presentation.
- Unknown or duplicate markers are omitted from rendering and reported by course validation.
- Display the exact text label `⚠ ตัวอย่างที่ยังไม่ปลอดภัย`; color alone is insufficient.
- Do not add Apply, Copy, Insert, editor mutation, learner-code analysis, adaptive hints, XP, persistence, Solution, or Security-test behavior.
- The Coach task section order is Objective → สิ่งที่ต้องทำ → Security Concept.
- Preserve the existing collapsed preference and replace all Coach task content immediately when `challenge` changes.
- Preserve internal bubble scrolling, the external speech tail, Day/Night readability, and no document-level horizontal overflow at `390×844`.
- Do not add dependencies.
- Preserve unrelated working-tree changes. In particular, never stage or commit `SKILL.md` or `docs/superpowers/specs/2026-07-22-beginner-security-decision-labs-design.md`.

## File Map

- Create `src/goal-companion-tasks.js`: pure marker parsing, safe fallback behavior, progression prompt generation, and Coach task view model.
- Create `src/components/game/GoalCompanionTasks.jsx`: accessible display-only task list.
- Create `tests/goal-companion-tasks.test.js`: unit contract for mapping, overrides, all progression levels, and malformed inputs.
- Create `tests/goal-companion-portfolio.test.js`: audit the generated Coach tasks for all 25 Missions.
- Modify `src/data/islands/helpers.js`: retain optional `coach` metadata when a Mission becomes a public exercise.
- Modify `src/data/islands/progressive-missions.js`: add one authored Guided example that proves the optional override path without duplicating the 25-Mission task list.
- Modify `src/data/course-schema.js`: validate Coach metadata and reject attempts to redefine Contract fields.
- Modify `tests/course-schema.test.js`: cover accepted and rejected Coach metadata.
- Modify `src/components/game/GoalCompanion.jsx`: build current tasks and place the task section in the approved content order.
- Modify `tests/goal-companion.test.js`: verify task rendering, content replacement, omissions, and absence of executable controls.
- Modify `tests/goal-companion-interaction.test.js`: verify the new programmatic heading.
- Modify `src/styles/pixel-lab.css`: task cards, unsafe label, paths, prompts, and bounded code.
- Modify `src/styles/pixel-responsive.css`: compact mobile task spacing and code size.
- Modify `tests/goal-companion-overflow.test.js`: protect bounded code and internal scrolling.
- Modify `tests/goal-companion-viewport.test.js`: protect the `390×844` mobile contract.

---

### Task 1: Build the pure progressive Coach task view model

**Files:**
- Create: `src/goal-companion-tasks.js`
- Create: `tests/goal-companion-tasks.test.js`

**Interfaces:**
- Consumes: `challenge.starterCode`, `challenge.editableRegions`, `challenge.progressionLevel`, and optional `challenge.coach.edits`.
- Produces: `buildGoalCompanionTasks(challenge = {}) -> Array<{ id, number, securityRole, requiredPaths, unsafeCode, prompt, guidanceLevel }>` for Tasks 2–4.

- [ ] **Step 1: Write the failing view-model tests**

Create `tests/goal-companion-tasks.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { buildGoalCompanionTasks } from '../src/goal-companion-tasks.js'

function challenge(overrides = {}) {
  return {
    progressionLevel: 'supported',
    starterCode: `function chooseSort(request) {
  const allowed = ['newest', 'oldest']
  const isAllowed = true // TODO(sort-allowed): ตรวจ allowlist
  const result = 'oldest' // TODO(sort-fallback): คืนค่า fallback
  return { isAllowed, result }
}`,
    editableRegions: [
      {
        id: 'sort-fallback',
        securityRole: 'คืนค่า newest เมื่อ input ไม่ผ่าน',
        requiredPaths: ['request.query.sort'],
      },
      {
        id: 'sort-allowed',
        securityRole: 'รับเฉพาะค่าที่อยู่ใน allowlist',
        requiredPaths: ['request.query.sort', 'allowed'],
      },
    ],
    ...overrides,
  }
}

test('maps marker order to stable edit IDs instead of editable-region array order', () => {
  const tasks = buildGoalCompanionTasks(challenge())

  assert.deepEqual(tasks.map((task) => task.id), ['sort-allowed', 'sort-fallback'])
  assert.deepEqual(tasks.map((task) => task.number), [1, 2])
  assert.equal(tasks[0].unsafeCode, 'const isAllowed = true')
  assert.deepEqual(tasks[0].requiredPaths, ['request.query.sort', 'allowed'])
})

test('applies display-only overrides without replacing Contract-owned fields', () => {
  const tasks = buildGoalCompanionTasks(challenge({
    coach: {
      edits: {
        'sort-allowed': {
          unsafeCode: 'const isAllowed = true',
          prompt: 'ถ้า true ตลอด จะมีค่าใดผ่านเข้ามาได้บ้าง?',
        },
      },
    },
  }))

  assert.equal(tasks[0].unsafeCode, 'const isAllowed = true')
  assert.equal(tasks[0].prompt, 'ถ้า true ตลอด จะมีค่าใดผ่านเข้ามาได้บ้าง?')
  assert.equal(tasks[0].securityRole, 'รับเฉพาะค่าที่อยู่ใน allowlist')
  assert.deepEqual(tasks[0].requiredPaths, ['request.query.sort', 'allowed'])
})

test('uses progressively less revealing fallback prompts', () => {
  const guided = buildGoalCompanionTasks(challenge({ progressionLevel: 'guided' }))[0]
  const supported = buildGoalCompanionTasks(challenge({ progressionLevel: 'supported' }))[0]
  const applied = buildGoalCompanionTasks(challenge({ progressionLevel: 'applied' }))[0]
  const combined = buildGoalCompanionTasks(challenge({ progressionLevel: 'combined' }))[0]
  const independent = buildGoalCompanionTasks(challenge({ progressionLevel: 'independent' }))[0]

  assert.match(guided.prompt, /request\.query\.sort/)
  assert.match(supported.prompt, /ข้อมูลที่ประกาศ/)
  assert.doesNotMatch(applied.prompt, /request\.query\.sort|includes/)
  assert.doesNotMatch(combined.prompt, /request\.query\.sort|includes/)
  assert.doesNotMatch(independent.prompt, /request\.query\.sort|includes/)
  assert.deepEqual(
    [guided, supported, applied, combined, independent].map((task) => task.guidanceLevel),
    ['guided', 'supported', 'applied', 'combined', 'independent'],
  )
})

test('omits invalid markers and falls back to Independent for unknown progression', () => {
  const noRegions = buildGoalCompanionTasks(challenge({ editableRegions: [] }))
  const duplicate = buildGoalCompanionTasks(challenge({
    starterCode: `const first = true // TODO(sort-allowed): first
const second = false // TODO(sort-allowed): duplicate`,
  }))
  const unknown = buildGoalCompanionTasks(challenge({
    starterCode: 'const value = true // TODO(not-declared): unknown',
  }))
  const unknownProgression = buildGoalCompanionTasks(challenge({
    progressionLevel: 'expert',
  }))

  assert.deepEqual(noRegions, [])
  assert.deepEqual(duplicate, [])
  assert.deepEqual(unknown, [])
  assert.ok(unknownProgression.every((task) => task.guidanceLevel === 'independent'))
})

test('does not invent a code snippet when a marker has no Starter expression', () => {
  const tasks = buildGoalCompanionTasks(challenge({
    starterCode: '// TODO(sort-allowed): add decision',
    editableRegions: [{
      id: 'sort-allowed',
      securityRole: 'รับเฉพาะค่าที่อยู่ใน allowlist',
      requiredPaths: ['request.query.sort'],
    }],
  }))

  assert.equal(tasks[0].unsafeCode, '')
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```powershell
node --test tests/goal-companion-tasks.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/goal-companion-tasks.js`.

- [ ] **Step 3: Implement the pure builder**

Create `src/goal-companion-tasks.js`:

```js
const GUIDANCE_LEVELS = new Set([
  'guided',
  'supported',
  'applied',
  'combined',
  'independent',
])

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function cleanPaths(value) {
  return Array.isArray(value) ? value.filter((path) => cleanText(path)) : []
}

function readMarkers(starterCode) {
  const markers = []
  const counts = new Map()

  for (const line of String(starterCode ?? '').split(/\r?\n/)) {
    const match = line.match(/\/\/\s*TODO\(([^)]+)\):/)
    if (!match) continue

    const id = cleanText(match[1])
    const marker = {
      id,
      unsafeCode: cleanText(line.slice(0, match.index)),
    }
    markers.push(marker)
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }

  return markers.filter((marker) => marker.id && counts.get(marker.id) === 1)
}

function fallbackPrompt(guidanceLevel, securityRole, requiredPaths) {
  const role = cleanText(securityRole) || 'ทำให้ Security decision ปลอดภัย'
  const paths = requiredPaths.join(', ')
  const dataCategories = [...new Set(requiredPaths.map((path) => (
    cleanText(path).split(/[.[\]]/)[0]
  )).filter(Boolean))]
  const categoryHint = dataCategories.length > 0
    ? dataCategories.join(', ')
    : 'ข้อมูลที่เกี่ยวข้อง'

  if (guidanceLevel === 'guided') {
    const dataHint = paths ? ` โดยใช้ ${paths}` : ''
    return `Starter ยังไม่บังคับกฎ “${role}” โค้ดบรรทัดนี้ควรเปลี่ยนอย่างไร${dataHint}?`
  }
  if (guidanceLevel === 'supported') {
    return `ข้อมูลที่ประกาศไว้ส่วนใดควรถูกใช้เพื่อ${role}?`
  }
  if (guidanceLevel === 'applied') {
    return `ตรวจข้อมูลกลุ่ม ${categoryHint}: Starter ตัดสินใจเรื่อง “${role}” ไม่ปลอดภัยอย่างไร?`
  }
  if (guidanceLevel === 'combined') {
    return `หากไม่แก้ Starter จะไม่บังคับ policy “${role}” จุดนี้ควรเปลี่ยน decision อย่างไร?`
  }
  return `ปรับจุดนี้ให้${role}`
}

export function buildGoalCompanionTasks(challenge = {}) {
  const regions = Array.isArray(challenge.editableRegions) ? challenge.editableRegions : []
  if (regions.length === 0) return []

  const regionCounts = new Map()
  for (const region of regions) {
    const id = cleanText(region?.id)
    regionCounts.set(id, (regionCounts.get(id) ?? 0) + 1)
  }

  const regionById = new Map(regions.map((region) => [cleanText(region?.id), region]))
  const rawLevel = cleanText(challenge.progressionLevel)
  const guidanceLevel = GUIDANCE_LEVELS.has(rawLevel) ? rawLevel : 'independent'
  const coachEdits = challenge.coach?.edits
  const overrides = coachEdits && typeof coachEdits === 'object' ? coachEdits : {}

  return readMarkers(challenge.starterCode)
    .filter((marker) => regionCounts.get(marker.id) === 1 && regionById.has(marker.id))
    .map((marker, index) => {
      const region = regionById.get(marker.id)
      const override = overrides[marker.id]
      const metadata = override && typeof override === 'object' ? override : {}
      const securityRole = cleanText(region.securityRole)
      const requiredPaths = cleanPaths(region.requiredPaths)
      const unsafeCode = cleanText(metadata.unsafeCode) || marker.unsafeCode
      const prompt = cleanText(metadata.prompt)
        || fallbackPrompt(guidanceLevel, securityRole, requiredPaths)

      return {
        id: marker.id,
        number: index + 1,
        securityRole,
        requiredPaths,
        unsafeCode,
        prompt,
        guidanceLevel,
      }
    })
}
```

- [ ] **Step 4: Run tests and lint**

Run:

```powershell
node --test tests/goal-companion-tasks.test.js
npx eslint src/goal-companion-tasks.js tests/goal-companion-tasks.test.js
```

Expected: 5 tests PASS, 0 tests FAIL, and ESLint exits 0.

- [ ] **Step 5: Commit the view-model contract**

```powershell
git add -- src/goal-companion-tasks.js tests/goal-companion-tasks.test.js
git commit -m "feat: build progressive goal companion tasks"
```

Before committing, use `git status --short` and confirm only these two files are staged.

---

### Task 2: Validate optional Coach metadata and audit all 25 Missions

**Files:**
- Modify: `src/data/islands/progressive-missions.js: input-1-validation mission`
- Modify: `src/data/islands/helpers.js: labExercise return object`
- Modify: `src/data/course-schema.js: add validateCoach and call it from validateLabs`
- Modify: `tests/course-schema.test.js`
- Create: `tests/goal-companion-portfolio.test.js`

**Interfaces:**
- Consumes: Task 1's `buildGoalCompanionTasks(exercise)`.
- Produces: optional public `exercise.coach.edits[editId].unsafeCode/prompt`; validation errors for invalid IDs, blank content, or Contract-redefining fields.

- [ ] **Step 1: Add failing schema and portfolio tests**

Append to `tests/course-schema.test.js`:

```js
test('accepts display-only Coach metadata for a declared editable region', () => {
  const islands = createValidCourse()
  const exercise = islands[0].exercises[0]
  const editId = exercise.editableRegions[0].id
  exercise.coach = {
    edits: {
      [editId]: {
        unsafeCode: 'const ok = true',
        prompt: 'ถ้า ok เป็น true ตลอด จะเกิดอะไรขึ้น?',
      },
    },
  }

  assert.deepEqual(validateCourse(islands), [])
})

test('rejects unknown, blank, and Contract-redefining Coach metadata', () => {
  const islands = createValidCourse()
  islands[0].exercises[0].coach = {
    edits: {
      'missing-edit': {
        unsafeCode: 'const ok = true',
        prompt: 'คำถาม',
      },
      [islands[0].exercises[0].editableRegions[0].id]: {
        unsafeCode: ' ',
        prompt: '',
        requiredPaths: ['input.secret'],
      },
    },
  }

  const errors = validateCourse(islands).join('\n')
  assert.match(errors, /missing-edit.*declared editable region/)
  assert.match(errors, /unsafeCode must contain text/)
  assert.match(errors, /prompt must contain text/)
  assert.match(errors, /requiredPaths is not supported/)
})

test('reports duplicate and unknown Starter markers through course validation', () => {
  const duplicate = createValidCourse()
  const duplicateExercise = duplicate[0].exercises[0]
  duplicateExercise.starterCode += `\nconst duplicate = true // TODO(${duplicateExercise.editableRegions[0].id}): duplicate`

  const unknown = createValidCourse()
  const unknownExercise = unknown[0].exercises[0]
  unknownExercise.starterCode = unknownExercise.starterCode.replace(
    `TODO(${unknownExercise.editableRegions[0].id})`,
    'TODO(not-declared)',
  )

  assert.ok(validateCourse(duplicate).some(
    (error) => error.includes('TODO marker IDs must be unique'),
  ))
  assert.ok(validateCourse(unknown).some(
    (error) => error.includes('editableRegions must follow stable TODO marker IDs'),
  ))
})
```

Create `tests/goal-companion-portfolio.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { labs } from '../src/data/course.js'
import { buildGoalCompanionTasks } from '../src/goal-companion-tasks.js'

test('builds complete progressive Coach guidance for all 25 Missions', () => {
  const exercises = labs.flatMap((island) => island.exercises)
  assert.equal(exercises.length, 25)

  for (const exercise of exercises) {
    const tasks = buildGoalCompanionTasks(exercise)
    assert.equal(tasks.length, exercise.editableRegions.length, `${exercise.id}: task count`)
    assert.deepEqual(
      tasks.map((task) => task.id),
      exercise.editableRegions.map((region) => region.id),
      `${exercise.id}: stable edit IDs`,
    )
    assert.deepEqual(
      tasks.map((task) => task.number),
      tasks.map((_, index) => index + 1),
      `${exercise.id}: visible task numbering`,
    )
    assert.ok(tasks.every((task) => task.securityRole), `${exercise.id}: Security roles`)
    assert.ok(tasks.every((task) => task.unsafeCode), `${exercise.id}: unsafe Starter examples`)
    assert.ok(tasks.every((task) => task.prompt), `${exercise.id}: learner prompts`)
    assert.ok(
      tasks.every((task) => task.guidanceLevel === exercise.progressionLevel),
      `${exercise.id}: progression presentation`,
    )
  }
})

test('keeps exact Guided through Independent progression on every island', () => {
  const expected = ['guided', 'supported', 'applied', 'combined', 'independent']

  for (const island of labs) {
    assert.deepEqual(
      island.exercises.map((exercise) => exercise.progressionLevel),
      expected,
      `${island.id}: progression`,
    )
  }
})
```

- [ ] **Step 2: Run focused tests and verify RED**

Run:

```powershell
node --test tests/course-schema.test.js tests/goal-companion-portfolio.test.js
```

Expected: FAIL because invalid Coach metadata is not validated. The portfolio fallback may already build valid tasks before the authored override is added.

- [ ] **Step 3: Add one authored Guided override at the Mission source**

Inside the `input-1-validation` configuration in `src/data/islands/progressive-missions.js`, add:

```js
    coach: {
      edits: {
        'profile-validity': {
          unsafeCode: 'const ok = true',
          prompt: 'ถ้า ok เป็น true ตลอด Request ที่ชื่อหรืออายุผิดกฎจะถูกปฏิเสธหรือไม่?',
        },
      },
    },
```

Place it after `edits`. This proves the optional authoring path while the other tasks continue deriving from Starter and Contract data.

- [ ] **Step 4: Preserve optional Coach metadata in public exercises**

In `src/data/islands/helpers.js`, add this property beside `editableRegions`:

```js
    editableRegions: mission.editableRegions,
    coach: mission.coach,
    dataContract: mission.dataContract,
```

- [ ] **Step 5: Implement strict Coach metadata validation**

Add this function before `validateLabs` in `src/data/course-schema.js`:

```js
function validateCoach(exercise, path, errors) {
  const coach = exercise?.coach
  if (coach === undefined) return
  if (!coach || typeof coach !== 'object' || Array.isArray(coach)) {
    errors.push(`${path}.coach must be an object`)
    return
  }

  for (const key of Object.keys(coach)) {
    if (key !== 'edits') errors.push(`${path}.coach.${key} is not supported`)
  }

  const edits = coach.edits
  if (!edits || typeof edits !== 'object' || Array.isArray(edits)) {
    errors.push(`${path}.coach.edits must be an object`)
    return
  }

  const editableIds = new Set(asArray(exercise?.editableRegions).map((region) => region?.id))
  for (const [editId, metadata] of Object.entries(edits)) {
    const editPath = `${path}.coach.edits.${editId}`
    if (!editableIds.has(editId)) {
      errors.push(`${editPath} must reference a declared editable region`)
    }
    if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
      errors.push(`${editPath} must be an object`)
      continue
    }
    for (const key of Object.keys(metadata)) {
      if (!['unsafeCode', 'prompt'].includes(key)) {
        errors.push(`${editPath}.${key} is not supported`)
      }
    }
    for (const field of ['unsafeCode', 'prompt']) {
      if (Object.hasOwn(metadata, field) && !isText(metadata[field])) {
        errors.push(`${editPath}.${field} must contain text`)
      }
    }
  }
}
```

Then call it inside `validateLabs`, immediately after `validateLearningContract`:

```js
    validateLearningContract(exercise, exerciseIndex, exercisePath, errors)
    validateCoach(exercise, exercisePath, errors)
    errors.push(...validateDataContract(exercise, exercisePath))
```

- [ ] **Step 6: Run schema, portfolio, and activation tests**

Run:

```powershell
node --test tests/course-schema.test.js tests/goal-companion-portfolio.test.js tests/course-activation.test.js
npx eslint src/data/course-schema.js src/data/islands/helpers.js src/data/islands/progressive-missions.js tests/course-schema.test.js tests/goal-companion-portfolio.test.js
```

Expected: all focused tests PASS, the portfolio reports 25 complete Missions, and ESLint exits 0.

- [ ] **Step 7: Commit metadata validation and portfolio coverage**

```powershell
git add -- src/data/course-schema.js src/data/islands/helpers.js src/data/islands/progressive-missions.js tests/course-schema.test.js tests/goal-companion-portfolio.test.js
git commit -m "feat: validate goal companion coach metadata"
```

Before committing, confirm the five listed files are the only staged files.

---

### Task 3: Render the accessible “สิ่งที่ต้องทำ” section

**Files:**
- Create: `src/components/game/GoalCompanionTasks.jsx`
- Modify: `src/components/game/GoalCompanion.jsx`
- Modify: `tests/goal-companion.test.js`
- Modify: `tests/goal-companion-interaction.test.js`

**Interfaces:**
- Consumes: Task 1's task records.
- Produces: `GoalCompanionTasks({ challengeId, tasks })`; semantic heading and ordered list with display-only unsafe snippets.

- [ ] **Step 1: Expand component fixtures and write failing DOM tests**

In `tests/goal-companion.test.js`, replace `firstChallenge` with:

```js
const firstChallenge = {
  id: '1-1',
  title: 'Render Safe Text',
  objective: 'คืนข้อความโดยไม่ execute HTML',
  concept: 'Treat input as data',
  progressionLevel: 'supported',
  starterCode: `const comment = response.comment // TODO(comment-source): อ่าน comment
const sink = 'innerHTML' // TODO(comment-sink): เลือก safe sink`,
  editableRegions: [
    {
      id: 'comment-source',
      securityRole: 'อ่าน Comment ที่ยังไม่น่าเชื่อถือ',
      requiredPaths: ['response.comment'],
    },
    {
      id: 'comment-sink',
      securityRole: 'แสดง Comment เป็นข้อความ ไม่ใช่ HTML',
      requiredPaths: ['response.comment'],
    },
  ],
}
```

Append these tests:

```js
test('renders Objective, every Coach task, then Security Concept in order', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))

  assert.ok(html.indexOf('เป้าหมาย') < html.indexOf('สิ่งที่ต้องทำ'))
  assert.ok(html.indexOf('สิ่งที่ต้องทำ') < html.indexOf('แนวคิด Security'))
  assert.match(html, /TODO 1/)
  assert.match(html, /TODO 2/)
  assert.equal((html.match(/⚠ ตัวอย่างที่ยังไม่ปลอดภัย/g) ?? []).length, 2)
  assert.match(html, /<ol/)
  assert.match(html, /<pre><code>const comment = response\.comment<\/code><\/pre>/)
  assert.match(html, /response\.comment/)
})

test('does not expose a control that copies or inserts unsafe examples', () => {
  const element = React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  })
  const unsafeControls = findHostElements(element, (node) =>
    ['button', 'a'].includes(node.type)
      && /copy|apply|insert|คัดลอก|นำไปใช้|แทรก/i.test(String(node.props.children)),
  )

  assert.deepEqual(unsafeControls, [])
})
```

Extend the existing “renders newly supplied challenge content” test by giving `nextChallenge` one different task:

```js
  progressionLevel: 'guided',
  starterCode: 'const message = status // TODO(login-message): hide account state',
  editableRegions: [{
    id: 'login-message',
    securityRole: 'ใช้ข้อความ Login ล้มเหลวแบบเดียวกัน',
    requiredPaths: ['loginResult.status'],
  }],
```

Then add these assertions to that test:

```js
  assert.match(firstHtml, /comment-source|อ่าน Comment/)
  assert.match(nextHtml, /ใช้ข้อความ Login ล้มเหลวแบบเดียวกัน/)
  assert.doesNotMatch(nextHtml, /อ่าน Comment/)
```

Add this assertion to the existing “omits missing mission sections” test:

```js
  assert.doesNotMatch(html, />สิ่งที่ต้องทำ</)
```

This verifies a Mission without editable regions does not render an empty Coach section.

Append to `tests/goal-companion-interaction.test.js`:

```js
test('the Coach task list has a programmatic heading between existing sections', () => {
  assert.match(component, /<GoalCompanionTasks challengeId=\{challenge\.id\} tasks=\{tasks\} \/>/)
  assert.match(component, /objective[\s\S]*GoalCompanionTasks[\s\S]*concept/)
})
```

- [ ] **Step 2: Run component tests and verify RED**

Run:

```powershell
node --test tests/goal-companion.test.js tests/goal-companion-interaction.test.js
```

Expected: FAIL because `GoalCompanionTasks` and the “สิ่งที่ต้องทำ” section do not exist.

- [ ] **Step 3: Create the display-only task-list component**

Create `src/components/game/GoalCompanionTasks.jsx`:

```jsx
function showsRelevantData(guidanceLevel) {
  return guidanceLevel === 'guided' || guidanceLevel === 'supported'
}

export default function GoalCompanionTasks({ challengeId = 'current', tasks = [] }) {
  if (!Array.isArray(tasks) || tasks.length === 0) return null

  const headingId = `goal-companion-tasks-${challengeId}`

  return (
    <section className="goal-companion-tasks" aria-labelledby={headingId}>
      <h3 id={headingId}>สิ่งที่ต้องทำ</h3>
      <ol className="goal-companion-task-list">
        {tasks.map((task) => (
          <li className={`goal-companion-task goal-companion-task--${task.guidanceLevel}`} key={task.id}>
            <strong className="goal-companion-task-number">TODO {task.number}</strong>
            <p className="goal-companion-task-role">{task.securityRole}</p>
            {showsRelevantData(task.guidanceLevel) && task.requiredPaths.length > 0 && (
              <p className="goal-companion-task-paths">
                <span>ข้อมูลที่เกี่ยวข้อง:</span>
                {task.requiredPaths.map((path) => <code key={path}>{path}</code>)}
              </p>
            )}
            {task.unsafeCode && (
              <div className="goal-companion-unsafe-example">
                <span>⚠ ตัวอย่างที่ยังไม่ปลอดภัย</span>
                <pre><code>{task.unsafeCode}</code></pre>
              </div>
            )}
            {task.prompt && <p className="goal-companion-task-prompt">{task.prompt}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}
```

- [ ] **Step 4: Insert tasks into the existing Goal Companion**

Add these imports to `src/components/game/GoalCompanion.jsx`:

```jsx
import { buildGoalCompanionTasks } from '../../goal-companion-tasks'
import GoalCompanionTasks from './GoalCompanionTasks'
```

Inside `GoalCompanionView`, after the existing `conceptHeadingId` declaration, add:

```jsx
  const tasks = buildGoalCompanionTasks(challenge)
```

Between the Objective and Security Concept sections, render:

```jsx
          <GoalCompanionTasks challengeId={challenge.id} tasks={tasks} />
```

Do not pass editor code, setter functions, clipboard handlers, or solution callbacks into `GoalCompanionTasks`.

- [ ] **Step 5: Run component, interaction, and existing state tests**

Run:

```powershell
node --test tests/goal-companion.test.js tests/goal-companion-interaction.test.js tests/goal-companion-state.test.js
npx eslint src/components/game/GoalCompanion.jsx src/components/game/GoalCompanionTasks.jsx tests/goal-companion.test.js tests/goal-companion-interaction.test.js
```

Expected: all focused tests PASS, collapsed-state tests remain unchanged, and ESLint exits 0.

- [ ] **Step 6: Commit the accessible Coach UI**

```powershell
git add -- src/components/game/GoalCompanion.jsx src/components/game/GoalCompanionTasks.jsx tests/goal-companion.test.js tests/goal-companion-interaction.test.js
git commit -m "feat: show progressive tasks in goal companion"
```

Confirm only these four files are staged.

---

### Task 4: Bound the task layout on desktop and `390×844` mobile

**Files:**
- Modify: `src/styles/pixel-lab.css: Goal Companion rules after base paragraph styles`
- Modify: `src/styles/pixel-responsive.css: existing max-width 720px Goal Companion block`
- Modify: `tests/goal-companion-overflow.test.js`
- Modify: `tests/goal-companion-viewport.test.js`

**Interfaces:**
- Consumes: Task 3 class names.
- Produces: internally scrolling bubble, bounded task cards and code snippets, semantic theme colors, and mobile compaction.

- [ ] **Step 1: Write failing overflow and mobile style contracts**

Append to `tests/goal-companion-overflow.test.js`:

```js
test('bounds unsafe code inside each Coach task', () => {
  const taskRule = lab.match(/\.goal-companion-task\s*\{([^}]*)\}/)?.[1] ?? ''
  const codeRule = lab.match(/\.goal-companion-unsafe-example pre\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(taskRule, /min-width:\s*0/)
  assert.match(codeRule, /max-width:\s*100%/)
  assert.match(codeRule, /overflow-x:\s*auto/)
  assert.match(codeRule, /white-space:\s*pre-wrap/)
  assert.match(codeRule, /overflow-wrap:\s*anywhere/)
})
```

In `tests/goal-companion-viewport.test.js`, also read `pixel-lab.css` and append:

```js
const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')

test('keeps mobile Coach tasks compact without widening the fixed companion', () => {
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion-task\s*\{[^}]*padding:\s*8px/,
  )
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion-unsafe-example pre\s*\{[^}]*font-size:\s*12px/,
  )
  assert.match(lab, /\.goal-companion-task-list\s*\{[^}]*padding:\s*0/)
})
```

Place the new `lab` declaration directly below the existing `responsive` declaration so the file has only one binding of each name.

- [ ] **Step 2: Run layout tests and verify RED**

Run:

```powershell
node --test tests/goal-companion-overflow.test.js tests/goal-companion-viewport.test.js tests/goal-companion-integration.test.js
```

Expected: the two new tests FAIL because task-specific CSS does not exist; existing bubble and viewport tests remain PASS.

- [ ] **Step 3: Add theme-aware bounded task styling**

In `src/styles/pixel-lab.css`, after `.goal-companion-bubble p`, add:

```css
.goal-companion-task-list {
  display: grid;
  gap: 10px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}
.goal-companion-task {
  min-width: 0;
  padding: 10px;
  border: 2px solid var(--pixel-border);
  background: var(--pixel-surface);
}
.goal-companion-task-number {
  display: inline-block;
  padding: 2px 6px;
  color: var(--pixel-on-bright);
  background: var(--pixel-accent-strong);
  font-family: var(--pixel-font);
  font-size: var(--font-meta);
}
.goal-companion-task-role { font-weight: 700; }
.goal-companion-task-paths {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}
.goal-companion-task-paths > span {
  flex-basis: 100%;
  color: var(--pixel-muted);
  font-size: var(--font-meta);
}
.goal-companion-task-paths code {
  max-width: 100%;
  padding: 2px 5px;
  overflow-wrap: anywhere;
  border: 1px solid var(--pixel-border);
  color: var(--pixel-accent-strong);
  background: var(--pixel-page);
}
.goal-companion-unsafe-example {
  min-width: 0;
  margin-top: 8px;
}
.goal-companion-unsafe-example > span {
  display: block;
  color: var(--pixel-danger);
  font-weight: 700;
  font-size: var(--font-meta);
}
.goal-companion-unsafe-example pre {
  max-width: 100%;
  margin: 5px 0 0;
  padding: 7px;
  overflow-x: auto;
  overflow-wrap: anywhere;
  border: 2px dashed var(--pixel-danger);
  color: #e8f8de;
  background: var(--pixel-editor);
  font-size: 13px;
  line-height: 1.35;
  white-space: pre-wrap;
}
.goal-companion-task-prompt {
  padding-left: 8px;
  border-left: 4px solid var(--pixel-warning);
}
```

These rules use existing theme variables and keep the unsafe warning understandable through text and border style in addition to color.

- [ ] **Step 4: Add compact mobile task styling**

Inside the existing `@media (max-width: 720px)` Goal Companion block in `src/styles/pixel-responsive.css`, add:

```css
  .goal-companion-task-list { gap: 8px; }
  .goal-companion-task { padding: 8px; }
  .goal-companion-unsafe-example pre {
    padding: 6px;
    font-size: 12px;
  }
```

Do not change the existing companion width, avatar dimensions, bubble max-height, speech-tail orientation, or internal scroll rules.

- [ ] **Step 5: Run focused layout and component tests**

Run:

```powershell
node --test tests/goal-companion-overflow.test.js tests/goal-companion-viewport.test.js tests/goal-companion-integration.test.js tests/goal-companion.test.js
npx eslint tests/goal-companion-overflow.test.js tests/goal-companion-viewport.test.js
```

Expected: all focused tests PASS and ESLint exits 0.

- [ ] **Step 6: Commit bounded responsive presentation**

```powershell
git add -- src/styles/pixel-lab.css src/styles/pixel-responsive.css tests/goal-companion-overflow.test.js tests/goal-companion-viewport.test.js
git commit -m "style: bound goal companion task guidance"
```

Confirm only these four files are staged.

---

### Task 5: Run full verification and browser acceptance

**Files:**
- Test: all `tests/*.test.js`
- Verify: `src/goal-companion-tasks.js`, Goal Companion components, course data/schema, and CSS from Tasks 1–4

**Interfaces:**
- Consumes: all completed tasks.
- Produces: evidence that the feature works across 25 Missions, two themes, desktop and mobile, without regressions.

- [ ] **Step 1: Run the complete automated suite**

Run each command separately:

```powershell
npm test
npm run lint
npm run build
```

Expected:

- `npm test`: every test passes with 0 failures.
- `npm run lint`: exits 0 with no ESLint errors.
- `npm run build`: exits 0 and Vite writes the production bundle to `dist/`.

If any command fails, use `superpowers:systematic-debugging`, fix the root cause, rerun the focused failing test, then rerun all three commands.

- [ ] **Step 2: Start the existing frontend and backend**

Run:

```powershell
npm run dev
```

Expected:

- Vite frontend: `http://127.0.0.1:5173`
- Training backend: `http://127.0.0.1:5174`

Use the `browser:control-in-app-browser` skill for the following read-only browser acceptance checks.

- [ ] **Step 3: Verify Desktop Light and Night behavior**

At a desktop viewport:

1. Open Island 1, Mission 1 and expand the Avatar Coach.
2. Confirm visible order: เป้าหมาย → สิ่งที่ต้องทำ → แนวคิด Security.
3. Confirm every declared TODO appears once, each unsafe snippet has `⚠ ตัวอย่างที่ยังไม่ปลอดภัย`, and no Copy/Apply/Insert control exists.
4. Confirm Guided guidance exposes relevant paths and asks a direct question without revealing the correct expression.
5. Move through Missions 2–5 and confirm all TODOs remain visible while paths and exact hints recede according to Supported, Applied, Combined, and Independent behavior.
6. Switch to at least one Mission on each of Islands 2–5 and confirm the Coach content matches the current Mission.
7. Collapse the Coach, change Mission, reopen it, and confirm no previous-Mission task remains.
8. Toggle Light/Night and confirm headings, warning label, code, paths, prompts, border, and keyboard focus remain readable.
9. Confirm the bubble scrolls internally while the speech tail remains visible and the Editor/Compile controls remain usable.

Expected: every check passes and the browser console contains no error.

- [ ] **Step 4: Verify `390×844` mobile behavior**

Set the viewport to exactly `390×844` and repeat one Guided Mission and one Independent Mission:

1. Confirm the fixed companion stays fully inside the client viewport above bottom navigation.
2. Confirm opening the longer task list creates internal vertical scrolling, not document-level horizontal overflow.
3. Confirm long property paths and unsafe code wrap or scroll inside their own bounded areas.
4. Confirm every TODO remains reachable by scrolling the bubble.
5. Confirm the close button and collapsed avatar remain keyboard accessible.
6. Confirm no unsafe-example control can modify the Editor.

Expected: `document.documentElement.scrollWidth <= document.documentElement.clientWidth`, no clipped task content, and no console error.

- [ ] **Step 5: Inspect the final diff and working tree**

Run:

```powershell
git diff --check
git status --short
git log --oneline -5
```

Expected:

- `git diff --check` reports no whitespace errors.
- Tasks 1–4 are committed.
- Only pre-existing user-owned modifications may remain unstaged.
- `SKILL.md` and `docs/superpowers/specs/2026-07-22-beginner-security-decision-labs-design.md` are not staged or committed.

Do not create an extra commit when browser verification requires no code changes.

## Self-Review Record

- Spec coverage: Tasks 1–4 cover source-of-truth mapping, stable IDs, unsafe examples, progression, safe fallbacks, metadata validation, content order, accessibility, responsive bounds, and all 25 Missions. Task 5 covers both themes and exact mobile acceptance.
- Placeholder scan: every implementation step contains exact files, code, command, and expected result; no deferred implementation markers are used outside the feature’s literal `TODO(edit-id)` syntax.
- Type consistency: `buildGoalCompanionTasks` produces the exact fields consumed by `GoalCompanionTasks`; `coach.edits` exposes only `unsafeCode` and `prompt`; `challengeId` is used only to create the accessible heading ID.
