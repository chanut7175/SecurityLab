# Secure Quest — Project Knowledge

- The active entry point is `src/main.jsx` → `src/BeginnerApp.jsx`. It serves an absolute-beginner Thai course: five modules, 15 short lessons, with data in `src/beginner/course.js`. The learner has never coded before; keep prose concrete and introduce syntax gradually.
- `src/beginner/evaluator.js` interprets a small Acorn-parsed JavaScript subset and checks behavior across cases. It does not run arbitrary JS or use `eval`/`Function`. Add only beginner syntax deliberately; preserve blocked globals and calls. This is an educational checker, not a production untrusted-code sandbox.
- The active editor is `src/beginner/BeginnerCodeEditor.jsx` (CodeMirror with automatic bracket closure and line diagnostics). `src/beginner/syntax-help.js` gives Thai Acorn syntax warnings, including the opening line for a missing closing bracket. Keep evaluator error copy and editor diagnostics aligned.
- `src/beginner/progress.js` stores lesson completion, drafts, and active lesson in browser `localStorage` under `secure-quest-beginner-v1`. This is local convenience state, never authorization.
- `src/beginner/progression.js` derives the active and unlocked beginner stages from saved completion. A new learner has only stage one open; passing opens the next stage. It preserves older out-of-order completions by opening through the furthest completed stage plus one. The active game map is in `src/BeginnerApp.jsx` and `src/beginner.css`; keep a clear next action and readable Thai teaching copy.
- The active course needs only Vite. `npm run dev` launches the learner app; `npm run dev:legacy` launches the archived client/server combination. The former V3 curriculum and World Map source remains in the repo but is not the active learner route.
## Legacy V3 notes (inactive route)

- The old V3 course lives in `src/data/curriculum-v3`: five chapters mapped to the five World Map islands, five concepts per island, and five exercises per concept (125 exercises total). The first exercise in every concept is a complete worked example.
- `src/data/curriculum-v3/island-course.js` joins V3 chapters and progress to the existing World Map, Island Hub metadata, Theory, Quiz, and Final Project from `src/data/course.js`; do not reintroduce a standalone curriculum or legacy route.
- Beginner guide data in `src/data/course-guides.js` and numbered `TODO 1...N` markers apply to the retained Final Project and older course records; V3 Labs use `guidance`, official solutions, and two-file Full-stack workspaces.
- `src/components/LearningGuide.jsx` renders the guide before Syntax Lens/editor. Keep Input, Output, example, ordered instruction, syntax, reason, and checkpoint fields available on every mission.
- The approved readability floor in `src/styles.css` is body 18px, guide copy 19px, code/editor 17px, controls 16px, and metadata 14px; keep the mobile guide and before-code layouts single-column.
- `src/runner.js` and `src/runner.worker.js` run pure JavaScript functions in a short-lived Web Worker with a 1.5 second timeout and block network/storage/global APIs, dynamic code, and loop syntax. This reduces accidental impact but is not a production-grade untrusted-code sandbox.
- Progress and XP are UI-only and persist in browser `sessionStorage`; V3 exercise completion uses `progress-v3.js` and quiz/Final progress uses `progress.js`. Never treat either as authorization or security state.
- All examples must use mock data and teach secure patterns. Do not add intentionally exploitable features, real credentials, external data collection, or instructions that enable abuse.
- Validate changes with `npm test`, `npm run lint`, and `npm run build`.
- Pixel UI components live in `src/components/game`; visual layers live in `src/styles/pixel-*.css` and load after `src/styles.css`.
- Theme helpers live in `src/theme.js` and `src/hooks/useTheme.js`; the saved key is `secure-quest-theme`, with system preference as the unsaved fallback.
- Learner-facing runner copy lives in `src/ui-copy.js`; all `course.js` test labels must contain Thai.
- Preserve the original SVG/CSS asset rule, typography floors, reduced-motion behavior, and 390×844 no-overflow contract.
- Desktop World Map artwork uses `bgwater.png` plus cleaned derivatives under `src/imgs/map`; keep source imports unchanged and preserve alpha edges.
- `src/components/game/map-model.js` is the source of truth for Lab states and map positions. Final Boss unlock requires all 125 V3 exercises across the five adapted islands.
- Island hover and keyboard focus must enlarge only the targeted absolute-positioned node; preserve reduced-motion and the 390×844 vertical mobile fallback.
