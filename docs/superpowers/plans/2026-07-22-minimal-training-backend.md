# Minimal Training Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a same-repository Express teaching API on port 5174 with resettable in-memory mock data, then make progress and editor drafts survive refresh only for the current browser tab session.

**Architecture:** Keep React/Vite in `src/`, add three focused backend modules under `server/`, and let Vite proxy relative `/api` requests to Express during development. The backend owns mock users, documents, and comments in one resettable memory object; browser-only learning state uses defensive `sessionStorage` helpers and never becomes authorization state.

**Tech Stack:** Node.js 20, Express 5, React 18, Vite 6, Node built-in test runner, Node built-in `fetch`, `concurrently`.

## Global Constraints

- Keep frontend and backend in `C:\Users\chanu\web-security-sandbox` with one root `package.json`.
- Express listens on port `5174` by default; Vite remains on its normal development port.
- Add no database, persistent account, Docker, Redis, queue, microservice, or company SSO code.
- Use mock data only; include no employee data, company credential, production URL, internal hostname, or reusable secret.
- Never execute learner-submitted code, shell commands, child processes, arbitrary filesystem reads, or learner-supplied outbound URLs on the backend.
- The main application must render comment text as data; do not add `dangerouslySetInnerHTML`.
- Keep XP and progress as UI-only state; they are never authorization evidence.
- Preserve the existing Web Worker runner and its 1.5-second teaching boundary.
- Preserve existing user changes to `SKILL.md` and `src/imgs/SClogo1.png`; do not stage them.
- Validate completion with `npm test`, `npm run lint`, and `npm run build`.

---

## File Map

- Create `server/data.js`: immutable seed values, fresh-state creation, reset, and mock credential verification.
- Create `server/app.js`: Express app factory, initial API routes, validation, and JSON error boundaries.
- Create `server/server.js`: bind the app to port 5174 and a safe default host.
- Create `tests/server-data.test.js`: memory-store isolation, reset, and credential tests.
- Create `tests/server.test.js`: HTTP API and public-error contract tests.
- Create `tests/server-config.test.js`: scripts, dependency, default port, and Vite proxy contract tests.
- Create `src/drafts.js`: defensive per-challenge editor-draft storage in `sessionStorage`.
- Create `tests/drafts.test.js`: draft persistence, clearing, malformed storage, and App integration tests.
- Modify `src/progress.js`: default progress persistence to `sessionStorage` with a session-specific versioned key.
- Modify `tests/progress.test.js`: verify the new key and default storage boundary.
- Modify `src/App.jsx`: restore, update, and clear per-challenge drafts.
- Modify `vite.config.js`: proxy `/api` to `http://localhost:5174`.
- Modify `package.json` and `package-lock.json`: add Express, `concurrently`, and root development scripts.
- Modify `README.md`: document the same-repository backend, port 5174, mock reset behavior, and commands.

---

### Task 1: Resettable Mock Data Boundary

**Files:**
- Create: `server/data.js`
- Create: `tests/server-data.test.js`

**Interfaces:**
- Produces: `MOCK_CREDENTIALS: Readonly<{ username: string, password: string }>`
- Produces: `createInitialData()` returning `{ users: Array<{ id, username, displayName, role, passwordSalt, passwordHash }>, documents: Array<{ id, ownerId, title, visibility }>, comments: Array<{ id, author, text }> }`.
- Produces: `resetData(target)` mutating and returning an object created by `createInitialData()`.
- Produces: `verifyMockLogin(users, username, password)` returning `{ id, username, displayName, role }` or `null`.

- [ ] **Step 1: Write the failing memory-data tests**

