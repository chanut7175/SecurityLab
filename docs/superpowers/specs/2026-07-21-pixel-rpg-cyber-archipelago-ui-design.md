# Secure Quest: Cyber Archipelago — Pixel RPG UI Design

**Date:** 2026-07-21  
**Status:** Approved design, pending written-spec review  
**Scope:** Full visual and component redesign of the existing frontend-only learning game

## 1. Context

Secure Quest already contains five Labs, twenty-five challenges, one Final Project, an in-browser JavaScript runner, progressive hints, solutions, XP/progress, a glossary, and twenty-six always-visible Beginner Guides. The current interface uses a modern rounded-card visual style. The redesign will make the product feel like an original pixel-art cybersecurity RPG inspired by the general layout and energy of the supplied references without copying their characters, maps, names, or branded assets.

The project remains a teaching sandbox. It will not gain a backend, real authentication, a database, remote accounts, or production authorization logic.

## 2. Goals

- Give the entire application a coherent, playful Pixel RPG identity.
- Redesign both the World Map and Lab experience, not merely recolor the current layout.
- Preserve every learning capability and the existing beginner-readable font floors.
- Make progress, missions, hints, test results, and successful completion feel like game actions.
- Translate all user-facing compile and test-result text into Thai.
- Keep the experience responsive, keyboard accessible, and comfortable with reduced motion.
- Use original Secure Quest visual assets and cybersecurity concepts.

## 3. Non-goals

- Reproducing Pixelmon, Pokémon, or any supplied reference pixel-for-pixel.
- Adding combat mechanics that distract from completing the security exercises.
- Changing exercise logic, official solutions, Guide step order, or runner security boundaries.
- Adding a game engine, animation library, router, backend, telemetry, or network dependency.
- Reducing Thai lesson, Guide, code, control, or metadata text below the approved readability floor.

## 4. Creative Direction

The product becomes **Secure Quest: Cyber Archipelago**, an original island world in which each security topic is represented by a distinct cyber biome:

1. **Input Forest** — input validation and allowlisting.
2. **Identity City** — authentication and login behavior.
3. **Access Arena** — authorization and ownership decisions.
4. **Session Harbor** — sessions, cookies, logout, and CSRF.
5. **Ops Observatory** — logging, errors, CORS, dependencies, and security events.
6. **Boss Fortress** — the Secure Docs Final Project.

The visual palette uses warm parchment-cream backgrounds, ink-black outlines, bright security green, ocean blue, signal yellow, and small danger-red accents. UI surfaces use 2–3px borders, squared or lightly stepped corners, and 4px offset shadows. Pixel textures may appear in non-reading backgrounds, but never over the Beginner Guide, editor, or test output.

Light Mode presents the archipelago during the day with parchment cream, sky blue, bright green, and ink-black borders. Night Mode presents the same world after dark with deep navy and black-green surfaces, neon green and cyan accents, and signal yellow. Night Mode is a deliberately authored palette, not an inversion of Light Mode.

All map art, emblems, and the **Byte Guardian** mascot are original Secure Quest designs. They may be implemented with inline SVG, CSS pixel shapes, and small local assets so they remain sharp and require no remote download.

## 5. Typography and Readability

- Pixel-style display font: logo, English headings, XP, rank, level, and short status labels only.
- Thai lesson and Guide copy: readable Thai-capable sans-serif.
- Body and story text: minimum 18px.
- Beginner Guide copy: 19px.
- Guide step title: 21px.
- Code, editor, syntax, and output values: 17px.
- Buttons and controls: minimum 16px.
- Metadata: minimum 14px.
- Long Thai text keeps generous line-height and never uses the pixel display font.
- The implementation bundles one project-local, open-license Latin pixel-display WOFF2 with a system monospace fallback. Fonts must not depend on a CDN.

## 6. Application Shell

### Desktop

The shared shell contains:

- A thin top system bar with the Secure Quest logo, current XP, rank, cleared missions, and system status.
- A left Game Menu with World Map, Labs, Final Boss, and Glossary navigation.
- A central game stage that renders the active view.
- A right-side World Map stack containing Mission Card and Trainer Status. This right column is not rendered on Lab, Final Project, or Glossary views.

Navigation state continues to live in React. The redesign does not introduce URL routing.

### Mobile

- The left menu becomes a fixed bottom navigation.
- XP and rank collapse into a compact top status strip.
- The right-side status card moves into document flow.
- Touch targets remain at least 44px high where practical.
- Content includes enough bottom padding that fixed navigation does not cover controls.

## 7. World Map

