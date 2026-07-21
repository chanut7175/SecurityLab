import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { runCode } from '../src/runner.js'

const payload = {
  code: 'function demo() { return true }',
  functionName: 'demo',
  tests: [],
}
const failure = {
  ok: false,
  passed: false,
  error: 'คอมไพล์ไม่สำเร็จ — ตรวจ syntax และชื่อฟังก์ชัน',
}
const settle = (promise) => promise.catch((error) => ({ rejected: error.message }))

test('resolves the failure contract when Worker construction throws', async () => {
  class ThrowingWorker {
    constructor() {
      throw new Error('worker unavailable')
    }
  }

  const result = await settle(runCode(payload, { Worker: ThrowingWorker }))
  assert.deepEqual(result, failure)
})

test('resolves the failure contract when listener setup or postMessage throws', async () => {
  class ListenerThrowingWorker {
    addEventListener() {
      throw new Error('listener blocked')
    }
    terminate() {}
  }
  class PostThrowingWorker {
    addEventListener() {}
    postMessage() {
      throw new Error('post blocked')
    }
    terminate() {}
  }

  assert.deepEqual(await settle(runCode(payload, { Worker: ListenerThrowingWorker })), failure)
  assert.deepEqual(await settle(runCode(payload, { Worker: PostThrowingWorker })), failure)
})

test('resolves asynchronous Worker errors with the same failure contract', async () => {
  class ErroringWorker {
    constructor() {
      this.listeners = {}
    }
    addEventListener(type, callback) {
      this.listeners[type] = callback
    }
    postMessage() {
      queueMicrotask(() => this.listeners.error())
    }
    terminate() {}
  }

  assert.deepEqual(await settle(runCode(payload, { Worker: ErroringWorker })), failure)
})

test('reports the actual Final timeout duration', async () => {
  class IdleWorker {
    addEventListener() {}
    postMessage() {}
    terminate() {}
  }
  const timers = {
    setTimeout(callback) {
      queueMicrotask(callback)
      return 1
    },
    clearTimeout() {},
  }

  const result = await settle(runCode({ ...payload, timeout: 2000 }, { Worker: IdleWorker, ...timers }))
  assert.deepEqual(result, {
    ok: false,
    passed: false,
    error: 'หยุดการทำงานเพราะเกิน 2 วินาที — ลองตรวจ logic อีกครั้ง',
  })
})

test('ChallengeWorkspace always clears its running state in finally', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /async function compileAndTest\(\)\s*\{[\s\S]*try\s*\{[\s\S]*\}\s*finally\s*\{\s*setRunning\(false\)\s*\}/)
})
