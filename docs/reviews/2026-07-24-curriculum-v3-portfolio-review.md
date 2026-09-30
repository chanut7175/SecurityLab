# Curriculum v3 Portfolio Review

Date: 2026-07-24
Reviewer persona: May, a beginner who understands basic JavaScript but is new to web security.

## Outcome

The complete v3 curriculum is integrated into the Cyber Archipelago as the only course. The five chapters map directly to islands 1–5, with 5 concepts and 25 exercises per island.

## Automated evidence

- Real curriculum schema: 5 chapters, 25 unique concepts, 125 unique exercises, zero validation errors.
- Worked examples: 25/25 compile and pass behavior plus security checks.
- Practice starters: 100/100 compile, remain interactive, and fail the intended security check.
- Official solutions: 125/125 compile and pass behavior plus security checks.
- Fixtures: fictional mock-only records; no external database, network, DOM, storage, or server-process access is available to learner code.
- Preview engine: all six safe preview families render hostile-looking values as text and reject unknown preview IDs.
- Full project regression: all automated tests pass after the island integration and mobile touch-target correction.
- ESLint: zero errors or warnings after the final correction.
- Production build: Vite completed successfully and emitted one `lab-runtime.worker-*.js` bundle.

## Beginner browser review

Reviewed in the local app with a worked example and a practice exercise from every chapter:

1. Untrusted Input: SQL Injection
2. Authentication: Rate Limiting
3. Authorization: Resource Ownership
4. Session Integrity: CSRF
5. Secure Delivery: Security Headers and CSP

Observed behavior:

- Secure worked examples show WHAT, WHY, and TRY comments and pass the Security Policy.
- Syntax-valid insecure starters activate the App Preview instead of being blocked.
- Attack actions show the insecure Backend Decision and a clear Security Finding.
- Rate Limiting visibly updates the Mock Database from 0 to 3 failures and creates a lock window in the secure version.
- Progressive hints reveal one at a time.
- Viewing a solution does not change the editor.
- Applying a solution requires a second explicit confirmation, then the updated code passes after Compile & Apply.
- Secure completion updates concept and chapter totals; insecure compilation does not award progress.
- Deep links open the matching concept inside its island, and the world map reports 25 exercises per island and 125 before the Final Boss.
- Light and Night themes both switch correctly.
- A clean reload produced no new browser console warnings or errors.

## Responsive and accessibility review

- At the requested 390 x 844 mobile viewport, document width stayed within the viewport and no horizontal overflow appeared.
- The review found action buttons at 29px height. A regression test was added and v3 buttons now have a 44px minimum height; browser measurement confirmed no remaining undersized v3 buttons.
- Keyboard focus has a visible solid outline.
- Reduced-motion rules disable animation and transitions in the v3 workspace.
- Code remains at 17px and explanatory copy uses the existing beginner-readable typography floor.

## Non-blocking notes

- Vite reports the existing large main JavaScript chunk warning; this does not block correctness but future route-level code splitting would improve initial download size.
- SSR component tests print the existing CodeMirror `useLayoutEffect` warning and parallel Vite tests can report the shared HMR port as already in use. Neither warning occurs as a current browser runtime failure.

## Final disposition

No blocking curriculum, runtime, interaction, responsive, or safety issue remains. Source changes are intentionally left uncommitted and unstaged for the repository owner.