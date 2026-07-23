# Semantic Button Hover System Design

**Date:** 2026-07-23  
**Status:** Approved design, pending implementation plan  
**Scope:** Secure Quest interactive button styling in Light and Dark themes

## Context

Secure Quest has a consistent pixel visual language for default and pressed buttons, but hover behavior is uneven across the interface. Some controls change only when pressed, some have component-specific hover effects, and others have no visible hover state. A broad global `button:hover` rule would create regressions for artwork controls such as islands and the Byte Guardian avatar.

The approved direction is a semantic button-state system with a **Pixel Lift** interaction. It must cover actionable controls across the application while preserving specialized artwork interactions, selected states, disabled states, existing layout, and React behavior.

## Goals

- Give actionable buttons a clear and consistent hover response.
- Support Light and Dark themes with readable text, icons, borders, and backgrounds.
- Preserve the meaning of primary, neutral, selected, warning, danger, and disabled controls.
- Keep mouse, keyboard, touch, and reduced-motion behavior coherent.
- Reuse semantic theme tokens rather than duplicating hard-coded theme colors.
- Prevent hover styles from leaking into artwork-based controls.

## Non-Goals

- Redesigning button layout, dimensions, labels, icons, or component structure.
- Adding JavaScript hover state or changing click behavior.
- Replacing emoji or raster artwork.
- Changing CodeMirror, curriculum content, progress behavior, or navigation flow.
- Applying a generic background to island artwork or the avatar mascot.

## Interaction Model

### Default

Each button keeps its existing semantic role and base styling.

### Hover

An enabled actionable button:

- moves upward by 2px;
- gains a stronger pixel shadow;
- uses a clearer border;
- changes to a role-appropriate hover surface;
- updates text and compatible icons through the same foreground color.

The transition remains short and stepped to match the pixel interface.

### Active or Pressed

The existing pressed-button metaphor remains:

- the button moves down by 3px;
- the shadow contracts;
- active feedback takes precedence over hover lift.

### Focus Visible

Keyboard focus keeps the warning-colored outline and remains visible when the focused control is also hovered. Hover must not remove or obscure the focus ring.

### Disabled or Locked

Disabled controls:

- do not lift;
- do not gain a hover shadow;
- do not change to an enabled hover surface;
- use muted foreground and surface colors;
- show a non-interactive cursor.

Disabled and locked state styling takes precedence over shared hover styling.

### Selected or Current

Selected navigation and current-step controls retain their existing semantic surface. Hover may lift the control and strengthen its shadow, but must not replace the selected color with a neutral or unrelated color.

## Semantic Theme Tokens

`pixel-tokens.css` will define the same explicit token contract in both Light and Dark theme blocks:

- `--pixel-button-hover-surface`
- `--pixel-button-hover-ink`
- `--pixel-button-hover-border`
- `--pixel-button-hover-shadow`
- `--pixel-button-primary-hover-surface`
- `--pixel-button-primary-hover-ink`
- `--pixel-button-selected-hover-surface`
- `--pixel-button-selected-hover-ink`
- `--pixel-button-warning-hover-surface`
- `--pixel-button-warning-hover-ink`
- `--pixel-button-danger-hover-surface`
- `--pixel-button-danger-hover-ink`
- `--pixel-button-disabled-surface`
- `--pixel-button-disabled-ink`

Warning and danger controls use their dedicated semantic tokens instead of switching to the primary green accent.

All foreground and surface pairs must be readable in their target theme. The implementation must not depend on a Light-only foreground such as a hard-coded dark green when used on a Dark-theme surface.

## Button Families

### Shared Neutral Controls

Examples:

- Sidebar navigation
- Back
- Reset
- Expand Editor
- Theme Toggle
- Hint and Solution controls
- Modal close controls
- Data Contract drawer controls

These use the shared neutral hover surface and foreground.

### Primary Controls

Examples:

- Run Mission
- Enter Lab or Mission
- Next Mission
- Primary Quiz action
- Apply Solution to Editor

These keep the primary accent identity and use a stronger primary hover treatment.

### Selected Controls

Examples:

- Current Sidebar entry
- Selected Learning Hub tab
- Selected mission step
- Selected Quiz choice where applicable

These preserve their selected identity and add only compatible lift, border, or shadow feedback.

### Warning and Danger Controls