The Dashboard becomes a World Map screen:

- The map occupies the primary central panel and uses a responsive SVG/CSS archipelago.
- Every Lab is a keyboard-focusable mission node.
- Node states are Active, Completed, Available, and Boss. The application will not add hard progression locks that prevent the learner from opening an existing Lab.
- Selecting a node updates the Mission Card without immediately navigating.
- The Mission Card shows Lab number, title, difficulty, cleared count, skills, progress bar, and an Enter Lab button.
- A Trainer Status panel shows rank, total XP, completed missions, and the Byte Guardian.
- On small screens, the visual map becomes a vertical quest path with the same mission-state information.

## 8. Lab and Final Project Layout

### Quest Header

Shows the biome emblem, Lab title, exercise completion count, earned XP, and a five-node exercise path. The Final Project uses the Boss Fortress treatment and readiness meter.

### Quest Log

The existing Mission Brief becomes a pixel-framed Quest Log containing:

- Mission type and difficulty.
- Security concept.
- Story.
- Objective.
- Final Project requirements when applicable.

### Beginner Guide

The Guide remains always visible before Syntax Lens and the editor. It is restyled as Quest Steps but keeps all current content:

- Before-you-code Input, Output, and Example.
- Ordered step number, title, instruction, syntax, reason, and checkpoint.
- Walkthrough/practice mode label.
- Non-blocking warning when Guide data is missing.

### Code Battle Console

The existing editor becomes the Code Battle Console:

- File name, line count, and code remain visible.
- Compile & Test becomes the primary **Run Mission** action, with a clear secondary label explaining that it compiles and tests the JavaScript.
- Reset remains immediately available.
- The code runner, timeout, and worker boundary do not change.

### Battle Log

The output panel becomes the Battle Log:

- Empty, running, compile-error, failed-test, and all-pass states remain distinct.
- Failed tests show the Thai expected and received labels.
- A completed mission displays Thai success text, earned XP, and the next-mission action.
- Result rows use a short CSS stagger reveal while all rows exist in the DOM immediately; no runner or navigation logic waits for the animation.

### Learning Tools

- Hint becomes a Clue Item and continues to reveal one hint at a time.
- Solution becomes a Strategy Scroll and retains the Apply to Editor action.
- The server-boundary reminder becomes a System Notice.

## 9. Thai Compile and Test Copy

All user-facing runner and result copy will be Thai:

| Existing text | New text |
| --- | --- |
| OUTPUT · TEST RESULTS | ผลการรันและทดสอบ |
| ALL PASS | ผ่านทั้งหมด |
| CHECK CODE | ตรวจโค้ดอีกครั้ง |
| Expected | ค่าที่ควรได้ |
| Received | ค่าที่ได้รับ |
| Compile Error | คอมไพล์ไม่สำเร็จ |
| MISSION CLEARED | ภารกิจสำเร็จ |
| Compile & Test | รันภารกิจ |

Every test-case label in all twenty-five challenges and the Final Project will be translated into clear Thai. JavaScript identifiers, syntax, values, and code remain in English. Runner errors and timeout copy stay actionable and Thai.

## 10. Component Architecture

The current App component will be decomposed only where the redesign benefits:

- `GameShell` — top status, navigation, main stage, footer.
- `GameSidebar` — World Map, Lab, Final Boss, and Glossary navigation.
- `WorldMap` — archipelago, mission selection, node states.
- `MissionCard` — selected Lab details and entry action.
- `TrainerStatus` — XP, rank, mission completion, mascot.
- `QuestHeader` — Lab/Project identity and exercise path.
- `QuestLog` — mission brief and requirements.
- `LearningGuide` — existing Guide behavior with pixel styling.
- `CodeBattleConsole` — editor controls and runner boundary.
- `BattleLog` — output and test-result states.
- `LearningTools` — hints, solution, and system notice.
- `PixelEffects` — decorative, non-essential state effects.

`App` remains the owner of current view, selected Lab/exercise, completed missions, XP, and localStorage persistence. `ChallengeWorkspace` remains the owner of editor code, runner state, result, solution visibility, and hint index. Presentation components receive explicit props and do not read or write progress storage directly.

## 11. Data Flow

1. The Dashboard derives mission progress from the existing completed-mission Set.
2. Selecting a map node updates local selected-mission UI state.
3. Enter Lab sets the existing view, Lab index, and exercise index.
4. Run Mission sends the same code, function name, tests, and timeout to the existing Web Worker runner.
5. The runner result is rendered by Battle Log using Thai labels.
6. A passing result invokes the existing completion callback and localStorage persistence.
7. Animation classes are derived from existing state; they never become a source of truth.

