# Full Curriculum v3 Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete all 25 concepts and 125 exercises, add reusable interactive previews plus hint and solution support, and make curriculum v3 the real default course while preserving an explicit legacy fallback.

**Architecture:** Extend the proven Rate Limiting worker/runtime into a declarative portfolio. Each concept owns five scenarios and pure entrypoint tests; shared simulation descriptors drive one of six safe React preview families. A v3 course shell navigates chapters, concepts, and exercises, while a new session-only progress schema awards completion only after secure checks pass.

**Tech Stack:** React 18, JavaScript ES modules, Vite 6, CodeMirror 6, Node test runner, Web Worker, sessionStorage, existing pixel CSS tokens.

## Global Constraints

- Work on `main` as explicitly authorized.
- Do not run `git add`, `git commit`, or `git push`; the user will commit.
- Do not stage or commit `SKILL.md`.
- Exactly 5 chapters, 5 concepts per chapter, 5 exercises per concept, and 125 exercises total.
- Exercise 1 is secure and contains WHAT, WHY, and TRY comments; exercises 2-5 compile but fail their intended security test.
- Official solutions pass every behavior and security test.
- Both Frontend and Backend tabs are visible and at least one is editable.
- Learner code remains pure JavaScript in a Web Worker with no network, DOM, storage, filesystem, or server-process evaluation.
- All identities, passwords, tokens, records, and payloads are fictional mock fixtures.
- The real root route uses v3 only after the complete portfolio passes validation; `?curriculum=legacy` preserves the previous course.
- Progress uses a new session-only key and never imports v2 completion or drafts.
- Preserve theme, reduced motion, typography floors, and 390 x 844 no-horizontal-overflow behavior.

---

### Task 1: Expand the curriculum portfolio schema and registry

**Files:**
- Modify: `src/data/curriculum-v3/schema.js`
- Modify: `src/data/curriculum-v3/index.js`
- Create: `src/data/curriculum-v3/portfolio.js`
- Create: `tests/curriculum-v3-portfolio.test.js`

**Interfaces:**
- Produces `CURRICULUM_V3_CHAPTERS`, `curriculumV3`, `getV3Concept(id)`, `getV3Exercise(id)`, and `validateV3Curriculum(curriculum)`.
- Adds required `trustBoundary`, `guidance`, `relatedTerms`, and declarative `simulation.actions` fields.

- [ ] Write a failing portfolio-schema test using a complete synthetic curriculum and these exact assertions:

```js
assert.equal(CURRICULUM_V3_CHAPTERS.length, 5)
assert.deepEqual(validateV3Curriculum(syntheticCurriculum), [])
assert.equal(getV3Concept('rate-limiting').id, 'rate-limiting')
assert.equal(getV3Exercise('rate-1-customer-login').conceptId, 'rate-limiting')
```

The synthetic fixture contains 5 chapters, 25 concepts, and 125 exercises built from valid deep clones. The real `curriculumV3` registry may remain incomplete until Tasks 6-10; Task 13 is the first gate that validates its exact real counts.

- [ ] Run `node --test tests/curriculum-v3-portfolio.test.js` and confirm it fails because the portfolio API is missing.
- [ ] Implement the registry and curriculum validator. Reject duplicate IDs, wrong chapter/concept counts, missing stage order, incomplete guidance, unknown preview families, and unsupported action descriptors.
- [ ] Run the focused test and existing schema tests; both must pass.

---

### Task 2: Add a reusable five-stage concept factory

**Files:**
- Create: `src/data/curriculum-v3/create-concept.js`
- Create: `tests/create-v3-concept.test.js`
- Refactor: `src/data/curriculum-v3/chapters/authentication/rate-limiting.js`

**Interfaces:**
- Produces `createV3Concept({ id, chapterId, title, decision, previewFamily, editableLayer, scenarios, source, tests })`.
- Produces each exercise with stable IDs, two files, entrypoints, mock seed, action descriptors, tests, hints, and official solutions.

- [ ] Write a failing test proving the factory generates the ordered stages, secure worked example, four insecure starters, and isolated deep-cloned fixture data.
- [ ] Run `node --test tests/create-v3-concept.test.js` and confirm the missing-export failure.
- [ ] Implement the minimal factory and migrate Rate Limiting without changing its public exercise IDs or behavior.
- [ ] Run factory, schema, Rate Limiting, runtime, and draft tests.

---

### Task 3: Generalize simulation dispatch and findings

