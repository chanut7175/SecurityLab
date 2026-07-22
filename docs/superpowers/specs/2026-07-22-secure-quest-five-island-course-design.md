# Secure Quest Five-Island Course Redesign

**Date:** 2026-07-22

**Status:** Approved for implementation planning

**Scope:** Replace the existing lesson content for Islands 1–5. Islands 6–7 and the free-play security playground are explicitly deferred.

## 1. Goals

Secure Quest teaches web-security foundations to developers who may have no prior security knowledge. The experience must explain where a security control belongs, show how browser and server behavior interact, and let learners observe the effect of a focused code change.

The course uses these principles:

- Backend-centric, browser-visible learning.
- Web security covers the whole web, not only backend code.
- Each exercise asks the learner to change one clearly labelled Browser or Server function.
- Theory and Quiz are optional and never block Lab access.
- Only completed Labs unlock the Final Boss.
- Simulations demonstrate attacks without executing a real attack against the app, operating system, network, or company data.

## 2. Scope and Deferrals

This phase includes:

- Five existing map islands.
- One Learning Hub per island.
- Optional Theory content.
- Five multiple-choice Quiz questions per island.
- Five coding Labs per island.
- Browser-visible request, response, and security-result simulations.
- Session-scoped progress, Quiz state, XP, and code drafts.
- The existing Final Boss unlock rule based on all 25 Labs.

This phase does not include:

- Islands 6–7.
- A free-play hacking playground.
- A real database.
- Real credentials or account management.
- Executing learner code on the Express server.
- Deliberately exploitable production endpoints.
- Real browser script execution, SQL execution, filesystem access, or shell access.

The playground will be designed and implemented as a separate later phase after this course redesign is complete.

## 3. Learning Model

Every island is a Learning Hub with four freely accessible tabs:

1. **Overview** — goals, topics, Lab progress, and Quiz score.
2. **Theory** — short explanations, browser/server flow, examples, and Common Mistakes.
3. **Quiz** — five multiple-choice questions with immediate explanatory feedback.
4. **Lab** — five focused coding missions with browser-visible results.

Learners may open any tab and any Lab in any order. Theory and Quiz are supplemental. Lab completion is the main progression path.

The first Lab on every island is a Guided Mission with a walkthrough and visible solution. Labs 2–5 remain independently selectable and provide progressive hints.

## 4. Course Curriculum

### Island 1 — Untrusted Input

**Learning goal:** Treat all browser, URL, form, and API input as untrusted and apply the correct control for its context.

**Theory topics:**

- Browser → Request → Backend → Response.
- Never Trust Input.
- Validation versus sanitization versus encoding.
- Allowlist validation.
- Normalization before validation.
- Common Mistakes.

Validation does not replace output encoding. Blanket input sanitization is not taught as a universal XSS solution. Plain text should use React text rendering or `textContent`; intentionally supported rich HTML requires a trusted HTML sanitizer; other output contexts require context-appropriate controls.

**Labs:**

1. Validate and normalize request data.
2. Apply an allowlist.
3. Fix an XSS-prone Browser renderer.
4. Use a parameterized query through a mock database adapter.
5. Prevent path traversal through a simulated path resolver.

### Island 2 — Authentication

**Learning goal:** Verify identity without exposing sensitive account information or creating easy abuse paths.

**Theory topics:**

- Authentication versus Authorization.
- Password hashing and verification.
- Account enumeration.
- Brute force and login rate limiting.
- MFA state.
- Password-reset token lifecycle.
- Common Mistakes.

**Common Mistake examples:** plaintext passwords, MD5 password hashes, revealing whether an account exists, unlimited login attempts, and reset tokens without expiry or single-use enforcement.

**Labs:**

1. Verify a simulated password hash.
2. Return a generic login-failure response.
3. Apply login rate limiting.
4. Complete MFA before issuing an authenticated session.
5. Validate expiry and single-use state for a reset token.

### Island 3 — Authorization & Access Control

**Learning goal:** Enforce access decisions on the server for every protected resource and action.

**Theory topics:**

- Broken Access Control.
- Ownership checks.
- IDOR and BOLA.
- Roles and permissions.
- Privilege escalation.
- Tenant isolation.
- Mass assignment.
- Deny by default.
- Common Mistakes.

