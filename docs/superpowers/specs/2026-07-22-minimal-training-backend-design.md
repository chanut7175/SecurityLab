# Secure Quest Minimal Training Backend Design

## 1. Goal

Add a small backend to the existing `web-security-sandbox` repository so the five-island beginner course can demonstrate real HTTP request/response behavior without adding a database or a second repository.

The backend is a controlled teaching API. It uses mock data only, resets when the process restarts, and never executes learner-submitted code on the server.

## 2. Approved Scope

- Keep the existing React + Vite frontend in `src/`.
- Add a Node.js + Express backend in `server/`.
- Use backend port `5174`.
- Use one root `package.json` and one repository.
- Run frontend and backend together through `npm run dev`.
- Proxy frontend requests from `/api/*` to `http://localhost:5174` during development.
- Store backend teaching data in JavaScript memory only.
- Keep XP, quiz progress, completed missions, current view, and editor drafts in browser `sessionStorage` so refresh preserves them and a new tab session starts fresh.
- Start with controlled mock APIs needed by the first five islands and Attack Playground.

## 3. Non-Goals

- No database, migrations, persistent accounts, or real learner identity.
- No separate backend repository or workspace package.
- No Docker, Redis, queues, microservices, or multi-instance coordination in the MVP.
- No company SSO implementation in application code.
- No arbitrary command execution, filesystem access, SSRF, real SQL injection, or server-side execution of learner code.
- No long-term XP history, leaderboard, analytics, or cross-device progress.
- No content for future islands 6 and 7.

## 4. Repository Structure

```text
web-security-sandbox/
├── src/                         existing React frontend
├── server/
│   ├── app.js                   Express app and routes
│   ├── server.js                port binding and process startup
│   └── data.js                  resettable mock data helpers
├── tests/
│   ├── ...                      existing frontend tests
│   └── server.test.js           backend API tests
├── package.json
└── vite.config.js
```

The three backend files are intentionally small. Routes should be extracted later only when `app.js` becomes difficult to understand or test.

## 5. Runtime Architecture

During development:

```text
Browser -> Vite :5173 -> /api proxy -> Express :5174 -> in-memory mock data
```

The browser calls relative URLs such as `/api/health`; frontend components never hard-code the backend host or port.

For an internal production deployment, the Node process may serve the built Vite `dist/` files and the API from one application origin. The MVP assumes one backend process because state is stored in memory.

## 6. Initial API

The first backend slice provides:

- `GET /api/health` — returns a simple readiness response.
- `POST /api/login` — authenticates against mock users and returns a generic failure for unknown users and wrong passwords.
- `GET /api/documents/:id` — returns a mock document using the lab's controlled authorization behavior.
- `GET /api/comments` — returns mock comments.
- `POST /api/comments` — accepts a mock comment for the controlled XSS teaching flow; the main application must still render untrusted values safely.
- `POST /api/reset` — restores all mock backend data to its initial state.

Additional endpoints are added only when an approved lesson requires them.

## 7. In-Memory State

`server/data.js` owns the initial mock users, documents, comments, and the function that creates a fresh mutable state object. `app.js` receives the state as a dependency so tests can create an isolated state without sharing data.

The MVP uses one shared teaching state for simplicity. Reset and process restart restore the initial state. Per-learner server state, TTL cleanup, and multiple-instance support are deferred until real usage demonstrates a need.

The mock dataset contains no employee data, company credentials, production URLs, internal hostnames, or reusable secrets.

## 8. Frontend Session State

The current `localStorage` progress implementation will be migrated to `sessionStorage`. A versioned session key will store:

- completed challenge IDs and derived XP;
- quiz answers and completion;
- editor drafts keyed by challenge ID;
- the current view and selected mission when useful.

Storage access remains defensive: unavailable storage or malformed JSON falls back to a clean session without breaking the application.

Closing a normal browser tab ends its page session. Browser-specific closed-tab restoration may restore session data, so this behavior is a learning-product convenience rather than a security deletion guarantee.

## 9. Controlled Security Boundary

The backend exists to teach request handling, authentication outcomes, authorization, IDOR-style object access, safe errors, and similar concepts with mock resources.

The backend must not:

- use `eval`, dynamic modules, child processes, or shell commands;
- read arbitrary local files or environment variables for a challenge;
- fetch learner-supplied URLs;
- connect to company systems or external services;
- store real passwords, tokens, API keys, or personal data;
- treat client-side progress or XP as authorization;
- expose stack traces or internal error details in API responses.

The existing Web Worker remains the only code runner. It is a teaching isolation mechanism, not a production untrusted-code security boundary.

## 10. Error Handling

- Unknown API routes return JSON `404` responses.
- Invalid JSON or invalid request shapes return a generic JSON `400` response.
- Authentication failures use the same public message for unknown user and wrong password.
- Unexpected errors return a generic JSON `500` response and do not expose stack traces.
- The frontend shows a Thai, retryable error when the backend is unavailable and keeps theory, quiz, and pure JavaScript labs usable where possible.

## 11. Development Commands

The root scripts will support:

```text
npm run dev          start Vite and Express together
npm run dev:client   start only Vite on its normal development port
npm run dev:server   start only Express on port 5174
npm test             run frontend and backend tests
npm run lint         lint frontend and backend source
npm run build        build the Vite frontend
npm start            start the backend for the built application
```

The backend port defaults to `5174` and may accept an explicit task-specific environment override for deployment.

## 12. Testing Strategy

Automated tests will verify:

- the health endpoint responds successfully;
- login success and generic login failure behavior;
- document lookup behavior with mock data;
- comment creation and reset behavior;
- invalid request and unknown-route responses;
- backend errors do not leak stack traces;
- Vite proxies `/api` to port `5174`;
- progress storage uses `sessionStorage`, survives re-read, rejects malformed data, and no longer writes the progress key to `localStorage`;
- editor drafts can be saved and restored per challenge within the tab session.

Completion verification remains:

```bash
npm test
npm run lint
npm run build
```

## 13. Acceptance Criteria

- Frontend and backend remain in the existing repository.
- `npm run dev` starts the frontend and backend together.
- Express listens on port `5174` by default.
- The frontend reaches the backend through relative `/api` requests.
- No database or persistent server storage is introduced.
- Backend restart and `POST /api/reset` restore the mock data.
- Backend responses contain mock data only and do not leak internal errors.
- Learner code is never executed by the backend.
- XP, progress, and drafts survive refresh within a tab session and do not intentionally persist as durable account data.
- Existing tests, lint, and production build pass after implementation.