Warning or danger controls retain their semantic color family on hover. A destructive or cautionary action must not appear equivalent to a primary success action.

### Disabled and Locked Controls

Examples:

- Locked Final Boss
- Disabled Quiz pagination
- Exhausted hint action
- Running-state Run Mission button

These receive no lift or enabled hover color.

### Artwork Controls Excluded from Shared Background Hover

- Island artwork buttons
- Byte Guardian avatar artwork
- Other controls whose visible shape is an image rather than a button frame

Their existing component-specific hover and focus behavior remains authoritative. Shared button rules must not add a rectangular background or generic pixel shadow around them.

## Text and Icon Color

- Text icons, glyph wrappers, and SVG icons should inherit `currentColor`.
- SVG elements that are intended to follow button foreground should use `currentColor` for fill or stroke.
- Emoji and raster images remain unchanged.
- Child labels such as `small` text must not retain a muted color that becomes unreadable on the hover surface.
- Selected, warning, danger, and disabled children inherit the foreground defined for their state.

## CSS Architecture

### `pixel-tokens.css`

Owns semantic state values for Light and Dark themes.

### `pixel-shell.css`

Owns the shared actionable-button contract for `.pixel-button` and Sidebar navigation, including hover, active, disabled, icon inheritance, and the common Pixel Lift behavior.

### `pixel-lab.css`

Owns Lab-specific variants such as Run, Expand Editor, Learning Tools, Quiz, Glossary, Guide, contract controls, selected states, and role-specific exceptions.

### `pixel-map.css`

Owns map and mission-card variants while protecting island artwork from shared framed-button hover styling.

### `pixel-motion.css`

Owns the stepped transition contract and the reduced-motion override.

The implementation must use selectors scoped to enabled controls, such as `:enabled:hover` or an equivalent `:not(:disabled):hover` selector. It must not introduce inline styling or React hover state.

## Motion and Reduced Motion

Normal interaction uses a short 140–160ms stepped transition for color, background, border, shadow, and transform.

When `prefers-reduced-motion: reduce` is active:

- hover color and contrast feedback remain;
- transform-based lift is disabled;
- active-state movement is disabled if it would create motion;
- focus indication remains unchanged.

## Accessibility Requirements

- Hover is supplementary; keyboard focus and selected state remain understandable without it.
- Focus rings remain visible above hover surfaces.
- Disabled controls remain visibly and behaviorally disabled.
- Text and functional icons remain readable in both themes.
- State is never communicated by motion alone.
- Touch users retain pressed and selected feedback even though hover is unavailable.

## Regression Tests

Automated tests will verify:

- both themes define the complete semantic button-state token contract;
- shared enabled buttons implement Pixel Lift;
- disabled controls cannot receive lift or enabled hover colors;
- primary, neutral, selected, warning, and danger families retain their semantic identity;
- focus-visible is not overridden by hover;
- reduced motion disables transform while preserving color feedback;
- island and avatar artwork are excluded from generic background hover;
- compatible text and SVG icons follow the button foreground;
- existing active and selected selectors remain present.

Tests must be written before production CSS changes and observed failing for the missing behavior.

## Browser Verification

Browser verification will inspect representative controls in both Light and Dark themes:

- Sidebar navigation
- Theme Toggle
- Expand Editor
- Run and Reset
- Hint and Solution
- Quiz actions and pagination
- Glossary and Related Terms
- Disabled Final Boss

For each representative family, verification will compare computed foreground, background, border, shadow, and transform before and during hover. It will also confirm:

- the focus ring remains visible;
- disabled controls do not move;
- artwork controls do not receive a generic framed background;
- no console errors are introduced.

## Command Verification

After browser verification, run:

```text
npm test
npm run lint
npm run build
```

All commands must exit successfully before the implementation is reported complete.

## Acceptance Criteria

- Actionable buttons across the application have a coherent Pixel Lift hover.
- Light and Dark themes use readable, theme-appropriate colors.
- Text and compatible icons change together.
- Primary, neutral, selected, warning, danger, and disabled meanings remain distinct.
- Disabled and locked controls never appear interactive on hover.
- Island and avatar artwork keep their specialized behavior without a generic button frame.
- Focus-visible and reduced-motion behavior meet the requirements above.
- No React architecture, layout, or click behavior changes.
- Browser checks and all required commands pass.
