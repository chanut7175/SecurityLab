# Interactive Island Map Assets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the abstract Cyber Archipelago nodes with a responsive, accessible ocean map built from the imported island artwork, including hover enlargement and a Final Boss that unlocks only after all 25 Lab exercises are complete.

**Architecture:** Prepare non-destructive transparent derivatives of the six imported island images, keep map state derivation in a pure model module, render each mission through a reusable `IslandNode`, and compose those nodes over `bgwater.png` in `WorldMap`. Existing progress, Mission Card, Trainer Status, theme, and mobile quest-path interfaces remain in place; only the map presentation and Boss readiness behavior change.

**Tech Stack:** React 18, JavaScript ES modules, Vite 6 asset imports, CSS custom properties, Node test runner, Vite SSR tests, built-in `image_gen` plus the installed chroma-key removal helper.

## Global Constraints

- `bgwater.png` is the desktop map background.
- Lab 1–5 map to `island1.png` through `island5.png` in that exact order.
- Final Project maps to `islandboss.png`.
- Source images remain unchanged; project code consumes cleaned derivatives under `src/imgs/map/`.
- Use built-in `image_gen` once per asset. Do not switch to CLI/native transparency without explicit user approval.
- Labs 1–5 are always selectable; Final Boss entry unlocks only after all 25 Lab exercises are complete.
- Locked Boss remains visible and focusable, but cannot enter Final Project.
- Hover and keyboard focus enlarge only the targeted island without layout shift.
- Light/Night Mode, reduced motion, Thai accessible state text, Mission Card, Trainer Status, and canonical progress remain functional.
- At 390×844, the large art map is replaced by the vertical mobile quest path and `scrollWidth <= clientWidth`.
- Preserve all course data, guides, runner behavior, typography floors, XP rules, and completion persistence.
- Do not stage or commit `SKILL.md` unless the user explicitly asks.

---

### Task 1: Create Validated Transparent Island Derivatives

**Files:**
- Create: `src/imgs/map/island1-transparent.png`
- Create: `src/imgs/map/island2-transparent.png`
- Create: `src/imgs/map/island3-transparent.png`
- Create: `src/imgs/map/island4-transparent.png`
- Create: `src/imgs/map/island5-transparent.png`
- Create: `src/imgs/map/islandboss-transparent.png`
- Create: `tests/map-assets.test.js`
- Preserve: `src/imgs/bgwater.png`, `src/imgs/island1.png` through `src/imgs/island5.png`, `src/imgs/islandboss.png`

**Interfaces:**
- Produces: six local PNG assets with an alpha-capable PNG color type (`4` or `6`) and minimum edge size of 768 pixels.
- Consumes later: Vite imports from `WorldMap.jsx` and mobile thumbnail rendering.

- [ ] **Step 1: Write the failing asset contract test**

```js
// tests/map-assets.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const assetNames = [
  'island1-transparent.png',
  'island2-transparent.png',
  'island3-transparent.png',
  'island4-transparent.png',
  'island5-transparent.png',
  'islandboss-transparent.png',
]

test('provides six local alpha-capable island assets at usable resolution', () => {
  for (const name of assetNames) {
    const bytes = readFileSync(new URL(`../src/imgs/map/${name}`, import.meta.url))
    assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], name)
    const width = bytes.readUInt32BE(16)
    const height = bytes.readUInt32BE(20)
    const colorType = bytes[25]
    assert.ok(width >= 768 && height >= 768, `${name}: ${width}x${height}`)
    assert.ok(colorType === 4 || colorType === 6, `${name}: PNG color type ${colorType} has no alpha`)
  }
})
```

- [ ] **Step 2: Run the asset test and confirm RED**

Run: `node tests/map-assets.test.js`

Expected: FAIL with `ENOENT` for `src/imgs/map/island1-transparent.png`.

- [ ] **Step 3: Inspect every edit target before image editing**

Use `view_image` on each original file. If the Windows split-root sandbox prevents `view_image`, render a read-only thumbnail into the conversation and inspect it before the corresponding edit. Confirm that each island is the edit target and that only the baked checkerboard is removable background.

- [ ] **Step 4: Produce one flat-key edit per Lab island with built-in image generation**

Issue a separate built-in `image_gen` edit call for each of `island1.png` through `island5.png`, using its local file as the sole edit target and this exact prompt:

