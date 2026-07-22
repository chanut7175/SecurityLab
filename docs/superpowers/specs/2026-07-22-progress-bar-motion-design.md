# Progress Bar Motion Design

## Goal

Make the Mission Card progress bar feel active by continuously moving its small green pixel blocks from left to right. The moving green pattern must stay inside the completed portion so the displayed completion percentage remains truthful.

## Approved Behavior

- Keep the existing progress calculation and inline percentage width unchanged.
- Animate only inside the completed-width container, never across the unfilled track.
- Use a dark container background with moving green blocks; do not move a dark overlay over a static green fill.
- Use a CSS transform-based animation with `translateX(...)` and an infinite iteration count.
- Use the exact pixel-like cadence `1.1s steps(12, end) infinite`.
- Use 10px green blocks separated by 2px dark gaps, and move the repeating pattern exactly 12px per loop so the restart is seamless.
- Keep the animation running even when the operating system reports `prefers-reduced-motion: reduce`, because this project explicitly requires the progress indicator to remain animated without changing Windows settings.
- Limit that reduced-motion exception to this green block pattern. Other decorative motion continues to follow the existing reduced-motion rules.
- At 0% completion the completed-width element has zero width, so no green blocks are visible. Partial and full progress continue to show their correct widths.

## Implementation Design

The existing `.pixel-progress span` remains the completed-width element and continues receiving its width from `MissionCard.jsx`. It stays a positioned, overflow-clipped container, but its own background becomes the dark track color. A `::after` pseudo-element renders all visible green blocks, avoiding any React markup or data-flow changes.

The pseudo-element starts 12px before the container and has `width: calc(100% + 12px)`. Its repeating gradient draws 10px green blocks followed by 2px transparent gaps. The keyframes move the entire pattern from `translateX(0)` to `translateX(12px)`. Because the movement distance equals one complete 12px pattern period, the infinite restart has no visible jump. The completed-width container clips the pattern at all times.

The keyframes and animation declaration live with the existing motion styles. The progress geometry and visual clipping rules remain with the map/card styles. Inside the existing reduced-motion media query, only the pseudo-element receives explicit duration and infinite-iteration overrides so the global motion reduction does not stop this requested indicator.

## Accessibility and Semantics

The existing `aria-label` remains the source of truth for assistive technology. The animation is decorative and adds no text, focus target, or interaction. Color and motion do not replace the numeric `done/total COMPLETE` label.

## Error and Edge Cases

- Zero total continues to produce 0% through the existing calculation.
- Zero progress shows no moving blocks because the completed-width container has zero width.
- Full progress shows moving green blocks across the full track without changing its completion value.
- Narrow partial fills clip the green pattern rather than overflowing into the unfilled track.
- No JavaScript timer or animation lifecycle is introduced, so there is no runtime error state or cleanup requirement.

## Verification

- Add a regression test that checks the completed-width container is dark and clipped, the pseudo-element owns the green repeating blocks, and the keyframes move exactly from 0px to 12px.
- Check that the reduced-motion block explicitly preserves only this progress animation.
- Run `npm test`, `npm run lint`, and `npm run build`.
- Verify in a browser that the green blocks move seamlessly within partial progress, no dark overlay travels across static green blocks, and motion continues while `prefers-reduced-motion: reduce` is active.

## Out of Scope

- Changing progress calculation, completion data, or `MissionCard.jsx` markup.
- Animating the unfilled portion of the track.
- Adding a global motion preference control.
- Changing the outer progress frame, dimensions, labels, or layout of the Mission Card.