**Files:**
- Create: `src/lab-simulations/simulation-model.js`
- Create: `src/lab-simulations/simulation-registry.js`
- Modify: `src/lab-session/lab-session.js`
- Modify: `src/components/labs/FullStackLabWorkspace.jsx`
- Create: `tests/simulation-model.test.js`
- Modify: `tests/full-stack-lab-workspace.test.js`

**Interfaces:**
- `createSimulationArgs({ exercise, state, action })` reads only curriculum-declared argument sources.
- `applySimulationOutput({ exercise, state, action, output })` returns `{ mockDatabase, trace }`.
- `getSimulationAdapter(adapterId)` maps every concept to a pure adapter; unknown adapters fail closed.

- [ ] Write failing tests for record mutation, no-mutation decisions, expected-output findings, redaction, time advance, unknown actions, and exercise-state isolation.
- [ ] Confirm focused tests fail while the workspace still imports the Rate Limiting-only model.
- [ ] Implement a generic descriptor adapter plus small adapter hooks for stateful concepts.
- [ ] Refactor the workspace to consume the registry and preserve the Rate Limiting behavior.
- [ ] Run all simulation, session, workspace, and runtime tests.

---

### Task 4: Build six reusable safe preview families

**Files:**
- Create: `src/components/labs/SimulationPreview.jsx`
- Create: `src/components/labs/previews/FormDatabasePreview.jsx`
- Create: `src/components/labs/previews/RequestQueryPreview.jsx`
- Create: `src/components/labs/previews/RenderedContentPreview.jsx`
- Create: `src/components/labs/previews/AccessConsolePreview.jsx`
- Create: `src/components/labs/previews/SessionConsolePreview.jsx`
- Create: `src/components/labs/previews/DeliveryConsolePreview.jsx`
- Modify: `src/components/labs/FullStackLabWorkspace.jsx`
- Create: `tests/simulation-preview.test.js`

**Interfaces:**
- `SimulationPreview` selects by `exercise.simulation.previewFamily`.
- Preview controls emit only declared action IDs; all output renders as React text and never uses `dangerouslySetInnerHTML`.

- [ ] Write failing SSR tests covering all six families, action labels, Mock Database visibility, trusted/untrusted labels, and absence of HTML execution sinks.
- [ ] Run the preview test and confirm missing components.
- [ ] Implement the preview dispatcher and six bounded renderers using shared fields from scenario/action descriptors.
- [ ] Replace the Rate Limiting-specific renderer while preserving its visible Login flow.
- [ ] Run preview, workspace, inspector, and CSS tests.

---

### Task 5: Add progressive hints, strategy, and solution reveal

**Files:**
- Create: `src/components/labs/LabLearningSupport.jsx`
- Modify: `src/components/labs/FullStackLabWorkspace.jsx`
- Modify: `src/lab-session/lab-session.js`
- Modify: `src/styles/full-stack-lab.css`
- Create: `tests/lab-learning-support.test.js`
- Modify: `tests/lab-session.test.js`

**Interfaces:**
- Guidance shape: `{ hints: string[2..3], strategy: string, solutionExplanation: string }`.
- `Reveal next hint` reveals one hint at a time.
- `View solution` reveals explanation and code without modifying the draft.
- `Apply solution` requires an explicit second confirmation action and updates only the editable source.

- [ ] Write failing component/state tests for progressive reveal, no automatic source mutation, explicit apply, and reset behavior.
- [ ] Confirm tests fail because the support component and state are absent.
- [ ] Implement accessible disclosure controls and integrate them below checks.
- [ ] Run component, session, editor, and typography tests.

---

### Task 6: Complete Chapter 2 Authentication

**Files:**
- Create: `src/data/curriculum-v3/chapters/authentication/password-hashing.js`
- Create: `src/data/curriculum-v3/chapters/authentication/password-policy.js`
- Create: `src/data/curriculum-v3/chapters/authentication/generic-login-failure.js`
- Retain: `src/data/curriculum-v3/chapters/authentication/rate-limiting.js`
- Create: `src/data/curriculum-v3/chapters/authentication/mfa-reset-lifecycle.js`
- Create: `src/data/curriculum-v3/chapters/authentication/index.js`
- Create: `tests/authentication-v3-curriculum.test.js`

**Interfaces:**
- Five concepts and 25 exercises using form/database or session preview families.
- Hashing uses deterministic mock `hashPassword`/`verifyPassword` capabilities, never real credential storage.

