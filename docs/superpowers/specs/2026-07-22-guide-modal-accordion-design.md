# Fixed Guide Button and Full-screen Accordion Modal Design

## Status

Approved on 2026-07-22.

## Goal

Move the long Quest Guide out of the normal Lab document flow so learners can reach Syntax Lens and the code editor without scrolling past four to seven full instructional cards. Preserve all current teaching content behind an always-available Guide control.

## Scope

- Replace the inline `LearningGuide` presentation in Lab and Final Project workspaces with a fixed Guide launcher and a full-screen modal.
- Keep the existing `courseGuides` data shape and all Before You Code, instruction, rationale, checkpoint, and syntax content.
- Present individual guide steps as independently expandable accordion items.
- Use the same solution for every challenge rendered by `ChallengeWorkspace`.
- Preserve the existing Quest Log, Syntax Lens, editor, runner, results, hints, solution, Goal Companion, and challenge progression.

## Out of Scope

- Rewriting or shortening course content.
- Tracking guide completion as learner progress.
- Persisting modal or accordion state to localStorage.
- Synchronizing accordion steps with editor cursor position.
- Changing challenge, runner, XP, or completion data.

## Selected Approach

Use a fixed `GUIDE` button at the right-center of the viewport. Activating it opens a modal overlay above the entire application. The modal contains the complete guide but uses accordion rows so only the information the learner chooses is expanded.

This approach was selected over a side drawer because the existing instruction and syntax content needs more horizontal room. It was selected over a split guide center because a continuous accordion is simpler to scan, operates naturally on mobile, and adds less navigation state.

## Page Flow

The normal Lab page renders in this order:

1. Quest Log
2. Syntax Lens
3. Code Battle editor and Battle Log
4. Victory feedback and learning tools

The inline Quest Guide no longer consumes vertical space between the Quest Log and Syntax Lens. The fixed Guide launcher remains available while the learner scrolls anywhere in the challenge.

## Fixed Guide Launcher

### Desktop

- Use a native button fixed to the right edge and vertically centered in the viewport.
- Show a compass icon and the visible label `GUIDE`.
- Use the existing pixel border, shadow, focus, Light/Night palette, and button interaction language.
- Keep the launcher above page content and the Goal Companion, but below the open modal.
- The button follows the learner for the entire Lab scroll.

### Tablet and Mobile

- At widths up to 1000px, place the launcher at the lower-right above the fixed navigation instead of the center edge so it does not cover the single-column workspace.
- At the mobile breakpoint, use a compact icon control above the fixed bottom navigation and expose the full Thai accessible name.
- Respect safe-area insets and preserve the existing no-horizontal-overflow contract.

## Modal Layout

The modal uses a fixed viewport overlay with a dimmed backdrop and a dialog surface above the system bar, sidebar, bottom navigation, and Goal Companion.

### Desktop Dialog

- Fill nearly the entire viewport with a small outer inset so the overlay remains visually recognizable.
- Constrain content to a readable maximum width centered inside the dialog.
- Keep the modal header sticky while the dialog body scrolls.
- Display the current mission title, guide mode, step count, and a large close button in the header.

### Mobile Dialog

- Fill the full dynamic viewport without decorative outer margins.
- Use a sticky compact header with a touch-friendly close button.
- Scroll only the dialog body; the page underneath remains locked.
- Stack all Before You Code and expanded accordion content into one column.

## Guide Content

### Before You Code

Keep Input, Output, and Example visible at the top of the modal. Use compact cards that form three columns on desktop and one column on mobile. This gives the learner the contract before individual implementation steps without requiring another interaction.

### Accordion Summary

Each collapsed row shows:

- step number;
- step title;
- a single-line syntax preview;
- an expand/collapse indicator.

Long titles and syntax previews wrap or truncate within the row without causing horizontal overflow.

### Expanded Step

Expanding a row reveals the existing:

- instruction;
- `ทำไมต้องทำ` rationale;
- `เช็กตัวเอง` checkpoint;
- full syntax block.

Desktop uses the available width to keep explanation and syntax comfortably readable. Mobile stacks them vertically. Multiple rows may remain expanded simultaneously so learners can compare steps.

## Interaction State

- The modal is closed when a challenge first renders.
- The first accordion row is expanded by default; every other row starts collapsed.
- Opening and closing the modal does not reset expanded rows during the same challenge.
- Changing `challenge.id` resets the accordion to only the first row and updates all displayed content immediately.
- No guide UI state is persisted across a reload or a new browser session.
- Opening or closing the guide never modifies editor code, runner output, hints, solution visibility, XP, or challenge completion.

## Components and Responsibilities

### `GuideLauncher`

- Owns whether the modal is open.
- Renders the fixed native button.
- Coordinates focus restoration after the modal closes.
- Passes the current challenge identity and guide data to the modal.

### `GuideModal`

- Renders the backdrop, dialog, sticky header, Before You Code cards, and accordion list.
- Owns expanded step IDs for the current challenge.
- Handles close button, Escape, backdrop dismissal, focus entry, and background scroll locking.
- Resets expanded rows when the challenge identity changes.

### `GuideAccordionItem`

- Renders one summary button and its associated panel.
- Receives explicit expanded state and an onToggle callback.
- Does not read course data or global state directly.

`ChallengeWorkspace` remains the integration point. It looks up `courseGuides[challenge.id]`, removes the inline `LearningGuide`, and renders one `GuideLauncher` with the current challenge and guide.

## Accessibility and Keyboard Behavior

- The launcher and every accordion trigger are native buttons.
- The dialog uses `role="dialog"`, `aria-modal="true"`, and a programmatic label tied to the current mission heading.
- Opening moves focus into the dialog, initially to the close button or dialog heading.
- Tab and Shift+Tab remain inside the open modal.
- Escape closes the modal.
- Closing restores focus to the fixed Guide launcher.
- Each accordion button exposes `aria-expanded` and `aria-controls`; each panel is labelled by its trigger.
- Background content is not keyboard-interactive while the modal is open.
- Reduced-motion mode removes entrance and accordion movement without changing visibility or interaction.

## Scroll and Layering

- Lock document scrolling for the lifetime of the open modal and restore the previous body overflow value on close or unmount.
- Keep scrolling inside the modal body, not on the backdrop.
- Use a modal z-index above the sticky system bar, sidebar, mobile navigation, fixed Guide launcher, and Goal Companion.
- Dismiss only when the backdrop itself is activated; clicks inside the dialog never close it.

## Missing or Invalid Guide Data

The Guide launcher remains available when guide data is missing or incomplete. Opening the modal renders the existing non-blocking warning explaining that Editor, Test Results, Hint, and solution remain usable. The modal must not throw, render empty accordion controls, or prevent closing.

## Testing

Add regression coverage for:

- removing the inline guide from normal document flow while keeping Syntax Lens and the editor;
- rendering the fixed launcher for Lab and Final Project challenges;
- opening and closing through the launcher, close button, Escape, and backdrop;
- preventing dialog clicks from dismissing the modal;
- first-step-open default and independent accordion toggles;
- preserving expanded rows across close/reopen within one challenge;
- resetting to the first row and replacing content when `challenge.id` changes;
- focus entry, focus containment, and focus restoration;
- document scroll lock setup and cleanup;
- missing-guide warning behavior;
- Light/Night themes, reduced motion, mobile launcher placement, dynamic viewport height, and no horizontal overflow;
- existing editor state, runner, challenge navigation, Goal Companion, lint, tests, and production build.
