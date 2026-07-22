import test from 'node:test'
import assert from 'node:assert/strict'

import { checkTrainingApi } from '../src/training-api.js'

test('accepts only the fixed training API health contract', async () => {
  const status = await checkTrainingApi(async (url) => {
    assert.equal(url, '/api/health')
    return {
      ok: true,
      async json() { return { ok: true, service: 'secure-quest-training-api' } },
    }
  })

  assert.deepEqual(status, { available: true, message: 'Training API พร้อม' })
})

test('returns a stable unavailable result when the API cannot be reached', async () => {
  const status = await checkTrainingApi(async () => { throw new Error('offline') })

  assert.deepEqual(status, {
    available: false,
    message: 'Training API ไม่พร้อม — เปิดระบบด้วย npm run dev',
  })
})

test('treats malformed or unexpected health responses as unavailable', async () => {
  const status = await checkTrainingApi(async () => ({
    ok: true,
    async json() { return { ok: true, service: 'another-service' } },
  }))

  assert.equal(status.available, false)
})