## 12. Light/Night Theme Architecture

- Themeable colors use semantic CSS custom properties such as page, surface, elevated surface, ink, muted ink, border, shadow, accent, success, warning, danger, editor, and output colors.
- The active value is expressed as `data-theme="light"` or `data-theme="dark"` on the document root.
- A small pre-React bootstrap in `index.html` reads `secure-quest-theme` inside `try/catch`. If no valid saved value exists, it applies `prefers-color-scheme` before the first painted application frame.
- A focused `useTheme` hook exposes the resolved theme and toggle action. It persists only an explicit learner choice.
- While there is no saved learner choice, the hook listens for operating-system theme changes. After an explicit choice, the saved value wins on future visits.
- Invalid storage values and unavailable localStorage fall back to the current operating-system preference without breaking rendering.
- Light and Night Mode both preserve the approved typography floors, visible focus states, and readable contrast. The editor remains dark in both modes but receives theme-appropriate borders and status colors.
- Theme color transitions last about 160ms and affect color/background/border/shadow only. Reduced-motion mode removes the transition.

## 13. Motion Design

- Page/view change: short pixel wipe or stepped fade.
- Active map node: gentle float and pulse.
- Card hover/focus: 2–4px lift with offset-shadow change.
- Button activation: one-step downward press.
- Compile/running: block progress sweep and small lightning flicker.
- Battle Log: quick row reveal.
- Success: short pixel burst, XP count-up, and completed-node flash.
- Final Boss: brief warning glow and very light initial shake.

Animations target roughly 120–600ms, do not block interaction, do not change layout dimensions, and do not cover instructional content. Under `prefers-reduced-motion: reduce`, decorative animation and smooth scrolling are disabled.

## 14. Error and Fallback Behavior

- Missing Guide data continues to show a Thai non-blocking warning while leaving the editor usable.
- Compile errors, worker errors, and timeouts show a Thai explanation and keep Reset/Solution available.
- If optional decorative art fails, textual mission labels, buttons, and progress remain functional.
- SVG nodes include text or accessible labels; color is never the only state indicator.
- Existing runner restrictions and server-boundary notice remain unchanged.
- No UI animation may suppress, delay, or alter a runner result.

## 15. Responsive and Accessibility Requirements

- Validate at desktop, tablet, and 390×844 mobile viewport.
- No horizontal page overflow.
- World Map uses a mobile quest-path fallback rather than shrinking labels into unreadable nodes.
- Editor and Battle Log stack vertically below 1000px.
- Beginner Guide and Before-you-code sections become one column at 720px.
- Keyboard users can reach navigation, mission nodes, exercise nodes, editor controls, hints, solutions, and next actions.
- Every interactive control has a visible pixel-style focus state.
- Statuses pair color with Thai text and/or icons.
- Semantic regions and existing ARIA labels are preserved or improved.

## 16. Testing Strategy

### Automated

- Keep all current Guide validation and official-solution tests.
- Verify twenty-six Guides and 127 steps remain available.
- Verify practice TODO markers remain aligned with Guide steps.
- Add UI-source/component tests for required Pixel RPG shell elements.
- Add localization validation so runner statuses and all test labels shown to learners are Thai.
- Add CSS contract checks for typography floors, pixel tokens, mobile stacking, focus states, and reduced-motion handling.
- Run `npm test`, `npm run lint`, and `npm run build`.

### Browser QA

- Navigate World Map → select mission → Enter Lab.
- Confirm map and quest-path states reflect progress.
- Confirm Guide appears before the console and stays readable.
- Run incomplete starter code and receive a Thai failed result.
- Reveal hints one at a time.
- Reveal/apply the solution and receive a Thai all-pass result.
- Complete the Final Boss and verify all seven tests.
- Check desktop and 390×844 mobile layouts for overflow and navigation coverage.
- Check keyboard focus, reduced-motion behavior, and console errors.

## 17. Acceptance Criteria

- The World Map and Lab screens unmistakably read as one coherent original Pixel RPG.
- No Pokémon/Pixelmon-branded character, name, map, or copied asset is included.
- All existing Labs, challenges, Final Project, Guide content, TODOs, hints, solutions, glossary, runner, XP, and progress behavior remain available.
- All compile/test user-facing statuses and every test-case label are Thai.
- Approved font floors remain intact.
- Mobile 390×844 has no horizontal overflow or controls hidden by fixed navigation.
- All automated checks, lint, production build, and browser QA pass without console errors.