Create `tests/server-data.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  MOCK_CREDENTIALS,
  createInitialData,
  resetData,
  verifyMockLogin,
} from '../server/data.js'

test('creates isolated copies of the mock training data', () => {
  const first = createInitialData()
  const second = createInitialData()

  first.comments.push({ id: 'changed', author: 'Learner', text: 'changed' })

  assert.equal(first.comments.length, second.comments.length + 1)
  assert.notEqual(first.users, second.users)
  assert.notEqual(first.documents, second.documents)
})

test('reset restores all collections to their seed values', () => {
  const state = createInitialData()
  const expected = createInitialData()
  state.users.length = 0
  state.documents.length = 0
  state.comments.push({ id: 'extra', author: 'Learner', text: 'extra' })

  assert.equal(resetData(state), state)
  assert.deepEqual(state, expected)
})

test('mock login returns only public user fields and rejects invalid credentials', () => {
  const { users } = createInitialData()

  assert.deepEqual(
    verifyMockLogin(users, MOCK_CREDENTIALS.username, MOCK_CREDENTIALS.password),
    { id: 'user-alice', username: 'alice', displayName: 'Alice', role: 'member' },
  )
  assert.equal(verifyMockLogin(users, 'alice', 'wrong-password'), null)
  assert.equal(verifyMockLogin(users, 'missing', MOCK_CREDENTIALS.password), null)
  assert.equal(verifyMockLogin(users, null, null), null)
})
```

- [ ] **Step 2: Run the focused test and verify the expected failure**

Run:

```bash
node --test tests/server-data.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `server/data.js`.

- [ ] **Step 3: Implement the minimal secure mock-data module**

Create `server/data.js`:

```js
import { scryptSync, timingSafeEqual } from 'node:crypto'

export const MOCK_CREDENTIALS = Object.freeze({
  username: 'alice',
  password: 'TrainingOnly!2026',
})

const PASSWORD_SALT = 'secure-quest-training-alice-v1'
const PASSWORD_HASH = scryptSync(MOCK_CREDENTIALS.password, PASSWORD_SALT, 64).toString('hex')

const SEED_DATA = Object.freeze({
  users: [
    {
      id: 'user-alice',
      username: 'alice',
      displayName: 'Alice',
      role: 'member',
      passwordSalt: PASSWORD_SALT,
      passwordHash: PASSWORD_HASH,
    },
  ],
  documents: [
    { id: 'doc-public', ownerId: 'user-alice', title: 'Security Checklist', visibility: 'public' },
    { id: 'doc-private', ownerId: 'user-alice', title: 'Private Draft', visibility: 'private' },
  ],
  comments: [
    { id: 'comment-welcome', author: 'Byte Guardian', text: 'ยินดีต้อนรับสู่พื้นที่ฝึกแบบข้อมูลจำลอง' },
  ],
})

export function createInitialData() {
  return structuredClone(SEED_DATA)
}

export function resetData(target) {
  const fresh = createInitialData()
  for (const key of Object.keys(target)) delete target[key]
  Object.assign(target, fresh)
  return target
}

export function verifyMockLogin(users, username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') return null
  const user = users.find((candidate) => candidate.username === username.trim().toLowerCase())
  if (!user) return null

  const actual = scryptSync(password, user.passwordSalt, 64)
  const expected = Buffer.from(user.passwordHash, 'hex')
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null

  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  }
}
```

- [ ] **Step 4: Run the focused tests and verify they pass**

Run:

```bash
node --test tests/server-data.test.js
```

Expected: 3 tests pass, 0 fail.

- [ ] **Step 5: Commit the isolated data boundary**

```bash
git add server/data.js tests/server-data.test.js
git commit -m "feat: add resettable training data"
```

---

### Task 2: Express Teaching API

**Files:**
- Create: `server/app.js`
- Create: `tests/server.test.js`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: `createInitialData()`, `resetData(state)`, and `verifyMockLogin(users, username, password)` from Task 1.
- Produces: `createApp({ state? } = {})`, returning an Express application.
- Produces: `apiErrorHandler(error, request, response, next)`, returning the JSON response produced by Express.
- Produces HTTP routes: `GET /api/health`, `POST /api/login`, `GET /api/documents/:id`, `GET /api/comments`, `POST /api/comments`, and `POST /api/reset`.

- [ ] **Step 1: Install Express in the root package**

Run:

```bash
npm install express
```

Expected: `package.json` contains `express` in `dependencies` and the lockfile changes.

- [ ] **Step 2: Write failing HTTP contract tests**

Create `tests/server.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'

import { MOCK_CREDENTIALS, createInitialData } from '../server/data.js'
import { apiErrorHandler, createApp } from '../server/app.js'

async function withServer(run) {
  const app = createApp({ state: createInitialData() })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address()
  try {
    await run(`http://127.0.0.1:${port}`)
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  }
}

async function readJson(response) {
  return { status: response.status, body: await response.json() }
}

