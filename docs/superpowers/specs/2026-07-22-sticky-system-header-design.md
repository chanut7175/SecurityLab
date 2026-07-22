# Sticky System Header Design

## Goal

Keep the Secure Quest system header visible at the top of the viewport while the learner scrolls any page. The header may overlay scrolling content after it becomes stuck.

## Scope

- Preserve the existing `GameShell` markup and the system header's `position: sticky` behavior.
- Remove the vertical overflow constraint on the game shell that currently prevents the sticky header from tracking the viewport.
- Continue clipping unintended horizontal overflow.
- Preserve the existing sidebar, footer, responsive navigation, dimensions, theme behavior, and z-index ordering.

## Design

The game shell will allow vertical overflow to remain visible while clipping only horizontal overflow. This keeps the document as the vertical scroll container, allowing `.system-bar` to stick to `top: 0` with its existing z-index. Because the header remains in normal document flow before sticking, the page does not need an artificial spacer or JavaScript scroll handling. Once stuck, its opaque surface may cover content moving beneath it, as requested.

## Alternatives Considered

1. `position: fixed`: reliable viewport attachment, but removes the header from document flow and requires coordinated spacing changes for the stage and sidebar.
2. JavaScript scroll handling: unnecessary state and event-listener complexity for behavior supported directly by CSS.

## Verification

- Add a regression assertion for the game shell's vertical-overflow and sticky-header contract.
- Run the focused shell/UI tests.
- Run the full test, lint, and production build commands.
- Verify that desktop and mobile responsive rules still preserve the sticky system header and do not introduce horizontal page overflow.

## Non-goals

- No redesign of the header.
- No changes to sidebar or footer positioning.
- No changes to lesson content or application behavior.
