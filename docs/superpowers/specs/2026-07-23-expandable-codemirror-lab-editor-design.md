# Expandable CodeMirror Lab Editor Design

**Date:** 2026-07-23
**Status:** Approved design, pending implementation plan

## Goal

Make beginner Lab code easier to read and edit without reducing the usable
size of the validation, run result, and Security test panel.

## Scope

- Replace the plain JavaScript `textarea` editor with CodeMirror 6.
- Keep the current side-by-side workbench as the default desktop layout.
- Add an expanded editor mode that places the full-width Battle Log below the
  full-width editor.
- Preserve the current lesson flow, runner, grading, draft, reset, solution,
  and Battle Log behavior.

## Layout Behavior

The default desktop state remains:

1. Code editor on the left.
2. Battle Log on the right.

The editor header gains a toggle button:

- Collapsed label: `⛶ ขยาย Editor`
- Expanded label: `▣ กลับ Side-by-side`
- The button exposes its state through `aria-pressed`.

When expanded:

1. The code editor occupies the full workbench width.
2. The Battle Log moves to the next row.
3. The Battle Log occupies the full workbench width.
4. Existing run results remain mounted and visible.
5. Toggling layout does not reset code, results, hints, or draft state.

At viewport widths of 1000px or less, the existing stacked layout remains the
source of truth and the expand toggle is hidden because the editor is already
full width.

## Component Design

`ChallengeWorkspace` owns a boolean `editorExpanded` UI state because it
controls the shared layout containing both `CodeBattleConsole` and `BattleLog`.

The workbench receives the modifier class
`battle-workbench--editor-expanded` while expanded.

`CodeBattleConsole` receives:

- `expanded`
- `onToggleExpanded`
- the existing code, running, project, run, and reset values and callbacks

The Battle Log component and its data contract remain unchanged.

## CodeMirror Integration

The handwritten line-number column and controlled `textarea` are replaced by a
focused JavaScript CodeMirror 6 component.

Required editor behavior:

- JavaScript parsing and syntax highlighting.
- Visually distinct keyword, string, number, comment, function, and property
  tokens.
- Dark theme aligned with the existing pixel editor palette.
- Two-space indentation.
- Tab and Shift+Tab indentation.
- Horizontal scrolling for long lines; no automatic line wrapping.
- Accessible editor label: `JavaScript code`.
- Existing code remains the source of truth.
- Every CodeMirror content change calls the existing `updateCode(nextCode)`.

Autocomplete, minimap, multi-file tabs, lint popovers, format-on-save, and
other IDE features are out of scope.

## State and Data Flow

1. `ChallengeWorkspace` reads the existing draft or Starter Code.
2. That string is passed to CodeMirror.
3. CodeMirror changes call `updateCode(nextCode)`.
4. `updateCode` continues to update React state and `sessionStorage`.
5. Run and grading continue to consume the same `code` string.
6. Reset and Apply Solution update the same source of truth, and CodeMirror
   reflects the new controlled value.

Expanded mode is presentation-only. It does not change the code string,
simulation input, Data Contract diagnostics, test results, XP, or completion
state.

## Accessibility

- The expand control is a real button with a visible focus state.
- `aria-pressed` communicates expanded state.
- The CodeMirror content area has an accessible name.
- Keyboard editing supports the existing two-space indentation behavior.
- The mobile layout does not expose a redundant invisible interaction.
- Syntax colors retain readable contrast against the editor background.

## Responsive Behavior

- Above 1000px: default side-by-side with an optional expanded stacked mode.
- At or below 1000px: existing stacked workbench, expand control hidden.
- Battle Log minimum width and content layout are not reduced in either mode.
- Existing mobile footer, Contract sheet, and navigation behavior remain
  unchanged.

## Testing

Regression coverage must verify:

- The expand button renders with the correct label and `aria-pressed` state.
- The workbench modifier changes only the layout.
- Expanded mode uses one column and keeps both Editor and Battle Log mounted.
- Mobile keeps the existing stacked layout and hides the redundant toggle.
- CodeMirror uses JavaScript language support and syntax highlighting.
- Editor changes still write the existing challenge draft.
- Reset and Apply Solution update the editor value.
- Run and grading receive the same code string as before.
- Existing Battle Log, curriculum, Data Contract, and runner tests remain
  unchanged and passing.

## Non-Goals

- No curriculum or challenge data changes.
- No Battle Log redesign.
- No grading or runner changes.
- No database or backend changes.
- No persistence of the expanded/collapsed UI preference.
- No Monaco editor or full IDE feature set.