**Common Mistake examples:** trusting a role supplied by a request, directly trusting a user ID from the URL, omitting ownership checks, and treating a hidden frontend button as authorization.

**Labs:**

1. Enforce resource ownership.
2. Prevent IDOR/BOLA access.
3. Check server-derived permissions instead of a request-supplied role.
4. Enforce tenant isolation.
5. Prevent privilege escalation and mass assignment with writable-field policy.

### Island 4 — Session, Cookie & CSRF

**Learning goal:** Understand how backend session policy and browser cookie behavior work together after login.

**Theory topics:**

- Session lifecycle.
- `HttpOnly`, `Secure`, and `SameSite` cookie attributes.
- Session fixation and session rotation.
- Idle and absolute expiration.
- CSRF and automatic browser cookie sending.
- Logout and server-side revocation.
- Common Mistakes.

**Labs:**

1. Configure secure cookie attributes.
2. Rotate the session ID after authentication or privilege change.
3. Enforce idle and absolute expiration.
4. Validate a CSRF token for a state-changing request.
5. Revoke the server-side session during logout.

### Island 5 — Secure Configuration

**Learning goal:** Configure the application to limit information exposure and unsafe browser behavior.

**Theory topics:**

- Secret configuration.
- Safe error responses.
- Security logging and redaction.
- Security response headers.
- Content Security Policy.
- Cross-Origin Resource Sharing.
- CORS is not Authentication.
- CORS is not Authorization.
- Common Mistakes.

CSP and CORS remain separate concepts. CSP limits which content a page may load or execute. CORS controls browser access to cross-origin responses based on server-supplied policy. Non-browser clients do not treat CORS as an authorization control.

**Labs:**

1. Read a secret from controlled configuration instead of source code.
2. Map internal errors to safe public responses.
3. Produce an audit event while redacting passwords and tokens.
4. Configure security response headers, including a focused CSP policy.
5. Apply an explicit CORS origin allowlist and inspect simulated browser enforcement.

## 5. Theory Experience

Each Theory tab should take approximately five to eight minutes to read and use concise sections:

1. Why the topic matters.
2. Relevant Browser → Request → Server → Response flow.
3. Core concepts with small examples.
4. Risky and safer approaches shown side by side.
5. Common Mistakes with explanations.
6. A short summary before Quiz or Lab.

Theory gives no XP, has no required-read tracking, and does not block any other content.

## 6. Quiz Rules

Each island contains exactly five questions. Every question has:

- Four answer choices.
- One unambiguous correct answer.
- An explanation for the correct answer.
- Brief feedback for each incorrect distractor.
- Stable identifiers for progress and tests.

Interaction rules:

- The learner selects an answer and explicitly checks it.
- Feedback appears immediately.
- Quiz questions can be retried without limit.
- The first correct answer for a question awards 10 XP.
- A question never awards XP more than once in the tab session.
- Four or five correct answers marks the island Quiz as passed.
- The best score is shown on the island Hub and map badge.
- Quiz status and score never lock or unlock Labs or the Final Boss.

The maximum Quiz award is 250 XP across 25 questions.

## 7. Lab Rules and XP

Each Lab awards 100 XP the first time its automated tests pass. Re-running a completed Lab does not award additional XP. Twenty-five Labs provide a maximum of 2,500 XP.

The Final Boss unlocks only after all 25 Labs pass. Completing the existing Final Boss awards 500 XP. Theory and Quiz do not affect the unlock decision.

Maximum session XP after this redesign is:

- Quiz: 250 XP.
- Labs: 2,500 XP.
- Final Boss: 500 XP.
- **Total: 3,250 XP.**

## 8. Lab Interaction Design

Every Lab presents the same traceable flow:

```text
Scenario
  ↓
Browser → Request → Server → Response → Visible Result
  ↓
Edit one function → Run → Inspect simulation → Inspect automated tests
```

The workspace contains:

- A short scenario and security objective.
- A prominent `Browser` or `Server` code-location label.
- A Browser preview appropriate to the scenario.
- A request inspector for relevant method, URL, headers, and body.
- A single-function code editor.
- A response inspector for relevant status, headers, and body.
- A security result explaining whether the modeled attack was blocked.
- Beginner-readable automated-test results.
- Progressive hints.
- Reset Code.
- Walkthrough and visible solution for the first Guided Mission.

