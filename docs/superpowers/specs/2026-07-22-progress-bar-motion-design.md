# Progress Bar Motion Design

## Goal

Make the Mission Card progress bar feel active by continuously moving a pixel-style highlight from left to right. The animation must stay inside the green completed portion so the displayed completion percentage remains truthful.

## Approved Behavior

- Keep the existing progress calculation and inline percentage width unchanged.
- Animate only inside the filled green area, never across the unfilled track.
- Use a CSS transform-based animation with `translateX(...)` and an infinite iteration count.
- Use the exact pixel-like cadence `1.1s steps(12, end) infinite`.
- Keep the animation running even when the operating system reports `prefers-reduced-motion: reduce`, because this project explicitly requires the progress indicator to remain animated without changing Windows settings.
- Limit that reduced-motion exception to this progress highlight. Other decorative motion continues to follow the existing reduced-motion rules.
- At 0% completion the filled element has zero width, so no highlight is visible. Partial and full progress continue to show their correct widths.

## Implementation Design

The existing `.pixel-progress span` remains the filled element and continues receiving its width from `MissionCard.jsx`. It becomes a positioned, overflow-clipped container. A `::after` pseudo-element provides the moving highlight, avoiding any React markup or data-flow changes.

The pseudo-element uses a lighter pixel-compatible gradient and moves from outside the left edge to outside the right edge through `transform: translateX(...)`. The fill clips it at all times, preventing the animation from suggesting progress beyond the completed percentage.

The keyframes and animation declaration live with the existing motion styles. The progress geometry and visual clipping rules remain with the map/card styles. Inside the existing reduced-motion media query, only the pseudo-element receives explicit duration and infinite-iteration overrides so the global motion reduction does not stop this requested indicator.

## Accessibility and Semantics

The existing `aria-label` remains the source of truth for assistive technology. The animation is decorative and adds no text, focus target, or interaction. Color and motion do not replace the numeric `done/total COMPLETE` label.

## Error and Edge Cases

- Zero total continues to produce 0% through the existing calculation.
- Zero progress shows no moving highlight because the clipped fill has zero width.
- Full progress shows the highlight across the full filled track without changing its completion value.
- Narrow partial fills clip the highlight rather than overflowing into the unfilled track.
- No JavaScript timer or animation lifecycle is introduced, so there is no runtime error state or cleanup requirement.

## Verification

- Add a regression test that checks the fill is positioned and clipped, the pseudo-element exists, and the animation uses transform-based infinite motion.
- Check that the reduced-motion block explicitly preserves only this progress animation.
- Run `npm test`, `npm run lint`, and `npm run build`.
- Verify in a browser that the highlight stays within partial progress and continues moving while `prefers-reduced-motion: reduce` is active.

## Out of Scope

- Changing progress calculation, completion data, or `MissionCard.jsx` markup.
- Animating the unfilled portion of the track.
- Adding a global motion preference control.
- Changing the colors, dimensions, labels, or layout of the Mission Card.