```text
Use case: background-extraction
Asset type: interactive game-map island cutout
Input image: the supplied local island PNG is the edit target
Primary request: replace only the baked white-and-gray checkerboard background with a perfectly flat solid #ff00ff chroma-key background for local removal
Subject: preserve the complete island, buildings, trees, cliffs, docks, shoreline water, foam, shadows inside the island art, proportions, crop, colors, and illustration style exactly
Composition: keep the island centered with generous uniform padding; preserve the source square framing
Constraints: background must be exactly one uniform #ff00ff color with no checkerboard, gradient, texture, shadow, reflection, floor plane, or lighting variation; change only the background; crisp antialiased silhouette; no restyling; no new objects; no removed objects; no text; no watermark; do not use #ff00ff inside the preserved island subject
```

After each call, record the exact generated file path returned by the tool. Do not leave the selected project asset only under `$CODEX_HOME/generated_images`.

- [ ] **Step 5: Produce the flat-key Boss edit**

Issue one built-in `image_gen` edit call for `islandboss.png` with this exact prompt:

```text
Use case: background-extraction
Asset type: interactive Final Boss island cutout
Input image: islandboss.png is the edit target
Primary request: replace only the baked white-and-gray checkerboard background with a perfectly flat solid #00ff00 chroma-key background for local removal
Subject: preserve the complete dark fortress island, towers, lava, fire, stairs, internal shadows, red and purple lighting, proportions, crop, colors, and illustration style exactly
Composition: keep the fortress island centered with generous uniform padding; preserve the source landscape framing
Constraints: background must be exactly one uniform #00ff00 color with no checkerboard, gradient, texture, shadow, reflection, floor plane, or lighting variation; change only the background; crisp antialiased silhouette; no restyling; no new objects; no removed objects; no text; no watermark; do not use #00ff00 inside the preserved fortress subject
```

- [ ] **Step 6: Convert each flat key to alpha with the installed helper**

Create `src/imgs/map/`, assign the exact file path returned by the Lab 1 image-generation call to `$lab1GeneratedPath`, then run:

```powershell
$lab1GeneratedPath = Get-ChildItem "$env:USERPROFILE\.codex\generated_images" -Recurse -File |
  Where-Object { $_.Extension -in '.png', '.webp' } |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1 -ExpandProperty FullName
if (-not $lab1GeneratedPath) { throw 'Lab 1 image-generation output was not found' }
python "$env:USERPROFILE\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py" `
  --input $lab1GeneratedPath `
  --out "src\imgs\map\island1-transparent.png" `
  --auto-key border `
  --soft-matte `
  --transparent-threshold 12 `
  --opaque-threshold 220 `
  --despill
```

Repeat with the exact generated paths and exact output names for Lab 2–5 and Boss. Use `--edge-contract 1` only on an asset whose first validation shows a visible chroma fringe.

- [ ] **Step 7: Validate output visually and structurally**

Run: `node tests/map-assets.test.js`

Expected: 1 test passes and all six PNGs report alpha-capable color types.

Inspect each final PNG with `view_image` over a contrasting preview surface. Confirm transparent corners, intact water/foam edges, no checkerboard, no chroma fringe, and no altered island content. If the built-in path cannot preserve the assets or local removal fails, stop and ask the user before any CLI/native-transparency fallback.

- [ ] **Step 8: Commit Task 1**

```powershell
git add tests/map-assets.test.js src/imgs/bgwater.png src/imgs/island1.png src/imgs/island2.png src/imgs/island3.png src/imgs/island4.png src/imgs/island5.png src/imgs/islandboss.png src/imgs/map
git commit -m "feat: prepare interactive island map assets"
```

Checkpoint: six visually validated transparent island assets exist locally, source assets are preserved, and the asset contract is GREEN.

---

### Task 2: Add Pure Map Layout and Boss Unlock Model

**Files:**
- Create: `src/components/game/map-model.js`
- Create: `tests/map-model.test.js`
- Modify: `src/components/game/WorldMap.jsx`

**Interfaces:**
- Produces: `MAP_NODE_LAYOUT`, `getMissionState(lab, completed, activeLabId)`, `isBossUnlocked(labs, completed)`, `getBossState(completed, unlocked)`.
- Consumes later: `IslandNode` and `WorldMap` use positions and lock state without duplicating completion rules.

- [ ] **Step 1: Write failing pure model tests**

```js
// tests/map-model.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { labs } from '../src/data/course.js'
import {
  MAP_NODE_LAYOUT,
  getBossState,
  getMissionState,
  isBossUnlocked,
} from '../src/components/game/map-model.js'

const labIds = labs.flatMap((lab) => lab.exercises.map((exercise) => exercise.id))

