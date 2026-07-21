# Interactive Island Map Assets Design

## Context

Secure Quest currently renders the Cyber Archipelago as an abstract SVG route with square mission nodes. The new map must use the learner-provided raster assets to create a game-like ocean journey while preserving the existing mission selection, progress, theme, accessibility, and mobile behavior.

Source assets:

- `src/imgs/bgwater.png` — ocean background.
- `src/imgs/island1.png` through `src/imgs/island5.png` — Lab 1 through Lab 5.
- `src/imgs/islandboss.png` — Final Project / Final Boss.

The island files contain a baked checkerboard rather than real transparency. The implementation must create cleaned derived assets and leave the source files unchanged.

## Goals

- Replace the abstract desktop SVG nodes with a composed ocean-and-island map similar in rhythm to the approved reference.
- Keep Labs 1–5 available without hard locks.
- Keep Final Boss visible but locked until all 25 Lab exercises are complete.
- Make each island respond to mouse hover and keyboard focus by enlarging and lifting without shifting the rest of the layout.
- Preserve Mission Card, Trainer Status, progress/XP, Light/Night Mode, reduced-motion behavior, and mobile no-overflow guarantees.
- Retain accessible mission names and Thai state descriptions.

## Non-goals

- No changes to course content, runner behavior, guides, solutions, or completion storage.
- No new map backend, database, or account state.
- No map drag, zoom, physics, or free-roaming character.
- No copying additional franchise artwork or introducing external network assets.

## Asset Preparation

Create derived transparent PNGs under `src/imgs/map/`:

- `island1-transparent.png`
- `island2-transparent.png`
- `island3-transparent.png`
- `island4-transparent.png`
- `island5-transparent.png`
- `islandboss-transparent.png`

Only the baked white/gray checkerboard is removed. Island art, water edges, buildings, colors, shadows, and original proportions remain intact. The original imported assets stay untouched for traceability.

The application bundles these derived assets locally through Vite imports. It does not fetch images at runtime.

## Architecture

### WorldMap

`WorldMap` remains responsible for:

- resolving the selected mission;
- deriving Lab state (`completed`, `active`, or `available`);
- deriving Final Boss lock state;
- supplying progress data to Mission Card and Trainer Status;
- rendering the desktop art map and mobile quest list.

The legacy SVG ocean, route, square nodes, and `foreignObject` buttons are replaced on desktop by an `IslandMap` composition. Existing mobile quest-path behavior remains, enhanced with island thumbnails where space allows.

### IslandNode

Introduce a focused presentational component:

```text
IslandNode({ mission, image, number, state, selected, locked, position, onSelect })
```

Each node is a real button containing:

- cleaned island image;
- numbered mission marker;
- Lab/Boss label;
- completed, active, available, or locked state indicator.

The node receives its desktop position through CSS custom properties so layout data stays separate from rendering logic.

### Final Boss unlock rule

Final Boss is unlocked only when every exercise in every Lab is complete:

```js
labs.every((lab) => lab.exercises.every((exercise) => completed.has(exercise.id)))
```

The rule intentionally ignores unknown progress IDs and does not depend on XP totals.

While locked:

- the Boss island remains visible and focusable;
- selecting it may show the Final Boss Mission Card and unlock requirement;
- entering Final Boss is disabled;
- accessible text explains that all Lab 1–5 exercises must be completed.

When unlocked, the same island and Mission Card become normal entry points to `FinalProject`.

## Desktop Composition

The map frame uses the source ratio `1672 / 941`, `bgwater.png` as a cover background, and a clipped relative positioning context.

The six islands form a left-to-right zigzag journey:

- Lab 1: lower-left starting island.
- Lab 2: upper-left-center.
- Lab 3: lower-center.
- Lab 4: upper-right-center.
- Lab 5: lower-right.
- Final Boss: far-right endpoint with stronger locked/unlocked treatment.

Positions and sizes use percentages rather than fixed pixels. Decorative dotted route segments sit behind all island buttons and do not receive pointer events.

Island overlap is deliberate but labels and primary click regions must not cover adjacent islands. Selected and hovered islands receive a higher stacking order.

## Interaction and Motion

Default island interaction:

- `transform: translateY(0) scale(1)`;
- mouse hover and keyboard focus lift approximately 8px and scale to about `1.12`;
- drop shadow and highlight strengthen during hover/focus;
- transition uses a short stepped or ease-out motion consistent with the existing game UI;
- position is absolute, so scaling causes no layout shift.

State presentation:

- `active`: subtle floating/pulse animation.
- `completed`: visible check badge and success highlight.
- `selected`: clear ring or glow above the normal state.
- `locked Boss`: darkened/desaturated image, lock badge, reduced glow, and no Final Project entry action.
- `unlocked Boss`: full color, stronger danger glow, and normal hover/focus scale.

`prefers-reduced-motion: reduce` disables floating/pulse behavior and reduces hover/focus transition duration while retaining a visible non-motion selection outline.

## Mission Card Behavior

Lab cards keep current progress, skills, and entry action.

When the locked Boss is selected:

- title remains `Boss Fortress`;
- progress communicates Lab completion readiness;
- the primary action is disabled and reads `ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก`;
- helper copy explains the requirement in Thai.

When unlocked, the action reads `เข้าสู่ Final Boss` and invokes the existing `onEnterProject` callback.

## Responsive Behavior

### Desktop and tablet

- The composed art map appears when the viewport is wider than 720px.
- The frame preserves its aspect ratio and scales as one unit.
- At tablet width, Mission Card and Trainer Status continue using the existing stacked layout.

### Mobile at 390×844

- The large composed map is hidden.
- The existing vertical mobile quest path remains the primary navigation.
- Each row may show a small cleaned island thumbnail, number, title, and Thai status.
- Boss row visibly communicates locked/unlocked state.
- The list and status cards remain single-column.
- `scrollWidth <= clientWidth`, and bottom navigation must not cover map controls.

## Theme and Visual Treatment

- The ocean artwork remains recognizable in both themes.
- Light Mode uses the source art at normal brightness.
- Night Mode may apply a controlled brightness/saturation filter plus a dark overlay, while keeping islands and labels readable.
- State rings, labels, locks, and focus indicators use the existing semantic pixel tokens.
- Text never relies on the raster art alone for contrast; markers and status labels receive their own semantic surfaces.

## Accessibility

- Every island is a semantic button with a Thai accessible name containing mission name and state.
- Locked Boss uses `aria-disabled="true"` and blocks Final Project entry without removing focusability or its explanation.
- Keyboard focus produces the same enlargement/highlight intent as hover, with a visible focus outline.
- Decorative water, routes, and ambient effects are hidden from assistive technology.
- Mobile rows expose the same mission and lock information as desktop islands.

## Testing

### Automated tests

- Asset imports resolve and all six cleaned assets exist.
- Lab nodes map to `island1` through `island5` in order.
- Boss unlock remains false until all 25 Lab exercise IDs are complete.
- Boss unlock becomes true at exactly 25 completed Lab exercises.
- Locked Boss is `aria-disabled`, cannot invoke Final Project entry, and displays Thai unlock copy.
- Unlocked Boss invokes the existing Final Project callback.
- Hover/focus/state CSS contracts and reduced-motion override exist.
- Existing map, progress, localization, typography, runner, lint, and build tests continue passing.

### Browser QA

- Desktop Light: ocean background, all five Lab islands, Boss island, route, labels, and status cards render correctly.
- Hover every island: only the targeted island scales/lifts and it remains fully clickable.
- Keyboard focus mirrors the visual hover treatment.
- Complete-state indicators and Mission Card selection stay synchronized.
- Locked Boss cannot enter Final Project and explains the requirement.
- A browser state with all 25 Lab exercises complete unlocks Boss and allows entry.
- Night: artwork and text remain readable.
- Mobile 390×844: art map switches to the vertical list, no horizontal overflow, and Boss lock state remains clear.
- Browser console contains no errors.

## Acceptance Criteria

- `bgwater.png` is the desktop map background.
- Labs 1–5 use the corresponding cleaned island assets.
- Final Boss uses the cleaned `islandboss.png` asset.
- Hover and keyboard focus enlarge the targeted island without layout shift.
- Labs 1–5 remain directly selectable.
- Final Boss stays locked until all 25 Lab exercises are complete, then becomes enterable.
- Existing Mission Card, Trainer Status, theme, accessibility, mobile navigation, and learning flows remain functional.
- Automated tests, lint, production build, and desktop/Night/mobile Browser QA pass.