- [ ] Write a failing chapter test asserting 5 concepts, 25 exercises, stage order, insecure starters, passing official solutions, fictional fixtures, and supported preview actions.
- [ ] Confirm failure because four concepts are missing.
- [ ] Implement Password Hashing, Strong Password Policy, Generic Login Failure, and MFA/Reset Lifecycle with five scenarios each and Thai teaching copy.
- [ ] Run the chapter, portfolio, runtime, and simulation tests.

---

### Task 7: Complete Chapter 1 Untrusted Input and Injection

**Files:**
- Create: `src/data/curriculum-v3/chapters/untrusted-input/input-validation.js`
- Create: `src/data/curriculum-v3/chapters/untrusted-input/sql-injection.js`
- Create: `src/data/curriculum-v3/chapters/untrusted-input/xss.js`
- Create: `src/data/curriculum-v3/chapters/untrusted-input/path-traversal.js`
- Create: `src/data/curriculum-v3/chapters/untrusted-input/safe-file-upload.js`
- Create: `src/data/curriculum-v3/chapters/untrusted-input/index.js`
- Create: `tests/untrusted-input-v3-curriculum.test.js`

**Interfaces:**
- 25 exercises using form/database, query inspector, and rendered-content previews.
- SQL uses mock template/parameter output only; XSS renders safe text descriptors only; files are fictional metadata.

- [ ] Write the failing chapter acceptance test including parameter separation, text-sink output, path containment, and upload type/size checks.
- [ ] Confirm failure because the chapter registry is empty.
- [ ] Implement all five concepts with complete worked examples and four progressive scenarios each.
- [ ] Run chapter, safety, portfolio, runtime, and preview tests.

---

### Task 8: Complete Chapter 3 Authorization and Access Control

**Files:**
- Create five concept modules under `src/data/curriculum-v3/chapters/authorization/`: `ownership.js`, `idor-bola.js`, `rbac.js`, `tenant-isolation.js`, `field-authorization.js`
- Create: `src/data/curriculum-v3/chapters/authorization/index.js`
- Create: `tests/authorization-v3-curriculum.test.js`

**Interfaces:**
- 25 exercises using Access Console previews with trusted server identity displayed separately from learner-controlled resource IDs.

- [ ] Write a failing test for deny-by-default solutions, trusted identity usage, unknown roles/actions, tenant boundaries, and field allowlists.
- [ ] Confirm the chapter is missing.
- [ ] Implement the five concept modules and scenarios.
- [ ] Run chapter, portfolio, simulation, and inspector tests.

---

### Task 9: Complete Chapter 4 Session and Request Integrity

**Files:**
- Create five concept modules under `src/data/curriculum-v3/chapters/session-integrity/`: `cookie-flags.js`, `session-rotation.js`, `session-expiration.js`, `csrf.js`, `session-revocation.js`
- Create: `src/data/curriculum-v3/chapters/session-integrity/index.js`
- Create: `tests/session-integrity-v3-curriculum.test.js`

**Interfaces:**
- 25 exercises using Session Console previews; CSRF provides Trusted Site/Evil Site source switches without external requests.

- [ ] Write failing tests for HttpOnly/Secure/SameSite, rotated identifiers, idle plus absolute expiry, CSRF token/origin checks, and server-side revocation.
- [ ] Confirm the chapter is missing.
- [ ] Implement all five concepts and deterministic scenarios.
- [ ] Run chapter, portfolio, runtime, and preview tests.

---

### Task 10: Complete Chapter 5 Data Protection and Secure Delivery

**Files:**
- Create five concept modules under `src/data/curriculum-v3/chapters/secure-delivery/`: `secret-configuration.js`, `sensitive-data-exposure.js`, `https-hsts.js`, `security-headers-csp.js`, `cors-allowlist.js`
- Create: `src/data/curriculum-v3/chapters/secure-delivery/index.js`
- Create: `tests/secure-delivery-v3-curriculum.test.js`

**Interfaces:**
- 25 exercises using Delivery Console previews with deterministic request/header/config fixtures.

- [ ] Write failing tests for no hardcoded fallback, public-field projection, HTTPS/HSTS policy, nonce-based CSP, and exact-origin CORS matching.
- [ ] Confirm the chapter is missing.
- [ ] Implement all five concept modules and scenarios.
- [ ] Run chapter, portfolio, safety, and preview tests.

---

### Task 11: Add v3 progress and course navigation

**Files:**
- Create: `src/progress-v3.js`
- Create: `src/components/labs/CurriculumV3Page.jsx`
- Create: `src/components/labs/V3ChapterMap.jsx`
- Create: `src/components/labs/V3ConceptPage.jsx`
- Create: `tests/progress-v3.test.js`
- Create: `tests/curriculum-v3-page.test.js`