test('maps five Labs and one Boss to a stable percentage layout', () => {
  assert.deepEqual(MAP_NODE_LAYOUT.map((node) => node.key), [
    'lab-1', 'lab-2', 'lab-3', 'lab-4', 'lab-5', 'boss',
  ])
  for (const node of MAP_NODE_LAYOUT) {
    assert.ok(node.x >= 0 && node.x <= 80)
    assert.ok(node.y >= 0 && node.y <= 50)
    assert.ok(node.size >= 18 && node.size <= 23)
  }
})

test('keeps Lab mission states open without hard locks', () => {
  const lab = labs[0]
  assert.equal(getMissionState(lab, new Set(), lab.id), 'active')
  assert.equal(getMissionState(lab, new Set(), 'other'), 'available')
  assert.equal(getMissionState(lab, new Set(lab.exercises.map((item) => item.id)), 'other'), 'completed')
})

test('unlocks Boss only after all 25 Lab exercises are complete', () => {
  assert.equal(labIds.length, 25)
  assert.equal(isBossUnlocked(labs, new Set(labIds.slice(0, 24))), false)
  assert.equal(isBossUnlocked(labs, new Set(labIds)), true)
  assert.equal(isBossUnlocked(labs, new Set([...labIds, 'unknown-id'])), true)
})

test('derives locked, available, and completed Boss states', () => {
  assert.equal(getBossState(new Set(), false), 'locked')
  assert.equal(getBossState(new Set(), true), 'available')
  assert.equal(getBossState(new Set(['final-project']), true), 'completed')
})
```

- [ ] **Step 2: Run the model tests and confirm RED**

Run: `node tests/map-model.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `map-model.js`.

- [ ] **Step 3: Implement the pure model**

```js
// src/components/game/map-model.js
import { finalProject } from '../../data/course.js'

export const MAP_NODE_LAYOUT = Object.freeze([
  { key: 'lab-1', x: 2, y: 44, size: 21 },
  { key: 'lab-2', x: 17, y: 22, size: 20 },
  { key: 'lab-3', x: 33, y: 45, size: 22 },
  { key: 'lab-4', x: 49, y: 20, size: 20 },
  { key: 'lab-5', x: 64, y: 44, size: 21 },
  { key: 'boss', x: 79, y: 18, size: 20 },
])

export function getMissionState(lab, completed, activeLabId) {
  if (lab.exercises.every((exercise) => completed.has(exercise.id))) return 'completed'
  if (lab.id === activeLabId) return 'active'
  return 'available'
}

export function isBossUnlocked(labRecords, completed) {
  return labRecords.every((lab) =>
    lab.exercises.every((exercise) => completed.has(exercise.id)),
  )
}

export function getBossState(completed, unlocked) {
  if (!unlocked) return 'locked'
  if (completed.has(finalProject.id)) return 'completed'
  return 'available'
}
```

- [ ] **Step 4: Import the shared Lab-state function from the model**

In `WorldMap.jsx`, remove the local `getMissionState` implementation and re-export the imported function to preserve the existing public test interface:

```js
import { getMissionState } from './map-model'

export { getMissionState } from './map-model'
```

Do not change rendered map markup in this task.

- [ ] **Step 5: Verify the model and existing map regression**

Run: `node tests/map-model.test.js`

Expected: 4 tests pass.

Run: `node tests/world-map.test.js`

Expected: existing map tests still pass.

- [ ] **Step 6: Commit Task 2**

```powershell
git add src/components/game/map-model.js src/components/game/WorldMap.jsx tests/map-model.test.js
git commit -m "feat: model island map progression"
```

Checkpoint: Boss readiness is a pure, tested 25-exercise rule and existing Lab state behavior is unchanged.

---

### Task 3: Render Interactive Islands and Locked Boss Mission Card

**Files:**
- Create: `src/components/game/IslandNode.jsx`
- Modify: `src/components/game/WorldMap.jsx`
- Modify: `src/components/game/MissionCard.jsx`
- Modify: `tests/world-map.test.js`

**Interfaces:**
- Produces: `IslandNode({ mission, image, marker, state, selected, locked, layout, onSelect })`.
- Extends: `MissionCard({ mission, completed, onEnter, finalMission = false, locked = false, readiness = null })`.
- Preserves: `WorldMap({ labs, progress, selectedId, onSelect, onEnterLab, onEnterProject })`.

- [ ] **Step 1: Replace the SSR expectations with failing asset/lock expectations**

