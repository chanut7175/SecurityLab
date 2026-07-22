# Goal Companion Design

## Goal

Keep the current coding objective visible while a learner works lower on a Lab page. Add an optional fixed mascot companion using the existing `src/imgs/ava.png`; its speech bubble repeats the current mission title, objective, and security concept without removing or changing the original Quest Log.

## Approved Experience

- Show the companion on every normal Lab challenge and on the Final Project workspace.
- Keep the original goal inside `QuestLog` so learners still encounter the complete mission introduction before coding.
- Render the companion as a viewport-fixed overlay that remains visible while the page scrolls and may overlap page content.
- On desktop, place it at the lower-left in the sidebar region and above the fixed footer.
- On tablet and mobile, move it to the lower-right above the bottom navigation.
- Open the speech bubble by default for a learner who has no saved preference.
- The open bubble shows three pieces of current challenge data: mission title, objective, and security concept.
- A close control collapses the bubble, leaving only a small `ava.png` mascot button. Clicking or keyboard-activating that mascot reopens the bubble.
- Remember only whether the bubble is collapsed. That preference persists across refreshes, challenge changes, Lab changes, and entry into the Final Project.
- Never persist a copy of mission content. Title, objective, and concept always come from the currently rendered `challenge`, so they update immediately even while the companion remains collapsed.

## Visual Design

The companion follows the existing pixel-RPG language: hard borders, offset shadow, compact labels, and the active theme's surface and text colors. The speech bubble points toward the mascot with a CSS-generated pixel tail. Its hierarchy is:

1. a small `ภารกิจปัจจุบัน` eyebrow;
2. the current challenge title;
3. a `เป้าหมาย` label and `challenge.objective`;
4. a `แนวคิด Security` label and `challenge.concept`.

The close control sits in the bubble header and remains visually separate from the content. The collapsed mascot is intentionally smaller than the expanded composition but large enough to remain an obvious button. Both states use the existing `ava.png` rather than introducing a new generated asset.

The bubble receives viewport-relative maximum width and height. Long content scrolls inside the bubble with `overflow-y: auto` instead of expanding beyond the screen. Its tail direction and alignment change at the mobile breakpoint so the bubble opens inward and stays within the viewport.

## Component and Data Flow

Create a focused `GoalCompanion` component under `src/components/game/`. `ChallengeWorkspace` supplies the current `challenge` (or the three required fields) and renders the companion once alongside the existing workspace content. Both the normal Lab route and Final Project route already render `ChallengeWorkspace`, so the integration remains shared and cannot drift between those experiences.

`GoalCompanion` is presentational except for its open/collapsed preference. It does not query course data, derive the active challenge, or duplicate navigation state. On each React render it reads the supplied current challenge values, ensuring a challenge transition updates the visible text without depending on an effect or the saved preference.

The existing `key={challenge.id}` behavior may remount `ChallengeWorkspace` when the learner changes challenge. Therefore the component initializes its collapsed state from storage rather than assuming local state survives navigation.

## Persistence Contract

Use one stable, feature-specific local-storage key, `secure-quest-goal-companion-collapsed`, whose value represents only the collapsed boolean.

- Missing, unreadable, or unrecognized values fall back to the expanded state.
- Closing writes the collapsed state; reopening writes the expanded state.
- Storage access is guarded so a denied or unavailable `localStorage` does not break the Lab. In that case the control still works for the current mount using React state.
- No challenge ID, title, objective, concept, or other course content is stored.

This separation is essential: presentation preference survives navigation, while mission content remains a direct projection of the current `challenge` prop.

## Responsive Positioning and Layering

Desktop positioning aligns the fixed companion with the lower-left sidebar space and leaves clearance for the fixed system footer. The bubble may extend rightward/upward over the main workspace, which is an approved part of this overlay design.

At the existing responsive breakpoint where the sidebar becomes bottom navigation, the companion moves to the lower-right. Its bottom offset includes the bottom-navigation height plus a safe visual gap. Width uses a viewport-aware cap so neither the bubble nor its focus outline causes horizontal overflow at the project's narrow-screen target.

The companion's stacking level is above workspace panels and editor content, but below the fixed system header and navigation surfaces. Expanded and collapsed states use the same anchoring container so toggling does not cause document reflow.

## Accessibility and Interaction

- Implement the close control and collapsed mascot as native buttons.
- Give each control a Thai accessible name describing its action, such as closing or reopening the current-goal helper.
- Preserve a visible keyboard focus treatment consistent with other pixel controls.
- Associate the bubble title and content semantically using headings/labels rather than relying only on visual placement.
- Treat the mascot image as decorative inside the labeled button to avoid announcing redundant image text.
- Do not auto-close, animate repeatedly, or steal focus when the challenge changes.
- If any of title, objective, or concept is absent, omit that section rather than rendering `undefined` or an empty labeled block.

## Files and Boundaries

- `src/components/game/GoalCompanion.jsx`: companion markup, guarded persistence, and open/collapse interaction.
- `src/App.jsx`: render the companion from the shared `ChallengeWorkspace` with current challenge data.
- The appropriate existing pixel stylesheet(s): fixed positioning, bubble/tail treatment, themes, responsive placement, focus state, and constrained scrolling.
- Existing test files or a focused component test: behavior and styling-contract regression coverage.

Do not remove or rewrite `QuestLog`, alter course content, change challenge navigation, change scoring/progress, introduce a new image asset, or modify editor/compiler behavior.

## Error and Edge Cases

- A remount after changing challenges preserves collapsed state but renders the newly supplied mission when reopened.
- Direct entry into the Final Project uses Final Project title, objective, and concept.
- Corrupt or inaccessible storage falls back safely and never blocks the workspace.
- Long Thai or English content remains readable in an internally scrollable bubble.
- Rapid close/open actions produce the latest requested state without timers.
- Night Mode maintains readable text, border, button, and focus contrast.
- Narrow screens keep both the companion and bottom navigation usable without horizontal overflow.

## Verification

- Add a test proving the expanded companion renders current title, objective, and concept.
- Add tests for close, collapsed-avatar reopen, and the default-expanded fallback.
- Add a persistence test proving the collapsed preference survives remounting.
- Add a challenge-change test proving content updates to the new challenge and old mission text is not retained.
- Add coverage for unavailable or malformed local storage.
- Assert desktop lower-left and mobile lower-right/above-navigation CSS contracts, maximum sizing, internal overflow, and stacking behavior.
- Run the focused tests, full test suite, lint, and production build.
- Verify manually in Day and Night modes at desktop and mobile widths, including normal Labs, challenge transitions, refresh, and the Final Project.

## Out of Scope

- Editing or improving lesson wording.
- Replacing the original Goal/Quest Log.
- Dragging or freely repositioning the companion.
- Per-Lab visibility preferences.
- Persisting companion content or scroll position.
- Generating a new mascot image or adding speech audio.