test('health and unknown API routes use stable JSON contracts', async () => {
  await withServer(async (baseUrl) => {
    assert.deepEqual(await readJson(await fetch(`${baseUrl}/api/health`)), {
      status: 200,
      body: { ok: true, service: 'secure-quest-training-api' },
    })
    assert.deepEqual(await readJson(await fetch(`${baseUrl}/api/missing`)), {
      status: 404,
      body: { ok: false, error: 'ไม่พบ API ที่เรียก' },
    })
  })
})

test('login succeeds with mock credentials and uses one generic public failure', async () => {
  await withServer(async (baseUrl) => {
    const request = (body) => fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })

    const success = await readJson(await request(MOCK_CREDENTIALS))
    const wrongPassword = await readJson(await request({ username: 'alice', password: 'wrong' }))
    const missingUser = await readJson(await request({ username: 'missing', password: 'wrong' }))

    assert.deepEqual(success, {
      status: 200,
      body: { ok: true, user: { id: 'user-alice', username: 'alice', displayName: 'Alice', role: 'member' } },
    })
    assert.deepEqual(wrongPassword, { status: 401, body: { ok: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' } })
    assert.deepEqual(missingUser, wrongPassword)
  })
})

test('documents, comments, validation, and reset operate on mock memory only', async () => {
  await withServer(async (baseUrl) => {
    assert.equal((await readJson(await fetch(`${baseUrl}/api/documents/doc-public`))).body.document.title, 'Security Checklist')
    assert.deepEqual(await readJson(await fetch(`${baseUrl}/api/documents/missing`)), {
      status: 404,
      body: { ok: false, error: 'ไม่พบเอกสารจำลอง' },
    })

    const created = await readJson(await fetch(`${baseUrl}/api/comments`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ author: 'Learner', text: '<b>render as text</b>' }),
    }))
    assert.equal(created.status, 201)
    assert.equal(created.body.comment.text, '<b>render as text</b>')

    assert.deepEqual(await readJson(await fetch(`${baseUrl}/api/comments`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ author: '', text: '' }),
    })), {
      status: 400,
      body: { ok: false, error: 'กรอกชื่อและข้อความให้ถูกต้อง' },
    })

    const reset = await readJson(await fetch(`${baseUrl}/api/reset`, { method: 'POST' }))
    const comments = await readJson(await fetch(`${baseUrl}/api/comments`))
    assert.deepEqual(reset, { status: 200, body: { ok: true } })
    assert.equal(comments.body.comments.length, 1)
  })
})

test('invalid JSON and unexpected errors never expose internal details', async () => {
  await withServer(async (baseUrl) => {
    assert.deepEqual(await readJson(await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{broken',
    })), {
      status: 400,
      body: { ok: false, error: 'รูปแบบข้อมูลไม่ถูกต้อง' },
    })
  })

  const response = {
    statusCode: 0,
    payload: null,
    status(value) { this.statusCode = value; return this },
    json(value) { this.payload = value; return this },
  }
  apiErrorHandler(new Error('internal-secret-stack'), {}, response, () => {})
  assert.equal(response.statusCode, 500)
  assert.deepEqual(response.payload, { ok: false, error: 'ระบบจำลองขัดข้อง กรุณาลองใหม่' })
  assert.doesNotMatch(JSON.stringify(response.payload), /internal-secret-stack/)
})
```

- [ ] **Step 3: Run the API tests and verify the expected failure**

Run:

```bash
node --test tests/server.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `server/app.js`.

- [ ] **Step 4: Implement the Express app factory and API boundary**

Create `server/app.js`:

```js
import { randomUUID } from 'node:crypto'
import express from 'express'

import { createInitialData, resetData, verifyMockLogin } from './data.js'

const GENERIC_LOGIN_ERROR = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'

function validShortText(value, maximum) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maximum
}

export function apiErrorHandler(error, request, response, next) {
  void request
  void next
  if (error instanceof SyntaxError && Object.hasOwn(error, 'body')) {
    return response.status(400).json({ ok: false, error: 'รูปแบบข้อมูลไม่ถูกต้อง' })
  }
  return response.status(500).json({ ok: false, error: 'ระบบจำลองขัดข้อง กรุณาลองใหม่' })
}

export function createApp({ state = createInitialData() } = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))

  app.get('/api/health', (request, response) => {
    void request
    response.json({ ok: true, service: 'secure-quest-training-api' })
  })

  app.post('/api/login', (request, response) => {
    const user = verifyMockLogin(state.users, request.body?.username, request.body?.password)
    if (!user) return response.status(401).json({ ok: false, error: GENERIC_LOGIN_ERROR })
    return response.json({ ok: true, user })
  })

  app.get('/api/documents/:id', (request, response) => {
    const document = state.documents.find((candidate) => candidate.id === request.params.id)
    if (!document) return response.status(404).json({ ok: false, error: 'ไม่พบเอกสารจำลอง' })
    return response.json({ ok: true, document })
  })

  app.get('/api/comments', (request, response) => {
    void request
    response.json({ ok: true, comments: state.comments })
  })

  app.post('/api/comments', (request, response) => {
    const author = request.body?.author
    const text = request.body?.text
    if (!validShortText(author, 40) || !validShortText(text, 500)) {
      return response.status(400).json({ ok: false, error: 'กรอกชื่อและข้อความให้ถูกต้อง' })
    }
    const comment = { id: randomUUID(), author: author.trim(), text: text.trim() }
    state.comments.push(comment)
    return response.status(201).json({ ok: true, comment })
  })

  app.post('/api/reset', (request, response) => {
    void request
    resetData(state)
    response.json({ ok: true })
  })

  app.use('/api', (request, response) => {
    void request
    response.status(404).json({ ok: false, error: 'ไม่พบ API ที่เรียก' })
  })
  app.use(apiErrorHandler)

  return app
}
```

- [ ] **Step 5: Run the data and API tests and verify they pass**

Run:

```bash
node --test tests/server-data.test.js tests/server.test.js
```

Expected: 7 tests pass, 0 fail.

- [ ] **Step 6: Commit the tested API slice**

```bash
git add package.json package-lock.json server/app.js tests/server.test.js
git commit -m "feat: add training API"
```

---

### Task 3: Port 5174, Vite Proxy, and One-Command Development

**Files:**
- Create: `server/server.js`
- Create: `tests/server-config.test.js`
- Modify: `vite.config.js`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: `createApp()` from Task 2.
- Produces: backend process defaulting to `127.0.0.1:5174`.
- Produces: Vite `/api` proxy targeting `http://localhost:5174`.
- Produces scripts: `dev`, `dev:client`, `dev:server`, and `start`.

- [ ] **Step 1: Write failing configuration contract tests**

Create `tests/server-config.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const rootUrl = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, rootUrl), 'utf8')

test('backend defaults to port 5174 and a loopback host', () => {
  const server = read('server/server.js')
  assert.match(server, /SECURE_QUEST_API_PORT\s*\?\?\s*['"]5174['"]/)
  assert.match(server, /SECURE_QUEST_API_HOST\s*\?\?\s*['"]127\.0\.0\.1['"]/)
})

test('Vite proxies relative API requests to the training backend', () => {
  const vite = read('vite.config.js')
  assert.match(vite, /['"]\/api['"]\s*:\s*\{[\s\S]*target:\s*['"]http:\/\/localhost:5174['"]/)
})

test('root scripts start client and server together or independently', () => {
  const packageJson = JSON.parse(read('package.json'))
  assert.equal(packageJson.scripts['dev:client'], 'vite')
  assert.equal(packageJson.scripts['dev:server'], 'node --watch server/server.js')
  assert.equal(packageJson.scripts.start, 'node server/server.js')
  assert.match(packageJson.scripts.dev, /concurrently/)
  assert.ok(packageJson.dependencies.express)
  assert.ok(packageJson.devDependencies.concurrently)
})
```

- [ ] **Step 2: Run the configuration tests and verify the expected failure**

Run:

```bash
node --test tests/server-config.test.js
```

Expected: FAIL because `server/server.js`, the Vite proxy, and the new scripts do not exist.

- [ ] **Step 3: Add the backend process entry point**

Create `server/server.js`:

```js
import { createApp } from './app.js'

const port = Number.parseInt(process.env.SECURE_QUEST_API_PORT ?? '5174', 10)
const host = process.env.SECURE_QUEST_API_HOST ?? '127.0.0.1'

const server = createApp().listen(port, host, () => {
  console.log(`Secure Quest training API ready at http://${host}:${port}`)
})