Extend `tests/world-map.test.js` with the full imported course so Boss readiness is meaningful:

```js
const labProgressIds = labs.flatMap((item) =>
  item.exercises.map((exercise) => exercise.id),
)

test('renders the ocean, five Lab islands, and a locked Boss island', () => {
  const html = renderToStaticMarkup(React.createElement(WorldMap, {
    labs,
    progress: createProgressModel([]),
    selectedId: finalProject.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /bgwater\.png/)
  for (let number = 1; number <= 5; number += 1) {
    assert.match(html, new RegExp(`island${number}-transparent\\.png`))
  }
  assert.match(html, /islandboss-transparent\.png/)
  assert.match(html, /เลือก Boss Fortress สถานะ ล็อกอยู่/)
  assert.match(html, /aria-disabled="true"/)
  assert.match(html, /ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก/)
  assert.match(html, /disabled=""/)
})

test('unlocks the Boss entry after exactly 25 Lab exercises', () => {
  const html = renderToStaticMarkup(React.createElement(WorldMap, {
    labs,
    progress: createProgressModel(labProgressIds),
    selectedId: finalProject.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /เลือก Boss Fortress สถานะ พร้อมเล่น/)
  assert.doesNotMatch(html, /ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก/)
  assert.match(html, />เข้าสู่ Final Boss</)
})
```

Update the existing general render test to expect `.island-map` content rather than the removed square-node SVG.

- [ ] **Step 2: Run the World Map tests and confirm RED**

Run: `node tests/world-map.test.js`

Expected: FAIL because `bgwater.png`, cleaned islands, and locked Boss markup are not rendered.

- [ ] **Step 3: Implement `IslandNode`**

```jsx
// src/components/game/IslandNode.jsx
const STATE_LABELS = {
  completed: 'ผ่านแล้ว',
  active: 'กำลังทำ',
  available: 'พร้อมเล่น',
  locked: 'ล็อกอยู่',
}

export default function IslandNode({
  mission,
  image,
  marker,
  state,
  selected,
  locked = false,
  layout,
  onSelect,
}) {
  const style = {
    '--island-left': `${layout.x}%`,
    '--island-top': `${layout.y}%`,
    '--island-width': `${layout.size}%`,
  }

  return (
    <button
      className={`island-node island-node--${state}${selected ? ' is-selected' : ''}`}
      style={style}
      type="button"
      aria-label={`เลือก ${mission.worldName} สถานะ ${STATE_LABELS[state]}`}
      aria-disabled={locked || undefined}
      onClick={() => onSelect(mission.id)}
    >
      <img src={image} alt="" draggable="false" />
      <span className="island-marker" aria-hidden="true">{marker}</span>
      <span className="island-caption">{mission.worldName}</span>
      {state === 'completed' && <span className="island-state-badge" aria-hidden="true">✓</span>}
      {locked && <span className="island-lock" aria-hidden="true">🔒</span>}
    </button>
  )
}
```

- [ ] **Step 4: Replace the desktop abstract map with the composed island map**

In `WorldMap.jsx`, import the local assets:

```jsx
import IslandNode from './IslandNode'
import {
  getBossState,
  getMissionState,
  isBossUnlocked,
  MAP_NODE_LAYOUT,
} from './map-model'
import bgwater from '../../imgs/bgwater.png'
import island1 from '../../imgs/map/island1-transparent.png'
import island2 from '../../imgs/map/island2-transparent.png'
import island3 from '../../imgs/map/island3-transparent.png'
import island4 from '../../imgs/map/island4-transparent.png'
import island5 from '../../imgs/map/island5-transparent.png'
import islandBoss from '../../imgs/map/islandboss-transparent.png'

const LAB_ISLANDS = [island1, island2, island3, island4, island5]
const STATE_LABELS = {
  completed: 'ผ่านแล้ว',
  active: 'กำลังทำ',
  available: 'พร้อมเล่น',
  locked: 'ล็อกอยู่',
}
```

Derive readiness after `active`:

```js
const bossUnlocked = isBossUnlocked(labs, completed)
const bossState = getBossState(completed, bossUnlocked)
const completedLabExercises = labs.reduce(
  (sum, lab) => sum + lab.exercises.filter((exercise) => completed.has(exercise.id)).length,
  0,
)
const bossReadiness = { done: completedLabExercises, total: 25 }
```

Replace only the desktop `<svg className="archipelago-map">...</svg>` with:

```jsx
<div
  className="island-map"
  style={{ '--ocean-background': `url(${bgwater})` }}
  role="group"
  aria-label="แผนที่ภารกิจ Cyber Archipelago"
>
  <svg className="island-routes" viewBox="0 0 100 56" aria-hidden="true">
    <path d="M12 39 C20 35 22 26 27 25 S39 38 44 39 S55 26 59 25 S70 38 74 39 S84 28 89 27" />
  </svg>
  {labs.map((lab, index) => (
    <IslandNode
      key={lab.id}
      mission={lab}
      image={LAB_ISLANDS[index]}
      marker={index + 1}
      state={getMissionState(lab, completed, active?.id)}
      selected={selected?.id === lab.id}
      layout={MAP_NODE_LAYOUT[index]}
      onSelect={onSelect}
    />
  ))}
  <IslandNode
    mission={finalProject}
    image={islandBoss}
    marker="B"
    state={bossState}
    selected={selectedIsFinal}
    locked={!bossUnlocked}
    layout={MAP_NODE_LAYOUT[5]}
    onSelect={onSelect}
  />
</div>
```

Keep the mobile path after the art map and replace its contents with:

```jsx
<div className="mobile-quest-path" aria-label="เส้นทางภารกิจสำหรับมือถือ">
  {labs.map((lab, index) => {
    const state = getMissionState(lab, completed, active?.id)
    return (
      <button
        className={selected?.id === lab.id ? 'is-selected' : ''}
        type="button"
        key={lab.id}
        aria-label={`เลือก ${lab.worldName} สถานะ ${STATE_LABELS[state]}`}
        onClick={() => onSelect(lab.id)}
      >
        <img className="mobile-island-thumb" src={LAB_ISLANDS[index]} alt="" />
        <span aria-hidden="true">{index + 1}</span>
        <strong>{lab.worldName}</strong>
        <small>{STATE_LABELS[state]}</small>
      </button>
    )
  })}
  <button
    className={selectedIsFinal ? 'is-selected boss-path' : 'boss-path'}
    type="button"
    aria-label={`เลือก Boss Fortress สถานะ ${STATE_LABELS[bossState]}`}
    aria-disabled={!bossUnlocked || undefined}
    onClick={() => onSelect(finalProject.id)}
  >
    <img className="mobile-island-thumb" src={islandBoss} alt="" />
    <span aria-hidden="true">B</span>
    <strong>Boss Fortress</strong>
    <small>{STATE_LABELS[bossState]}</small>
  </button>
</div>
```

- [ ] **Step 5: Extend Mission Card with explicit locked readiness**

Change the signature and progress derivation:

```jsx
export default function MissionCard({
  mission,
  completed,
  onEnter,
  finalMission = false,
  locked = false,
  readiness = null,
}) {
  const total = locked ? readiness.total : finalMission ? 1 : mission.exercises.length
  const done = locked
    ? readiness.done
    : finalMission
      ? Number(completed.has(mission.id))
      : mission.exercises.filter((exercise) => completed.has(exercise.id)).length
  const percent = total === 0 ? 0 : (done / total) * 100
```

Add locked helper copy before skills and replace the action:

```jsx
{locked && (
  <p className="boss-lock-copy">
    ผ่านแบบฝึก Lab 1–5 ให้ครบทั้ง 25 ข้อ แล้วประตู Final Boss จะเปิด
  </p>
)}
<button
  className="enter-mission pixel-button"
  type="button"
  onClick={onEnter}
  disabled={locked}
>
  {locked ? 'ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก' : finalMission ? 'เข้าสู่ Final Boss' : 'เข้าสู่ Lab'}
</button>
```

Pass the new props from `WorldMap`:

```jsx
<MissionCard
  mission={selected}
  completed={completed}
  finalMission={selectedIsFinal}
  locked={selectedIsFinal && !bossUnlocked}
  readiness={selectedIsFinal ? bossReadiness : null}
  onEnter={selectedIsFinal ? (bossUnlocked ? onEnterProject : undefined) : () => onEnterLab(selected.number - 1, 0)}
/>
```

- [ ] **Step 6: Update mobile Boss state and action semantics**

Use `bossState` in the Boss mobile row label. Set `aria-disabled={!bossUnlocked || undefined}` on the row, but keep `onClick={() => onSelect(finalProject.id)}` so keyboard and touch users can select the locked card and read its requirement. Only Mission Card entry remains disabled.

- [ ] **Step 7: Verify component integration**

Run: `node tests/world-map.test.js`

Expected: all map tests pass, including locked and unlocked Boss rendering.

Run: `node tests/map-model.test.js`