**Interfaces:**
- Progress key: `secure-quest-curriculum-v3-session-v1` in sessionStorage.
- Completion accepts only known v3 exercise IDs and only secure accepted builds.
- Navigation path is Chapter -> Concept -> Exercise; chapter cards report completed exercises out of 25.
- Final Boss unlocks only at 125/125 but keeps the existing Final Project implementation.

- [ ] Write failing tests for zero migration from v2, canonical IDs, secure-only completion, 125 total, chapter totals, and Final Boss lock.
- [ ] Confirm missing progress/shell modules.
- [ ] Implement the progress model and accessible course pages using existing GameShell/theme tokens.
- [ ] Run progress, navigation, map, accessibility, and mobile CSS tests.

---

### Task 12: Make curriculum v3 the real course

**Files:**
- Modify: `src/curriculum-mode.js`
- Modify: `src/App.jsx`
- Replace: `src/components/labs/RateLimitPilotPage.jsx` with compatibility redirect/render wrapper
- Modify: `tests/curriculum-mode.test.js`
- Modify: `tests/course-integration.test.js`

**Interfaces:**
- `/` and `?curriculum=v3` render `CurriculumV3Page`.
- `?curriculum=v3&concept=<known-id>` opens that concept.
- `?curriculum=legacy` renders the previous 25-exercise course.
- Unknown chapter/concept IDs fail safely to the v3 map.

- [ ] Write failing route tests for the new default, explicit legacy fallback, known deep links, and unknown deep-link recovery.
- [ ] Confirm the current route still defaults to legacy.
- [ ] Integrate `CurriculumV3Page` while keeping all legacy hooks unconditional until the legacy app is extracted safely.
- [ ] Run route, App integration, progress, and legacy regression tests.

---

### Task 13: Portfolio safety, content, and solution audit

**Files:**
- Create: `tests/curriculum-v3-safety.test.js`
- Create: `tests/curriculum-v3-learning-quality.test.js`
- Create: `docs/reviews/2026-07-24-curriculum-v3-portfolio-review.md`

**Interfaces:**
- Scans all 125 exercises using the real runtime engine.

- [ ] Write failing portfolio tests proving every starter compiles, every practice starter fails security, every solution passes, comments and hints follow stage rules, fixtures are fictional, forbidden APIs are absent, and no simulation uses an HTML execution sink.
- [ ] Fix only evidenced content or data defects and re-run the affected chapter tests.
- [ ] Run all 125 starters and solutions through `compileCandidate` and record exact pass counts.
- [ ] Write the portfolio review with chapter-level evidence and unresolved non-blocking warnings.

---

### Task 14: Browser persona, mobile, and final verification

**Files:**
- Modify only when an evidenced defect requires a focused regression test and minimal fix.
- Finalize: `docs/reviews/2026-07-24-curriculum-v3-portfolio-review.md`

- [ ] Start the app and use the beginner persona May on one worked example plus one practice exercise in every chapter.
- [ ] Verify secure, insecure-but-runnable, syntax failure with previous build, hint reveal, solution reveal, Apply Solution confirmation, reset controls, progress award, and chapter navigation.
- [ ] Verify 390 x 844 no overflow, keyboard focus, status announcements, reduced motion, and Light/Night themes.
- [ ] Add a failing regression test before every review-driven code fix.
- [ ] Run `npm test`; expected zero failed tests.
- [ ] Run `npm run lint`; expected zero ESLint errors or warnings.
- [ ] Run `npm run build`; expected Vite success and exactly one bundled `lab-runtime.worker-*.js` with no relative engine import.
- [ ] Restore generated `dist/index.html`, run `git diff --check`, verify branch `main`, and verify `git diff --cached --name-only` is empty.
- [ ] Stop only local processes started for this review and leave all source changes uncommitted.

## Completion Gate

- 5 chapters, 25 concepts, and 125 exercises validate.
- 25 worked examples pass and contain WHAT, WHY, and TRY.
- 100 practice starters compile and fail the intended security policy.
- 125 official solutions pass behavior and security tests.
- All six preview families work without external data or unsafe rendering.
- Hints, solution reveal, explicit solution apply, and independent reset controls work.
- New progress starts at zero, awards secure completions only, and totals 125.
- Root route uses v3; explicit legacy route remains available.
- Tests, lint, build, browser persona, accessibility, responsive layout, and safety audits pass.
- No files are staged, committed, or pushed.
