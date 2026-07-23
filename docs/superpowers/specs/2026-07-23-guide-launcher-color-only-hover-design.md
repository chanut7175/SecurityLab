# GUIDE Launcher Color-Only Hover Design

## Goal

Keep the floating GUIDE launcher visually responsive to pointer hover without moving it. Other buttons continue using the shared Pixel Lift interaction.

## Scope

- Change only the GUIDE launcher hover behavior.
- Preserve the existing Light and Night semantic hover colors, border, shadow, text color, and compatible icon color.
- Preserve the desktop launcher position at `top: 50%` with its resting `translateY(-50%)`.
- Preserve the compact launcher position at widths up to `1000px` with `transform: none`.
- Preserve the existing pressed (`:active`) behavior.
- Do not change React components, modal behavior, accessibility labels, focus styles, or other button hover behavior.

## CSS Behavior

The shared semantic hover rule continues to supply color, border, and shadow feedback. A GUIDE-specific rule overrides only `transform`:

- Desktop hover: `transform: translateY(-50%)`
- Widths up to `1000px`: `transform: none`

This keeps the launcher at its resting position while allowing the semantic theme colors to remain visible.

## Regression Coverage

Add a CSS regression test proving:

- The desktop GUIDE hover preserves `translateY(-50%)`.
- The compact GUIDE hover preserves `transform: none`.
- The GUIDE launcher still participates in the semantic hover color system.
- Shared Pixel Lift remains enabled for other buttons.

## Verification

Run:

- Focused GUIDE and button-hover tests
- `npm test`
- `npm run lint`
- `npm run build`