Expected: 4 tests pass.

- [ ] **Step 8: Commit Task 3**

```powershell
git add src/components/game/IslandNode.jsx src/components/game/WorldMap.jsx src/components/game/MissionCard.jsx tests/world-map.test.js
git commit -m "feat: compose interactive island world map"
```

Checkpoint: desktop and mobile render all six local assets, the Boss card communicates readiness, and Final Project entry is unavailable until all 25 Lab exercises are complete.

---

### Task 4: Add Hover Enlargement, State Styling, Theme, and Responsive Polish

**Files:**
- Modify: `src/styles/pixel-map.css`
- Modify: `src/styles/pixel-motion.css`
- Modify: `src/styles/pixel-responsive.css`
- Modify: `src/styles/pixel-lab.css`
- Modify: `tests/pixel-ui.test.js`
- Modify: `tests/typography.test.js`

**Interfaces:**
- Consumes: `.island-map`, `.island-node`, `.island-node--active|completed|available|locked`, `.island-marker`, `.island-caption`, `.island-lock`, `.island-routes`, `.boss-lock-copy`.
- Produces: hover/focus scale `1.12`, absolute no-layout-shift placement, Night overlay, reduced-motion override, and mobile thumbnail layout.

- [ ] **Step 1: Write failing CSS contracts**

Append to `tests/pixel-ui.test.js`:

```js
test('composes the art map and enlarges only the hovered or focused island', () => {
  assert.match(map, /\.island-map\s*\{[^}]*background-image:\s*var\(--ocean-background\)/)
  assert.match(map, /\.island-node\s*\{[^}]*position:\s*absolute/)
  assert.match(map, /\.island-node:is\(:hover,\s*:focus-visible\)\s*\{[^}]*scale\(1\.12\)/)
  assert.match(map, /\.island-node--locked/)
  assert.match(map, /\.island-routes/)
})

test('keeps island state understandable with reduced motion and mobile thumbnails', () => {
  assert.match(motion, /\.island-node--active/)
  assert.match(motion, /prefers-reduced-motion:\s*reduce/)
  assert.match(responsive, /\.island-map\s*\{[^}]*display:\s*none/)
  assert.match(responsive, /\.mobile-island-thumb/)
})
```

Update the earlier contract from `.archipelago-map` to `.island-map`.

- [ ] **Step 2: Run CSS tests and confirm RED**

Run: `node tests/pixel-ui.test.js`

Expected: FAIL because `.island-node` hover/focus and art-map contracts are absent.

- [ ] **Step 3: Replace abstract map rules with art-map rules**

In `pixel-map.css`, keep the existing screen/heading/status-card rules and replace `.archipelago-map`, `.ocean`, `.route`, and `.map-node*` rules with:

```css
.island-map {
  position: relative;
  isolation: isolate;
  width: 100%;
  aspect-ratio: 1672 / 941;
  overflow: hidden;
  background-color: var(--pixel-blue);
  background-image: var(--ocean-background);
  background-position: center;
  background-size: cover;
}
.island-map::before {
  content: "";
  position: absolute;
  z-index: 0;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(180deg, transparent 65%, color-mix(in srgb, var(--pixel-blue) 18%, transparent));
}
.island-routes {
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.island-routes path {
  fill: none;
  stroke: rgba(255, 255, 255, .94);
  stroke-width: 1.25;
  stroke-linecap: round;
  stroke-dasharray: 1 2.3;
  filter: drop-shadow(0 2px 0 rgba(8, 36, 67, .45));
}
.island-node {
  position: absolute;
  z-index: 2;
  top: var(--island-top);
  left: var(--island-left);
  width: var(--island-width);
  padding: 0;
  border: 0;
  color: var(--pixel-ink);
  background: transparent;
  cursor: pointer;
  transform-origin: center bottom;
  transition: transform 180ms ease-out, filter 180ms ease-out;
}
.island-node img {
  display: block;
  width: 100%;
  height: auto;
  pointer-events: none;
  user-select: none;
  filter: drop-shadow(0 9px 7px rgba(5, 37, 57, .34));
}
.island-node:is(:hover, :focus-visible) {
  z-index: 12;
  transform: translateY(-8px) scale(1.12);
  filter: saturate(1.08) brightness(1.05);
}
.island-node:focus-visible {
  outline: 4px solid var(--pixel-warning);
  outline-offset: 4px;
}
.island-node.is-selected { z-index: 8; }
.island-node.is-selected::after {
  content: "";
  position: absolute;
  inset: 12% 9% 4%;
  border: 4px solid var(--pixel-warning);
  border-radius: 50%;
  pointer-events: none;
  filter: drop-shadow(0 0 9px var(--pixel-warning));
}
.island-marker, .island-state-badge, .island-lock {
  position: absolute;
  display: grid;
  place-items: center;
  border: 3px solid var(--pixel-border);
  font-family: var(--pixel-font);
  color: var(--pixel-on-bright);
  background: var(--pixel-warning);
  box-shadow: 3px 3px 0 var(--pixel-shadow);
}
.island-marker { top: -5%; left: 50%; width: 38px; height: 38px; translate: -50% 0; }
.island-state-badge { right: 6%; bottom: 12%; width: 32px; height: 32px; background: var(--pixel-accent); }
.island-lock { top: 26%; left: 50%; width: 44px; height: 44px; translate: -50% 0; background: var(--pixel-danger); }
.island-caption {
  position: absolute;
  right: 5%;
  bottom: 0;
  left: 5%;
  padding: 5px 7px;
  border: 2px solid var(--pixel-border);
  font-family: var(--pixel-font);
  font-size: 14px;
  line-height: 1.1;
  color: var(--pixel-ink);
  background: color-mix(in srgb, var(--pixel-surface) 92%, transparent);
  box-shadow: 3px 3px 0 var(--pixel-shadow);
}
.island-node--completed img { filter: drop-shadow(0 9px 7px rgba(5, 37, 57, .34)) saturate(1.08); }
.island-node--locked img { filter: grayscale(.78) brightness(.54) saturate(.55) drop-shadow(0 8px 10px rgba(0, 0, 0, .58)); }
.island-node--locked { cursor: help; }
.boss-lock-copy { padding: 10px; border: 2px solid var(--pixel-border); color: var(--pixel-ink); background: color-mix(in srgb, var(--pixel-warning) 24%, var(--pixel-elevated)); }
.enter-mission:disabled { cursor: not-allowed; opacity: .62; filter: grayscale(.45); }
.mobile-island-thumb { width: 42px; height: 42px; object-fit: contain; filter: drop-shadow(0 3px 2px rgba(0, 0, 0, .28)); }
```

- [ ] **Step 4: Add Night and active-state motion**

In `pixel-motion.css`, replace the old active square-node animation selectors with:

```css
.island-node--active:not(:hover):not(:focus-visible) {
  animation: island-float 1.8s steps(3) infinite;
}
.island-node--active .island-marker {
  animation: node-pulse 1.2s steps(2) infinite;
}
@keyframes island-float { 50% { transform: translateY(-5px); } }
```

Keep the existing global reduced-motion rule and add:

```css
@media (prefers-reduced-motion: reduce) {
  .island-node:is(:hover, :focus-visible) {
    transform: none;
    filter: none;
  }
}
```

In `pixel-lab.css`, replace the obsolete Night `.archipelago-map` filter with:

```css
:root[data-theme="dark"] .island-map::before {
  background: color-mix(in srgb, #020a12 34%, transparent);
}
:root[data-theme="dark"] .island-caption {
  color: var(--pixel-ink);
  background: color-mix(in srgb, var(--pixel-surface) 94%, transparent);
}
```

- [ ] **Step 5: Keep mobile rows readable with thumbnails**

At `max-width: 720px`, ensure `.island-map { display: none; }` and change the mobile row grid to include thumbnail, number, title, and state without overflow:

```css
@media (max-width: 720px) {
  .island-map { display: none; }
  .mobile-quest-path button {
    grid-template-columns: 42px 36px minmax(0, 1fr) auto;
  }
  .mobile-island-thumb { grid-column: 1; }
  .mobile-quest-path button > span { grid-column: 2; }
  .mobile-quest-path button > strong { grid-column: 3; min-width: 0; }
  .mobile-quest-path button > small { grid-column: 4; }
}
```

Remove duplicate two/three-column mobile declarations that would override this four-column contract. Keep the 390px no-overflow stage/sidebar rules.

- [ ] **Step 6: Run focused visual contract tests**

Run: `node tests/pixel-ui.test.js`

Expected: all pixel UI tests pass.

Run: `node tests/typography.test.js`

Expected: all typography floors pass.

- [ ] **Step 7: Verify full integration**

Run: `npm test`

Expected: every suite passes.

Run: `npm run lint`

Expected: exit 0.

Run: `npm run build`

Expected: Vite emits `bgwater` and all six transparent island assets with no unresolved imports.