function shutdown() {
  server.close(() => process.exit(0))
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
```

- [ ] **Step 4: Add the exact Vite proxy**

Change `vite.config.js` to:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5174',
        changeOrigin: true,
      },
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
})
```

- [ ] **Step 5: Install `concurrently` and configure root scripts**

Run:

```bash
npm install --save-dev concurrently
```

Then set the `scripts` object in `package.json` to:

```json
{
  "dev": "concurrently --kill-others-on-fail --names client,server \"npm:dev:client\" \"npm:dev:server\"",
  "dev:client": "vite",
  "dev:server": "node --watch server/server.js",
  "build": "vite build",
  "lint": "eslint .",
  "test": "node --test",
  "preview": "vite preview",
  "start": "node server/server.js"
}
```

- [ ] **Step 6: Run the configuration and backend tests**

Run:

```bash
node --test tests/server-data.test.js tests/server.test.js tests/server-config.test.js
```

Expected: 10 tests pass, 0 fail.

- [ ] **Step 7: Smoke-test the real backend on port 5174**

Run `npm run dev:server`, then from another terminal run:

```bash
node -e "fetch('http://127.0.0.1:5174/api/health').then(r=>r.json()).then(console.log)"
```

Expected output:

```text
{ ok: true, service: 'secure-quest-training-api' }
```

Stop the development server after the check.

- [ ] **Step 8: Commit the development integration**

```bash
git add server/server.js tests/server-config.test.js vite.config.js package.json package-lock.json
git commit -m "feat: run training backend on port 5174"
```

---

### Task 4: Tab-Session Progress Persistence

**Files:**
- Modify: `src/progress.js:3-49`
- Modify: `tests/progress.test.js:1-43`

**Interfaces:**
- Preserves: `canonicalizeProgress(candidate)`, `createProgressModel(candidate)`, `readProgress(storage?)`, and `writeProgress(items, storage?)`.
- Changes: `PROGRESS_KEY` to `secure-quest-progress-session-v1`.
- Changes: omitted `storage` uses `globalThis.sessionStorage`, never `globalThis.localStorage`.

- [ ] **Step 1: Update the expected versioned key and add a failing default-storage test**

In `tests/progress.test.js`, change the key assertion to:

```js
assert.equal(stored[0], 'secure-quest-progress-session-v1')
```

Add:

```js
test('default progress persistence uses sessionStorage and never localStorage', () => {
  const originalSession = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  const originalLocal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const sessionValues = new Map()
  let localWrites = 0
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (key) => sessionValues.get(key) ?? null,
      setItem: (key, value) => sessionValues.set(key, value),
    },
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { setItem: () => { localWrites += 1 } },
  })

  try {
    assert.equal(writeProgress([validIds[0]]), true)
    assert.deepEqual(readProgress(), [validIds[0]])
    assert.equal(localWrites, 0)
  } finally {
    if (originalSession) Object.defineProperty(globalThis, 'sessionStorage', originalSession)
    else delete globalThis.sessionStorage
    if (originalLocal) Object.defineProperty(globalThis, 'localStorage', originalLocal)
    else delete globalThis.localStorage
  }
})
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```bash
node --test tests/progress.test.js
```

Expected: FAIL because the key is still `secure-quest-progress-v1` and default writes still use `localStorage`.

- [ ] **Step 3: Switch the progress boundary to session storage**

In `src/progress.js`, use:

```js
export const PROGRESS_KEY = 'secure-quest-progress-session-v1'
```

Change the default target in both storage functions:

```js
const target = storage === undefined ? globalThis.sessionStorage : storage
```

Keep all existing canonicalization and `try/catch` behavior unchanged.

- [ ] **Step 4: Run progress and full existing tests**

Run:

```bash
node --test tests/progress.test.js
npm test
```

Expected: both commands pass with 0 failures.

- [ ] **Step 5: Commit the storage-boundary migration**

```bash
git add src/progress.js tests/progress.test.js
git commit -m "feat: keep progress within tab sessions"
```

---

### Task 5: Per-Challenge Editor Drafts

**Files:**
- Create: `src/drafts.js`
- Create: `tests/drafts.test.js`
- Modify: `src/App.jsx:1-89`

**Interfaces:**
- Produces: `DRAFTS_KEY = 'secure-quest-drafts-v1'`.
- Produces: `readDraft(challengeId, storage?): string | null`.
- Produces: `writeDraft(challengeId, code, storage?): boolean`.
- Produces: `clearDraft(challengeId, storage?): boolean`.
- Consumes: `challenge.id` and `challenge.starterCode` inside `ChallengeWorkspace`.

- [ ] **Step 1: Write failing draft-helper and App integration tests**

Create `tests/drafts.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { DRAFTS_KEY, clearDraft, readDraft, writeDraft } from '../src/drafts.js'

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

test('writes, restores, and clears independent challenge drafts', () => {
  const storage = createStorage()
  assert.equal(writeDraft('1-1', 'first code', storage), true)
  assert.equal(writeDraft('1-2', 'second code', storage), true)
  assert.equal(readDraft('1-1', storage), 'first code')
  assert.equal(readDraft('1-2', storage), 'second code')
  assert.equal(clearDraft('1-1', storage), true)
  assert.equal(readDraft('1-1', storage), null)
  assert.equal(readDraft('1-2', storage), 'second code')
})

test('rejects malformed storage and invalid draft inputs without throwing', () => {
  assert.equal(readDraft('1-1', createStorage({ [DRAFTS_KEY]: '{broken' })), null)
  assert.equal(readDraft('', createStorage()), null)
  assert.equal(writeDraft('', 'code', createStorage()), false)
  assert.equal(writeDraft('1-1', null, createStorage()), false)
  assert.equal(clearDraft('1-1', null), false)
})

test('ChallengeWorkspace restores, updates, and resets its tab-session draft', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /readDraft\(challenge\.id\)\s*\?\?\s*challenge\.starterCode/)
  assert.match(app, /writeDraft\(challenge\.id, nextCode\)/)
  assert.match(app, /clearDraft\(challenge\.id\)[\s\S]*setCode\(challenge\.starterCode\)/)
  assert.match(app, /onCodeChange=\{\(event\) => updateCode\(event\.target\.value\)\}/)
})
```

- [ ] **Step 2: Run the focused tests and verify the expected failure**

Run:

```bash
node --test tests/drafts.test.js
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/drafts.js`.

- [ ] **Step 3: Implement defensive draft storage**

Create `src/drafts.js`:

```js
export const DRAFTS_KEY = 'secure-quest-drafts-v1'

