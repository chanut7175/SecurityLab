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