- [ ] **Step 8: Commit Task 4**

```powershell
git add src/styles/pixel-map.css src/styles/pixel-motion.css src/styles/pixel-responsive.css src/styles/pixel-lab.css tests/pixel-ui.test.js tests/typography.test.js
git commit -m "style: animate responsive island map"
```

Checkpoint: every desktop island enlarges on hover/focus without layout shift, states remain readable in both themes, reduced motion is honored, and mobile uses a no-overflow vertical list.

---

### Task 5: Browser QA, Documentation, and Final Verification

**Files:**
- Modify: `README.md`
- Modify: `SKILL.md` (durable knowledge only; do not stage or commit)
- Test: all tests and browser acceptance flows

**Interfaces:**
- Consumes: final map assets, map model, IslandNode, WorldMap, MissionCard, and CSS class contracts.
- Produces: measured Browser QA evidence and durable maintenance guidance.

- [ ] **Step 1: Add durable feature documentation**

Add to the README feature list:

```markdown
- Interactive ocean map composed from local island artwork; islands enlarge on hover/focus
- Final Boss island unlocks after all 25 Lab exercises are complete
```

Add to `SKILL.md` without staging it:

```markdown
- Desktop World Map artwork uses `bgwater.png` plus cleaned derivatives under `src/imgs/map`; keep source imports unchanged and preserve alpha edges.
- `src/components/game/map-model.js` is the source of truth for Lab states, percentage positions, and the 25-exercise Final Boss unlock rule.
- Island hover and keyboard focus must enlarge only the targeted absolute-positioned node; preserve reduced-motion and the 390×844 vertical mobile fallback.
```

- [ ] **Step 2: Run fresh automated verification**

Run sequentially:

```powershell
npm test
npm run lint
npm run build
```

Expected: all tests pass, lint exits 0, and production build succeeds with local map assets.

- [ ] **Step 3: Start the local app for Browser QA**

Run the dev server on an available explicit localhost port. Use the Browser skill target-URL selection, read the selected browser documentation fully, and open the exact server URL.

- [ ] **Step 4: Verify desktop Light interaction**

At a desktop viewport:

1. Confirm `bgwater.png` covers the map frame.
2. Confirm Lab 1–5 show their corresponding artwork and Boss shows `islandboss`.
3. Confirm the dotted route sits behind the islands.
4. Hover every Lab and Boss node; measure that the targeted node changes to approximately `scale(1.12)` and moves upward without changing the map frame or sibling positions.
5. Use Tab to focus islands and confirm visible focus plus equivalent enlargement.
6. Select each Lab and confirm Mission Card identity/action changes correctly.
7. Confirm the browser console has no errors.

- [ ] **Step 5: Verify locked and unlocked Boss flows**

With empty/canonical incomplete progress:

1. Select Boss.
2. Confirm its image is darkened and shows a lock.
3. Confirm accessible state contains `ล็อกอยู่`.
4. Confirm Mission Card shows readiness out of 25 and its entry action is disabled.

Then use browser storage to set exactly the 25 known Lab exercise IDs and reload:

1. Confirm Boss becomes full color and accessible state becomes `พร้อมเล่น`.
2. Confirm Mission Card action reads `เข้าสู่ Final Boss` and opens the existing Final Project.
3. Remove the QA storage override or restore the prior canonical progress before finishing.

- [ ] **Step 6: Verify Night, reduced motion, and mobile**

1. Toggle Night and confirm water/islands/labels remain readable.
2. Emulate reduced motion and confirm active floating stops while focus remains visible.
3. Set viewport to 390×844.
4. Confirm `.island-map` is hidden and the vertical mobile path is visible.
5. Confirm six rows show island thumbnails, mission names, and states.
6. Confirm Boss lock/unlock text remains understandable.
7. Confirm `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
8. Confirm bottom navigation does not cover map rows or Mission Card actions.
9. Reset viewport, theme, progress QA data, and browser tab state.

- [ ] **Step 7: Stop the local server and run the final gate**

Stop only the server process started for this task. Run again:

```powershell
npm test
npm run lint
npm run build
```

Expected: all commands exit 0 after documentation and Browser QA cleanup.

- [ ] **Step 8: Commit project documentation only**

```powershell
git add README.md
git commit -m "docs: document interactive island map"
```

Do not stage or commit `SKILL.md`.

Checkpoint: desktop Light/Night, locked/unlocked Boss, hover/focus, reduced motion, and 390×844 mobile behavior are measured and the final automated gate is GREEN.