Simulations must use safe visual or structured representations:

- XSS reports an attempted execution versus text rendering without executing script.
- SQL Injection shows a query template and parameters without using a database.
- Path Traversal evaluates a modeled path without accessing the filesystem.
- Cookie work uses a simulated cookie jar.
- CORS shows the simulated browser decision and clearly states that the server endpoint is not authenticated by CORS.
- Authorization scenarios expose only mock documents and identities.

## 9. Navigation and Map Behavior

Selecting an island opens its Learning Hub rather than immediately opening the editor.

The map continues to contain Islands 1–5 and the Final Boss only. Each island displays:

- Lab completion out of five.
- Quiz best score out of five as a separate badge.
- A completed island state based only on Lab completion.

The sidebar adds a current-island destination. The Final Boss remains visibly locked until all Labs pass. Mobile and keyboard navigation must retain the existing accessibility and no-horizontal-overflow behavior.

## 10. Runtime Architecture and Safety Boundary

Course data will be split by island instead of remaining in one large `course.js` file:

```text
src/data/islands/
├── untrusted-input.js
├── authentication.js
├── access-control.js
├── session-security.js
└── secure-configuration.js
```

Each island module supplies its overview, Theory, Common Mistakes, Quiz, Labs, and simulation metadata through one validated public shape. Shared UI is separated into focused components such as `IslandHub`, `TheoryPanel`, `QuizPanel`, `SecurityFlow`, and `LabSimulation`.

Learner code must never be evaluated by the Express process. It runs in the existing short-lived Web Worker with network and storage access blocked and a strict timeout. A `Server` label means the learner is implementing a modeled server responsibility; it does not mean arbitrary code is deployed to port 5174.

The Express training API on port 5174 remains responsible only for controlled mock state and fixed routes such as login, documents, comments, and reset. Browser previews consume structured runner results and mock API responses. No learner-controlled value becomes executable server code, a filesystem path, a shell command, or a real database query.

## 11. Progress Model

The new course uses a versioned session-scoped model equivalent to:

```js
{
  version: 2,
  completedLabs: [],
  correctQuizQuestions: [],
  quizBestScores: {},
  drafts: {}
}
```

XP is derived from canonical completion identifiers and correct Quiz identifiers rather than trusting a stored XP number. Duplicate identifiers are removed. Unknown identifiers are ignored.

Progress, Quiz results, best scores, and drafts survive a page refresh through `sessionStorage`. A new browser tab session starts clean. The new course uses a new versioned storage key so obsolete lesson identifiers do not contaminate the redesigned course.

## 12. Error Handling

- Missing, malformed, or invalid progress falls back to an empty model.
- A runner timeout, syntax error, or failed test awards no XP.
- A failed simulation never marks a Lab complete.
- An unavailable training API produces a clear Thai message that recommends starting the app with `npm run dev`.
- Invalid Quiz data is rejected by course validation and is not rendered as a partially functioning question.
- Reset Code removes only the current mission draft and result.
- Reset Training API restores mock API data but does not erase tab-session learning progress.

## 13. Validation and Testing

Automated validation must prove:

- Exactly five islands exist in this phase.
- Every island has Theory content, Common Mistakes, five Quiz questions, and five Labs.
- Every Quiz question has four choices, one valid answer, and complete explanatory feedback.
- Quiz and Lab identifiers are unique and stable.
- Quiz and Lab XP cannot be awarded more than once.
- Every official solution passes all learner-facing tests.
- Learner code remains inside the Web Worker boundary.
- XSS, SQL, path, cookie, and CORS simulations do not perform the represented attack against real resources.
- The Final Boss unlocks only at 25 completed Labs.
- Theory and Quiz never block Lab access.
- Refresh restores progress, Quiz results, and drafts.
- Components remain keyboard accessible and satisfy the existing 390×844 no-overflow contract.
- `npm test`, `npm run lint`, and `npm run build` pass before completion.

## 14. Success Criteria

The redesign is complete when a beginner can enter any of the five islands, optionally read Theory or take the Quiz, complete five focused Labs, observe how each change affects a modeled browser/server interaction, and understand which layer owns the security control. All progression and safety constraints above must be enforced by tests.
