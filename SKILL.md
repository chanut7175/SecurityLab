# Secure Quest — Project Knowledge

- Frontend-only React + JavaScript + Vite teaching game; there is no backend, database, real account, or real authentication.
- Course data lives in `src/data/course.js`: five labs with five challenges each plus one Final Project. The first challenge in every lab is a worked example; all challenges include solutions and tests.
- Beginner guide data lives in `src/data/course-guides.js`: 26 always-visible guides with 127 ordered steps. Practice starter code in `src/data/course.js` uses numbered `TODO 1...N` markers that must stay aligned with each guide.
- `src/components/LearningGuide.jsx` renders the guide before Syntax Lens/editor. Keep Input, Output, example, ordered instruction, syntax, reason, and checkpoint fields available on every mission.
- The approved readability floor in `src/styles.css` is body 18px, guide copy 19px, code/editor 17px, controls 16px, and metadata 14px; keep the mobile guide and before-code layouts single-column.
- `src/runner.js` and `src/runner.worker.js` run pure JavaScript functions in a short-lived Web Worker with a 1.5 second timeout and block network/storage/global APIs, dynamic code, and loop syntax. This reduces accidental impact but is not a production-grade untrusted-code sandbox.
- Progress and XP are UI-only and persist in browser `localStorage`; never treat them as authorization or security state.
- All examples must use mock data and teach secure patterns. Do not add intentionally exploitable features, real credentials, external data collection, or instructions that enable abuse.
- Run locally with `npm run dev`; validate changes with `npm test`, `npm run lint`, and `npm run build`.