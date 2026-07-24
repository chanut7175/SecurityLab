# Secure Quest Full-stack Security Practice Curriculum Design

**Date:** 2026-07-24
**Status:** Approved for implementation planning
**Scope:** Replace the current 25-exercise curriculum with a new five-chapter, 25-concept, 125-exercise curriculum and a reusable interactive full-stack lab engine.

## Problem

The current course contains five chapters with five exercises each, but neighboring exercises usually teach different security decisions. The first exercise is labeled as an example while still requiring a learner edit, and the current Security Flow is a static representation rather than an interactive application.

Beginners therefore have to learn new JavaScript syntax, a new domain, and a new security decision at the same time. Passing automated tests does not clearly show how their code changes Browser, Backend, Mock Database, and Response behavior.

## Product Goal

Every security concept must teach one reusable secure pattern through deliberate repetition:

1. A complete, passing worked example with line-level Thai comments.
2. Four structurally similar practice exercises in different scenarios.
3. An interactive application preview driven by the learner's latest syntactically valid build.
4. A visible Browser → Request → Backend Decision → Mock Database → Response → UI trace.
5. Separate Frontend and Backend editor tabs, with only the security-relevant layer editable by default.

The course must remain safe for local and hosted use. It never connects to a production or external database, never uses real credentials, and never executes learner code in the application server process.

## Non-goals

- Connecting exercises to a production database or external database service.
- Using real user accounts, credentials, payment data, or personal data.
- Teaching exploit execution against real systems.
- Running arbitrary learner code directly inside the Express or deployment process.
- Implementing the future Docker container runtime in the first delivery phase.
- Giving every exercise a unique handcrafted UI when a concept-level simulation template is sufficient.

## Curriculum Structure

The new hierarchy is:

```text
5 chapters
└── 5 security concepts per chapter
    └── 5 exercises per concept
        ├── 1. Worked Example
        ├── 2. Guided Copy
        ├── 3. Reduced Guidance
        ├── 4. Edge Cases
        └── 5. Independent Adaptation
```

This produces 25 security concepts and 125 exercises.

### Chapter 1: Untrusted Input & Injection

1. Input Validation
2. SQL Injection
3. Cross-Site Scripting
4. Path Traversal
5. Safe File Upload

### Chapter 2: Authentication

1. Password Hashing
2. Strong Password Policy
3. Generic Login Failure
4. Rate Limiting
5. MFA and Reset Token Lifecycle

### Chapter 3: Authorization & Access Control

1. Ownership
2. IDOR/BOLA
3. RBAC and Permission Map
4. Tenant Isolation
5. Field-level Authorization and Mass Assignment

### Chapter 4: Session & Request Integrity

1. Secure Cookie Flags
2. Session Rotation and Fixation Prevention
3. Idle and Absolute Expiration
4. CSRF Protection
5. Logout and Session Revocation

### Chapter 5: Data Protection & Secure Delivery

1. Secret Configuration
2. Sensitive Data Exposure
3. HTTPS and HSTS
4. Security Headers and CSP
5. CORS Origin Allowlist

## Five-exercise Learning Progression

All five exercises in one concept use the same security decision pattern and the same simulation template. They change domain language, mock fixtures, and edge cases without changing the underlying secure pattern.

### Exercise 1: Worked Example

- Starts with complete code that passes every behavior and security test.
- Frontend and Backend code are visible.
- The security-relevant file remains editable so the learner can deliberately break the example.
- Important lines contain `WHAT`, `WHY`, and `TRY` comments.
- The App Preview is usable immediately.
- Reset Code always restores the passing reference implementation.

Example:

```js
function canAttemptLogin(attempts, limit) {
  // WHAT: อนุญาตเมื่อจำนวนครั้งยังไม่ถึงขีดจำกัด
  // WHY: ต้องตรวจที่ Backend เพราะผู้ใช้ข้ามหน้า Login แล้วยิง API ได้
  // TRY: เปลี่ยนเงื่อนไขเป็น `return true` แล้ว Login ซ้ำเกิน limit
  return attempts < limit
}
```

### Exercise 2: Guided Copy

- Uses nearly the same function shape as the worked example.
- Changes the scenario and fixture names.
- Keeps `WHAT` guidance and one explicit editable point.
- Does not include the final secure expression in the starter.

### Exercise 3: Reduced Guidance

- Preserves the same security pattern.
- Provides the input/output contract and a short requirement near the editable region.
- Removes syntax-level guidance from the starter.

### Exercise 4: Edge Cases

- Preserves the same security pattern.
- Adds missing values, malformed values, unknown roles, expired tokens, or boundary timestamps as appropriate.
- Explains the required security behavior without prescribing syntax.

### Exercise 5: Independent Adaptation

- Provides the API contract, mock data, acceptance criteria, and App Preview.
- Requires the learner to assemble the familiar security decision independently.
- Does not introduce a new concept or unrelated syntax challenge.

## Lesson Content Contract

Every concept and exercise must identify:

- The threat and the attacker's intended outcome.
- The asset or trust boundary being protected.
- Whether the security decision belongs to Frontend or Backend.
- Two to four rules the learner should remember.
- What the Frontend sends.
- What the Backend must not trust.
- How Mock Database state may change.
- The secure and insecure behavior.
- At least one input-to-output example.
- The actions the learner should try in the App Preview.
- Related standard security terms.

Learner-facing explanations are primarily Thai. Standard names such as Parameterized Query, HttpOnly, CSRF Token, and Deny by Default remain in English with a Thai explanation on first use.

The worked-example comments use this exact teaching role:

- `WHAT` describes what the line enforces.
- `WHY` explains why the decision must exist at that trust boundary.
- `TRY` asks the learner to change the line and observe a specific UI consequence.

Practice starters progressively remove comments. Official solutions retain concise reasoning comments.

## Exercise Data Model

The curriculum is data-driven. A concept owns one simulation template and five scenario records. Each exercise declares:

```js
{
  id,
  chapterId,
  conceptId,
  stage,
  title,
  story,
  securityDecision,
  protectedAsset,
  threat,
  rules,
  files: {
    frontend: {
      language: 'javascript',
      source,
      editable
    },
    backend: {
      language: 'javascript',
      source,
      editable
    }
  },
  entrypoints,
  mockDatabase: {
    schema,
    seed
  },
  simulation: {
    adapter,
    scenario,
    supportedActions
  },
  behaviorTests,
  securityTests,
  experimentPrompts,
  officialSolution
}
```

The schema validator must reject exercises with missing files, ambiguous editability, absent mock seeds, unsupported actions, incomplete tests, or a worked example that does not contain the required comment roles.

## Full-stack Lab UI

Each exercise contains five visible areas.

### 1. Lesson Brief

The brief explains the threat, protected asset, trust boundary, rules, and expected secure behavior in beginner-friendly Thai. It follows the visual communication pattern in the supplied references: a clear title, short explanation, memorable rules, and annotated code close to the relevant concept.

### 2. Frontend and Backend Editor

- Both tabs are always present.
- The tab containing the security decision is editable.
- The supporting tab is read-only and explains its connection to the editable side.
- Browser-side concepts such as XSS may make Frontend editable and Backend read-only.
- Advanced exercises may explicitly make both tabs editable.
- The current tab, editable state, draft state, and unsaved changes are announced accessibly.

### 3. Interactive App Preview

The preview is a concept-level React simulation template. Five exercises reuse the template and change scenario labels, fields, fixtures, and records.

Examples include:

- Register Form plus Mock Database for Password Hashing.
- Login Form plus attempt counter and lock timer for Rate Limiting.
- Search or Login Form plus Query Inspector and mock rows for SQL Injection.
- Comment Form plus Browser Rendering panel for XSS.
- Trusted Site and Evil Site switch plus protected action for CSRF.
- Role and identity context plus protected resources for Access Control.

### 4. System Inspector

Every preview action produces an inspectable trace:

```text
Browser → Request → Backend Decision → Mock Database → Response → UI
```

The inspector shows the values relevant to the concept and redacts unrelated sensitive fixture values. It distinguishes learner-controlled input from trusted server state.

### 5. Checks and Feedback

The results panel separates:

1. Syntax Check
2. Runtime and Sandbox Check
3. Behavior Tests
4. Security Tests
5. Interactive Simulation findings

One generic compile error must not represent all five failure classes.

## Compile and Apply Behavior

`Compile & Apply` creates an Active Build when syntax and sandbox checks pass.

- Syntax failure: reject the candidate and keep the previous Active Build.
- Forbidden API or sandbox violation: reject the candidate and explain the blocked capability.
- Timeout during build: reject the candidate and terminate the worker.
- Syntax-valid behavior failure: create the Active Build.
- Syntax-valid security failure: create the Active Build and mark it `ทดลองได้ แต่ยังไม่ปลอดภัย`.
- All tests passing: create the Active Build and mark it secure.

The learner can therefore interact with an insecure implementation and observe the consequence. Passing security tests is required for course progress, but not for using the App Preview.

An action-specific runtime error appears in the Backend Decision or Response panel without crashing the Lab page. A timed-out action terminates its runtime and leaves the last usable build available.

## Runtime Architecture

The UI depends on a runtime contract rather than a deployment provider:

```js
LabRuntime.compile({
  files,
  exercise,
  tests
})

LabRuntime.dispatch({
  buildId,
  action,
  state
})
```

`compile()` returns build diagnostics, behavior results, security results, and a build identifier. `dispatch()` returns:

```js
{
  browserState,
  request,
  backendDecision,
  databaseChanges,
  response,
  securityFindings
}
```

### BrowserWorkerRuntime

The first implementation uses a short-lived Web Worker:

- Pure JavaScript entrypoints only.
- No network, DOM, filesystem, external database, or real credentials.
- Explicit timeout and worker termination.
- Fixed mock capabilities supplied by the exercise runtime.
- Deterministic state transitions suitable for automated testing.

### Future ContainerRuntime

The architecture permits a future isolated container adapter without changing lesson data or React simulations:

- One ephemeral sandbox per run or session.
- No outbound network.
- CPU, memory, process, and time limits.
- Read-only base filesystem.
- Mock data only.
- Optional ephemeral mock SQLite or PostgreSQL when database semantics are pedagogically necessary.
- Complete destruction of the sandbox and mock state after the session.

No runtime version connects learner exercises to production or external data.

## Mock Database Semantics

Each exercise owns an isolated mock database definition:

- Schema and seed are declared in curriculum data.
- App Preview actions may mutate the current in-memory snapshot.
- Database Inspector shows before and after records.
- Reset Simulation restores the seed without changing source code.
- Exercise state cannot read or modify another exercise's records.
- No database values are reused as authentication or authorization state outside the simulation.

The future container runtime may materialize the same fixtures in an ephemeral mock database engine, but the data remains disposable and fictional.

## State and Reset Rules

State is separated into:

- `Source Draft`: Frontend and Backend source saved by course version and exercise ID.
- `Active Build`: the latest candidate accepted by syntax and sandbox checks.
- `Mock DB State`: current simulation snapshot.
- `Interaction History`: preview actions and traces.
- `Progress`: completion awarded only when all required security tests pass.

Reset controls are separate:

- `Reset Simulation` restores Mock DB, UI, and interaction history.
- `Reset Code` restores starter files.
- `Reset All in Exercise` restores code, build, Mock DB, and interaction history.

The new course uses a new progress schema version. Existing XP and completion are reset. Legacy drafts remain under their old namespace and are not loaded into the new curriculum.

## Responsive and Accessible Behavior

- Desktop uses a side-by-side Editor and App Preview where space permits.
- Mobile uses Lesson → Editor → Preview → Inspector → Checks in one column.
- The 390×844 viewport must not overflow horizontally.
- Editor tabs, editable states, build status, simulation status, and test status are keyboard accessible and announced to assistive technology.
- Color is not the sole indicator of secure, insecure, pending, or failed states.
- Reduced-motion preference disables decorative transitions without removing state feedback.
- Existing typography floors remain in force.

## Safety Boundaries

- All accounts, passwords, tokens, records, and payloads are fictional fixtures.
- The course demonstrates defenses and observable consequences without targeting real systems.
- SQL, XSS, CSRF, and similar attack strings remain confined to deterministic mock simulations.
- Learner code cannot access external network, browser storage, filesystem, host process, or production server state.
- The Express training API must not evaluate learner code.

## Automated Acceptance Criteria

The completed curriculum must prove:

- Exactly five chapters, five concepts per chapter, and five exercises per concept.
- Every worked example has complete passing code and `WHAT`, `WHY`, and `TRY` comments.
- Exercises two through five preserve the worked example's security decision pattern.
- Every practice starter passes syntax and sandbox checks but fails at least the intended security acceptance test.
- Every official solution passes all behavior and security tests.
- Every exercise declares Frontend and Backend files with valid editability.
- Every scenario declares a mock schema, seed, supported actions, and deterministic reset behavior.
- Syntax-valid insecure code can become the Active Build and drive the App Preview.
- Syntax-invalid, forbidden, or timed-out code cannot replace the previous Active Build.
- Runtime errors do not crash the Lab page.
- Mock state cannot cross exercise boundaries.
- Progress is awarded only after security requirements pass.
- The new progress schema starts from zero and does not load legacy drafts.
- Keyboard, screen-reader status, reduced motion, and 390×844 layout contracts pass.
- No external database, real credential, external data collection, or server-side learner-code evaluation exists.

## Delivery Phases

### Phase 1: Foundation and Rate Limiting Pilot

Build the new schema, editor tabs, runtime interface, Compile & Apply lifecycle, Active Build, mock state, inspector, Login Simulation, and all five Rate Limiting exercises.

This phase is the architecture and beginner-usability proof. It must receive a beginner-persona review before becoming the template for other concepts.

### Phase 2: Authentication

Add Password Hashing, Strong Password Policy, Generic Login Failure, and MFA and Reset Token Lifecycle. Complete all 25 Authentication exercises.

### Phase 3: Untrusted Input & Injection

Add Input Validation, SQL Injection, XSS, Path Traversal, and Safe File Upload. Complete all 25 chapter exercises.

### Phase 4: Authorization & Access Control

Add Ownership, IDOR/BOLA, RBAC, Tenant Isolation, and Field-level Authorization. Complete all 25 chapter exercises.

### Phase 5: Session & Request Integrity

Add Cookie Flags, Session Rotation, Expiration, CSRF, and Revocation. Complete all 25 chapter exercises.

### Phase 6: Data Protection & Secure Delivery

Add Secret Configuration, Sensitive Data Exposure, HTTPS/HSTS, CSP, and CORS. Complete all 25 chapter exercises.

### Phase 7: Course Integration

Enable the new progress schema, concept navigation, World Map totals, Final Boss integration, accessibility audit, mobile audit, performance review, and full 125-exercise portfolio validation.

Every phase must pass focused tests, the full test suite, lint, production build, and a beginner-persona review before integration.
