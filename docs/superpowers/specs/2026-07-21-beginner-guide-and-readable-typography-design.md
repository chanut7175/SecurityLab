# Beginner Guide and Readable Typography Design

**Date:** 2026-07-21
**Status:** Approved for implementation

## Goal

Make Secure Quest genuinely usable by learners with no JavaScript or web-security background by enlarging all instructional text and adding an always-visible, exercise-specific, step-by-step guide to all 25 lab exercises and the Final Project.

## Scope

- Use an extra-large default typography scale throughout the learning experience.
- Add a specific beginner guide for every lab exercise and the Final Project.
- Keep hints progressive and solutions optional, except worked examples whose solution stays open by default.
- Preserve the existing compiler, test cases, XP rules, progress storage, course order, and secure frontend-only boundaries.
- Keep desktop and mobile layouts readable without horizontal page scrolling.

## Learning Experience

Each challenge page follows this order:

1. Story and objective.
2. “Before you code” explanation of the input, expected output, and a concrete example.
3. An always-visible “Follow these steps” guide with numbered cards.
4. Syntax Lens for the language constructs used by the challenge.
5. Code Editor and Compile & Test output.
6. Progressive hints and the optional complete solution.
7. A production-security reminder.

Every lab-exercise guide contains four to seven ordered steps, while the Final Project contains six to eight. Each step states:

- the action the learner should perform;
- the variable, method, operator, or structure to use;
- a short syntax fragment rather than the full solution;
- why the step is necessary;
- a checkpoint describing the expected intermediate value or behavior.

Starter-code comments use numbered markers such as `TODO 1` and `TODO 2` that correspond to the guide cards. Worked examples are treated differently: their completed starter code remains visible and the guide walks through the finished code line by line before asking the learner to compile it.

## Difficulty Progression

- **Labs 1–2:** Five to seven detailed steps. Instructions explicitly describe variable declarations, conversions, method calls, comparisons, and return values.
- **Lab 3:** Four to six steps. The guide still gives the implementation order but lets the learner assemble authorization expressions.
- **Labs 4–5:** Four to five steps. Instructions emphasize security reasoning, fail-closed behavior, safe defaults, and operational consequences without reproducing complete expressions.
- **Final Project:** Six to eight checklist steps that combine session, request validation, authentication, authorization, safe response, and deny-by-default behavior.

Hints remain separate from the always-visible guide. They reveal increasingly specific help one item at a time and must not reduce XP.

## Typography and Layout

The default learning typography is extra large:

- General body and lesson copy: 18px.
- Beginner-guide copy: 19px.
- Beginner-guide step headings: 20–22px.
- Editor, solution, and output code: 17px.
- Buttons and navigation: at least 16px.
- Metadata and secondary labels: at least 14px.
- Thai instructional paragraphs use a line height of approximately 1.65–1.8.

The guide is a vertical numbered sequence. On wide screens, a step card may place explanation and the short code fragment side by side. On narrow screens, all content stacks into a single column. Code fragments can scroll inside their own container, but the page itself must not scroll horizontally.

## Architecture

### `src/data/course.js`

Retains challenge metadata, starter code, solutions, syntax definitions, hints, and automated test cases. Non-example starter code receives numbered TODO comments aligned with its guide.

### `src/data/course-guides.js`

Exports a guide map keyed by each `challenge.id`, including `final-project`. A guide has this conceptual shape:

```js
{
  mode: 'walkthrough' | 'practice',
  beforeYouCode: {
    input: 'Plain-language input description',
    output: 'Plain-language output description',
    example: 'Concrete input → output example'
  },
  steps: [
    {
      title: 'Short action title',
      instruction: 'What to do next',
      syntax: 'Short JavaScript fragment',
      why: 'Why this step matters',
      checkpoint: 'Expected intermediate state'
    }
  ]
}
```

### `src/components/LearningGuide.jsx`

Receives a challenge identifier and its guide data. It renders “Before you code,” the ordered step cards, walkthrough/practice labeling, and a friendly missing-guide warning. It does not manage editor state, compile code, or reveal solutions.

### `src/guide-validator.js`

Provides pure validation functions for guide coverage and shape. It checks guide IDs, modes, before-you-code fields, minimum step count, required step fields, worked-example modes, and correspondence between practice guides and numbered TODO comments.

### `src/App.jsx`

`ChallengeWorkspace` looks up the current guide and renders `LearningGuide` between the mission objective and Syntax Lens. The existing editor, runner, result, hint, and solution flow remains unchanged.

### `src/styles.css`

Defines the extra-large typography baseline, guide-card presentation, responsive stacking, code overflow behavior, and spacing needed for the longer lesson pages.

## Data Flow and Failure Behavior

The current challenge ID selects guide data from the guide map. `ChallengeWorkspace` passes that immutable data to `LearningGuide`, while editor state and compilation continue through the existing runner path.

Missing or malformed guide data must not crash the challenge page or block the editor. `LearningGuide` renders a visible Thai warning that the learning guide is incomplete. Automated validation prevents this state from being shipped for any known challenge.

Compiler failures, timeouts, and test-result rendering remain unchanged. Guide content never executes and cannot alter XP or completion state.

## Verification Strategy

Add a Node-based automated test command that verifies:

- all 25 exercises and the Final Project have guide entries;
- every guide has complete before-you-code fields and at least four steps;
- every step has title, instruction, syntax, reason, and checkpoint text;
- the first exercise in every lab uses walkthrough mode;
- practice exercises use numbered TODO comments consistent with their guide;
- all official challenge solutions still pass their existing test cases.

Final verification also runs ESLint and a Vite production build. Browser QA covers a worked example, a practice challenge, hint and solution behavior, compile results, desktop layout, a mobile-width layout, readable typography, and absence of horizontal page overflow.

## Non-Goals

- No real backend, database, authentication, or authorization state.
- No change to compiler restrictions or security boundaries.
- No font-size preference toggle; the extra-large scale is the new default.
- No wizard that locks the learner into one step at a time.
- No generated or generic guide text; each guide is authored for its specific exercise.

## Acceptance Criteria

- A new learner can understand what to write first, what each operation does, and how to verify intermediate progress without opening the full solution.
- All 26 learning activities have visible, ordered, challenge-specific guidance.
- The instructional hierarchy remains clear despite the larger type and longer content.
- Existing compilation, hints, solutions, XP, and progress behavior continues to work.
- Automated validation, lint, production build, and responsive browser checks pass.
