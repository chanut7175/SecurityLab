# Integrate Curriculum V3 Into Islands Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the existing Cyber Archipelago map and five Learning Hubs the only navigation for Curriculum V3.

**Architecture:** Adapt each V3 chapter into the matching existing island metadata so the map keeps its artwork, Overview, Theory, and Quiz while Lab progress comes from the chapter's 25 V3 exercises. Render a five-concept selector inside each island's Lab tab, then reuse `V3ConceptPage` and `FullStackLabWorkspace` for each concept. Keep quiz/final-project progress in the existing session record and V3 Lab progress in the V3 session record, joined through a small view-model adapter.

**Tech Stack:** React 19, JavaScript, Vite, Node test runner, existing Web Worker Lab runtime.

## Global Constraints

- `/` renders the Cyber Archipelago map.
- Five V3 chapters map to islands 1–5 in canonical order.
- Every island contains 5 concepts × 5 exercises.
- There is no separate `curriculum=legacy` or standalone V3 course screen.
- Known `?concept=<id>` links open that concept inside its island; unknown IDs recover to the map.
- The first exercise remains a complete editable worked example; exercises 2–5 remain practice.
- Mock data only; no real backend or database.
- Preserve hints, solutions, Frontend/Backend tabs, compile behavior, and Simulation UI.
- Do not stage, commit, or push any changes.

---

### Task 1: Define island curriculum adapters

**Files:**
- Create: `src/data/curriculum-v3/island-course.js`
- Test: `tests/v3-island-course.test.js`

**Interfaces:**
- Consumes: `curriculumV3`, `labs`, a V3 progress record, and an existing quiz progress model.
- Produces: `v3Islands` and `createV3IslandProgress(v3Progress, quizProgress)`.

- [ ] Write tests asserting five islands, five concepts and 25 exercises per island, canonical chapter order, and a 125-exercise progress total.
- [ ] Run `node --test tests/v3-island-course.test.js` and confirm it fails because the adapter does not exist.
- [ ] Implement the adapter with flattened chapter exercises and merged progress sets.
- [ ] Re-run the test and confirm it passes.

### Task 2: Render concepts inside the island Lab tab

**Files:**
- Create: `src/components/labs/V3IslandLab.jsx`
- Modify: `src/components/labs/V3ConceptPage.jsx`
- Modify: `src/components/game/IslandLearningPage.jsx`
- Modify: `src/components/game/IslandHub.jsx`
- Modify: `src/components/game/MissionCard.jsx`
- Test: `tests/v3-island-lab.test.js`

**Interfaces:**
- Consumes: one adapted island, V3 progress, a selected concept ID, and completion/back callbacks.
- Produces: the concept selector or reused V3 concept workspace inside the Lab tab.

- [ ] Write SSR tests for five concept buttons, 25-exercise island totals, and the concept back label.
- [ ] Run the tests and confirm they fail because the island Lab component is absent.
- [ ] Implement the concept selector and embed `V3ConceptPage`.
- [ ] Make all `/5` Lab labels derive from `island.exercises.length`.
- [ ] Re-run focused component tests.

### Task 3: Make the map the sole root course

**Files:**
- Modify: `src/App.jsx`
- Delete: `src/curriculum-mode.js`
- Modify: `tests/course-integration.test.js`
- Delete: `tests/curriculum-mode.test.js`

**Interfaces:**
- Consumes: `v3Islands`, V3 progress, existing quiz/final progress, and an optional known concept query.
- Produces: map → island → concept navigation without a separate curriculum shell.

- [ ] Change integration tests to require `GameShell`, `WorldMap`, `V3IslandLab`, and no legacy route branch.
- [ ] Run the tests and confirm the old standalone V3 branch fails the new assertions.
- [ ] Lift V3 progress into `App`, select the matching island for known concept links, and use adapted islands in all map/boss calculations.
- [ ] Remove the old `CurriculumV3Page` branch and curriculum-mode module.
- [ ] Re-run routing, map, progress, and island tests.

### Task 4: Verify progress, copy, and beginner flow

**Files:**
- Modify: `tests/world-map.test.js`
- Modify: `tests/curriculum-v3-page.test.js` if standalone-page expectations remain.
- Modify: `docs/reviews/2026-07-24-curriculum-v3-portfolio-review.md`

**Interfaces:**
- Consumes: completed V3 integration.
- Produces: regression evidence for 5 islands, 125 exercises, and beginner navigation.

- [ ] Update copy assertions from 25 total Labs to 125 V3 exercises where applicable.
- [ ] Run `npm test`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Open `/`, enter an island, select a concept, switch exercises, open hints and solution, compile, and interact with Simulation UI.
- [ ] Repeat the critical path at 390 × 844 and record beginner-persona findings.
