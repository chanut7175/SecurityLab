# Borderless Goal Companion Avatar Design

## Goal

Make the Goal Companion mascot feel like a directly interactive character instead of an image inside a rectangular UI control. The mascot must remain recognizable, keyboard accessible, responsive, and consistent in both expanded and collapsed companion states.

## Scope

- Update only the Goal Companion avatar presentation and interaction.
- Use the existing `src/imgs/ava.png` as the resting image.
- Use the existing `src/imgs/avahover.png` for hover and keyboard-focus feedback.
- Preserve the current Goal bubble, challenge updates, persistence, positioning, and open/close behavior.

## Component Design

Render the resting and hover artwork as two stacked images in one reusable avatar artwork element. Both source images are 1536×1024, so swapping opacity does not cause layout shift.

- Expanded state: the avatar remains decorative beside the Goal bubble, but hovering it swaps to `avahover.png` and applies the motion treatment.
- Collapsed state: the borderless native button wraps the same artwork. Clicking it or activating it by keyboard reopens the Goal Companion.
- Both image variants remain decorative to assistive technology because the surrounding button provides the collapsed-state accessible name and the expanded Goal bubble already provides the companion context.

Using two pre-rendered images avoids a first-hover loading flash and avoids adding React hover state. CSS controls opacity and motion.

## Visual Design

- Remove the collapsed button's border, background, padding, and rectangular box shadow.
- Keep the button's hit area equal to the visible mascot size.
- Use a 200×200px avatar on desktop and a 76×76px avatar at the existing mobile breakpoint; give the desktop companion a 540px rail so the 328px Goal bubble remains readable beside it.
- Preserve pixel-art rendering and the existing cover crop so the mascot fills its visible area.
- A subtle alpha-aware `drop-shadow` may remain on the artwork; no rectangular frame or panel may be visible.
- On hover or keyboard focus, swap to `avahover.png` and apply `translateY(-4px) scale(1.08)` over 180ms.
- Use an outline only for `:focus-visible` so mouse users do not see a frame while keyboard users retain a clear focus indicator.

## Motion and Accessibility

- The collapsed control remains a native `button` with its existing Thai accessible label.
- Hover styling must also respond to `:focus-visible` for keyboard parity.
- Under `prefers-reduced-motion: reduce`, remove transform and transition animation while retaining the resting-to-hover image swap and visible keyboard focus.

## Responsive Behavior

- Desktop avatar size: 200×200px for expanded and collapsed states, with a 540px companion rail and 328px maximum Goal bubble.
- Mobile avatar size at `max-width: 720px`: 76×76px for expanded and collapsed states.
- Existing fixed companion positions and the 390×844 no-horizontal-overflow contract remain unchanged.

## Testing

Add regression coverage that verifies:

- both avatar image assets are rendered in expanded and collapsed states;
- `avahover.png` is imported and available without runtime state changes;
- the collapsed button has no border, background, padding, or rectangular shadow;
- desktop and mobile dimensions match the approved design;
- hover and keyboard focus swap image opacity and apply the transform;
- reduced-motion removes movement without disabling the image swap;
- existing open/close, persistence, current-challenge, overflow, lint, and build checks continue to pass.

## Out of Scope

- Changing the Goal bubble layout or content.
- Making the expanded decorative mascot close the companion when clicked.
- Editing either PNG asset.
- Adding sound, idle animation, or new persistence state.