function getStorage(storage) {
  return storage === undefined ? globalThis.sessionStorage : storage
}

function readAll(storage) {
  try {
    const target = getStorage(storage)
    if (!target || typeof target.getItem !== 'function') return {}
    const candidate = JSON.parse(target.getItem(DRAFTS_KEY) ?? '{}')
    if (!candidate || Array.isArray(candidate) || typeof candidate !== 'object') return {}
    return Object.fromEntries(Object.entries(candidate).filter(([key, value]) => key && typeof value === 'string'))
  } catch {
    return {}
  }
}

function writeAll(drafts, storage) {
  try {
    const target = getStorage(storage)
    if (!target || typeof target.setItem !== 'function') return false
    target.setItem(DRAFTS_KEY, JSON.stringify(drafts))
    return true
  } catch {
    return false
  }
}

export function readDraft(challengeId, storage) {
  if (typeof challengeId !== 'string' || !challengeId) return null
  const value = readAll(storage)[challengeId]
  return typeof value === 'string' ? value : null
}

export function writeDraft(challengeId, code, storage) {
  if (typeof challengeId !== 'string' || !challengeId || typeof code !== 'string') return false
  return writeAll({ ...readAll(storage), [challengeId]: code }, storage)
}

export function clearDraft(challengeId, storage) {
  if (typeof challengeId !== 'string' || !challengeId) return false
  const drafts = readAll(storage)
  delete drafts[challengeId]
  return writeAll(drafts, storage)
}
```

- [ ] **Step 4: Wire drafts into `ChallengeWorkspace`**

Add to the imports in `src/App.jsx`:

```js
import { clearDraft, readDraft, writeDraft } from './drafts'
```

Replace the code state initializer with:

```js
const [code, setCode] = useState(() => readDraft(challenge.id) ?? challenge.starterCode)
```

Add inside `ChallengeWorkspace`:

```js
function updateCode(nextCode) {
  setCode(nextCode)
  writeDraft(challenge.id, nextCode)
}

