import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'

import handler from '../api/[...path].js'

function withServer(callback) {
  const server = createServer(handler)
  return new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', async () => {
      try {
        const { port } = server.address()
        await callback(`http://127.0.0.1:${port}`)
        server.close(resolve)
      } catch (error) {
        server.close(() => reject(error))
      }
    })
  })
}

test('Vercel API function serves the existing health endpoint', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { ok: true, service: 'secure-quest-training-api' })
  })
})
