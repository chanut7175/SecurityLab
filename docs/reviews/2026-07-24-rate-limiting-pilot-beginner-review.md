# Rate Limiting Pilot: Beginner Persona Review

Date: 2026-07-24
Persona: May, a beginner who understands basic JavaScript functions, `if`, and `return`, but has not studied backend security.
Scope: Curriculum v3 Rate Limiting pilot, exercises 1-5.

## Acceptance path

- Opened the pilot with `?curriculum=v3&concept=rate-limiting`.
- Confirmed exercise 1 starts with complete secure Backend code and WHAT, WHY, and TRY comments.
- Compiled the secure example and received passing syntax, runtime, behavior, and security checks.
- Submitted three failed logins and observed `failures: 3`, `lockedUntil: 31000`, HTTP 429, and a locked UI state.
- Replaced the locking decision with `false`; syntax and runtime remained valid while the threshold security test failed.
- The insecure build stayed interactive. Three failed logins produced `failures: 3`, `lockedUntil: 0`, HTTP 401, and a Security Finding explaining that Backend did not create a lock window.
- Reset the code and confirmed the secure policy passed again.
- Reviewed exercises 2-5 and confirmed the same decision is repeated with progressively reduced guidance and changed scenarios.

## Beginner clarity

- The first exercise explains what the Backend decides, why the Client cannot be trusted, and exactly what to change for the experiment.
- The UI separates code correctness from security correctness, so valid but insecure code can still be tested.
- The Browser, Request, Backend Decision, Mock Database, Response, and UI trace makes the backend-only security behavior visible.
- Exercise labels make the progression from worked example to independent adaptation explicit.

## Accessibility and mobile

- Frontend and Backend tabs expose read-only/editable state in their accessible names.
- Compile results are announced through an `aria-live` region and controls have unique accessible names within their regions.
- At a 390 x 844 viewport, document width stayed within the viewport and the lesson cards remained readable without horizontal page overflow.

## Issues found and resolved

- Fixed a stale-result bug where a rejected syntax compile could still display the previous green Security Policy badge. The UI now explains that the preview continues to use the last successfully compiled build.
- Browser console review found no warnings or errors during the pilot flow.

## Decision

PASS for the Rate Limiting Phase 1 pilot, subject to the repository-wide test, lint, and production-build verification recorded in the implementation handoff.