function resetCode() {
  clearDraft(challenge.id)
  setCode(challenge.starterCode)
  setResult(null)
}
```

In `handleEditorKeyDown`, replace `setCode(nextCode)` with:

```js
updateCode(nextCode)
```

Change the `CodeBattleConsole` props to:

```jsx
<CodeBattleConsole
  code={code}
  lineCount={lineCount}
  running={running}
  project={project}
  onCodeChange={(event) => updateCode(event.target.value)}
  onKeyDown={handleEditorKeyDown}
  onRun={compileAndTest}
  onReset={resetCode}
/>
```

Change the solution application callback to:

```jsx
onApplySolution={() => { updateCode(challenge.solution); setResult(null) }}
```

- [ ] **Step 5: Run draft and complete tests**

Run:

```bash
node --test tests/drafts.test.js
npm test
```

Expected: both commands pass with 0 failures.

- [ ] **Step 6: Commit tab-session editor drafts**

```bash
git add src/drafts.js src/App.jsx tests/drafts.test.js
git commit -m "feat: preserve editor drafts on refresh"
```

---

### Task 6: Documentation and Full Verification

**Files:**
- Modify: `README.md`

**Interfaces:**
- Documents: frontend `5173`, backend `5174`, one-command development, in-memory reset, and tab-session persistence.

- [ ] **Step 1: Add the backend and session behavior to the README**

Replace the opening description and startup section with content that includes:

```markdown
# Secure Quest

เกมฝึก Web Security ภาษาไทยแบบ React + Express ภายใน repo เดียว ผู้เรียนอ่านแนวคิด ทำ Quiz แก้ JavaScript ใน Web Worker และเรียก Training API ที่ใช้ข้อมูลจำลองใน memory โดยไม่มีฐานข้อมูล

## เริ่มใช้งาน

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Training API: `http://127.0.0.1:5174`
- `npm run dev:client` เปิดเฉพาะ frontend
- `npm run dev:server` เปิดเฉพาะ backend

Training API ใช้ข้อมูลจำลองเท่านั้น กด Reset Lab หรือ restart backend เพื่อคืนค่าเริ่มต้น ส่วน XP, progress และ editor drafts อยู่ใน `sessionStorage`: refresh แล้วยังอยู่ แต่ไม่ใช่ข้อมูลบัญชีถาวร
```

Add these entries under the important structure section:

```markdown
- `server/app.js` — Express Training API และ JSON error boundary
- `server/data.js` — mock users, documents, comments และ reset helper
- `server/server.js` — เปิด backend ที่ port 5174
- `src/drafts.js` — เก็บ editor draft ต่อโจทย์ใน sessionStorage
```

- [ ] **Step 2: Run formatting and source sanity checks**

Run:

```bash
git diff --check
rg -n "localhost:5174|127.0.0.1:5174|sessionStorage|server/app.js" README.md vite.config.js server src tests
```

Expected: `git diff --check` prints nothing; `rg` finds the documented port, proxy, storage, and backend paths.

- [ ] **Step 3: Run the complete automated test suite**

Run:

```bash
npm test
```

Expected: all tests pass with 0 failures.

- [ ] **Step 4: Run lint**

Run:

```bash
npm run lint
```

Expected: ESLint exits 0 with no errors.

- [ ] **Step 5: Run the production frontend build**

Run:

```bash
npm run build
```

Expected: Vite exits 0 and writes `dist/`.

- [ ] **Step 6: Perform the backend health smoke test**

Start `npm run dev:server`, then run:

```bash
node -e "fetch('http://127.0.0.1:5174/api/health').then(async r => { if (!r.ok) process.exit(1); console.log(await r.json()) })"
```

Expected output:

```text
{ ok: true, service: 'secure-quest-training-api' }
```

Stop the development server after the check.

- [ ] **Step 7: Review the final diff without touching unrelated user files**

Run:

```bash
git status --short
git diff -- server src/progress.js src/drafts.js src/App.jsx tests package.json package-lock.json vite.config.js README.md
```

Expected: only backend MVP, session-storage, draft, test, package, proxy, and README changes appear in the task diff; existing user changes to `SKILL.md` and `src/imgs/SClogo1.png` remain unstaged and unchanged by this work.

- [ ] **Step 8: Commit the verified documentation**

```bash
git add README.md
git commit -m "docs: explain the training backend"
```
