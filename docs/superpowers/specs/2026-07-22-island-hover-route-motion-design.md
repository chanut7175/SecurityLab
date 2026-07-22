# Island Hover and Route Motion Design

## Goal

Make the desktop Cyber Archipelago feel more responsive by strengthening island hover/focus feedback and animating the dashed route between islands without distracting from lesson navigation.

## Current State

- Island hover and keyboard focus use `translateY(-8px) scale(1.12)` with a 180ms ease-out transition.
- The route is one static SVG path with `stroke-dasharray: 1 2.3`.
- The desktop art map is hidden at widths up to 720px, where the existing mobile mission list is used instead.

## Interaction Design

Hovering or keyboard-focusing an island will raise it by 10px and scale it to 1.16 over 220ms with a soft deceleration curve. The targeted island keeps the existing elevated z-index, saturation, brightness, focus outline, and bottom-center transform origin so nearby nodes do not reflow.

The existing route curve will be split into five visually continuous SVG path segments, one for each connection from Lab 1 through the Boss. Each segment will animate `stroke-dashoffset` at a constant linear speed. Negative animation delays will stagger the five segments so motion is already flowing on first render rather than pausing during startup.

## Accessibility and Responsive Behavior

- Keyboard focus receives the same island transform as pointer hover.
- Under `prefers-reduced-motion: reduce`, route animation is disabled and the existing no-transform focus/hover behavior remains in force.
- Mobile mission rows and the 390×844 no-overflow contract remain unchanged because the art map is not rendered visually at that breakpoint.

## Files and Boundaries

- `src/components/game/WorldMap.jsx`: split only the route SVG geometry into five segments.
- `src/styles/pixel-map.css`: strengthen island hover/focus transition and define the dashed route animation contract.
- `src/styles/pixel-motion.css`: define route keyframes and explicitly disable route motion for reduced-motion users.
- `tests/pixel-ui.test.js`: assert scale, lift, dash animation, staggered delay, and reduced-motion behavior.

No course data, map positions, island assets, progress state, sidebar, sticky header, or mobile layout will change.

## Verification

- Use test-first CSS/markup contract coverage.
- Run the focused pixel UI test, full test suite, lint, and production build.
- In a browser, hover and keyboard-focus every island; confirm only the target enlarges and no sibling moves.
- Confirm route segments flow continuously in normal motion, remain static with reduced motion, and introduce no desktop or mobile horizontal overflow.
