import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { createBrowserWorkerRuntime } from '../src/lab-runtime/browser-worker-runtime.js'

const exercise = {
  id: 'rate-1',
  entrypoints: { backend: 'decision' },
  behaviorTests: [{ id: 'behavior', label: 'false', args: [], expected: false }],
  securityTests: [{ id: 'security', label: 'false', args: [], expected: false }],
}

const files = (source) => ({
  frontend: { source: 'function submit() {}', editable: false },
  backend: { source, editable: true },
})

test('retains syntax-valid insecure source as an active build', async () => {
  const execute = async (message) => message.type === 'compile'
    ? {
        accepted: true,
        secure: false,
        behaviorPassed: false,
        behaviorResults: [],
        securityResults: [],
      }
    : { ok: true, output: { value: true } }
  const runtime = createBrowserWorkerRuntime({ execute })

  const compile = await runtime.compile({
    files: files('function decision() { return true }'),
    exercise,
  })
  assert.equal(compile.accepted, true)
  assert.equal(compile.secure, false)
  assert.match(compile.buildId, /^lab-build-/)
  assert.equal(runtime.getActiveBuildId(), compile.buildId)

  assert.deepEqual(await runtime.dispatch({ buildId: compile.buildId, args: [] }), {
    ok: true,
    output: { value: true },
  })
})

test('keeps the previous active build after a rejected candidate', async () => {
  let calls = 0
  const runtime = createBrowserWorkerRuntime({
    execute: async () => {
      calls += 1
      return calls === 1
        ? {
            accepted: true,
            secure: true,
            behaviorPassed: true,
            behaviorResults: [],
            securityResults: [],
          }
        : {
            accepted: false,
            secure: false,
            behaviorPassed: false,
            errorKind: 'syntax',
            error: 'bad syntax',
          }
    },
  })
  const first = await runtime.compile({
    files: files('function decision() { return false }'),
    exercise,
  })
  const rejected = await runtime.compile({
    files: files('function decision( {'),
    exercise,
  })

  assert.equal(rejected.accepted, false)
  assert.equal(runtime.getActiveBuildId(), first.buildId)
})

test('rejects dispatch for an unknown build', async () => {
  const runtime = createBrowserWorkerRuntime({ execute: async () => ({ ok: true }) })
  assert.deepEqual(await runtime.dispatch({ buildId: 'missing', args: [] }), {
    ok: false,
    error: 'ไม่พบ Active Build',
  })
})
test('uses one Vite-recognized worker construction path', () => {
  const source = readFileSync(
    new URL('../src/lab-runtime/worker-client.js', import.meta.url),
    'utf8',
  )
  assert.match(source, /dependencies\.createWorker/)
  assert.match(source, /new Worker\(\s*new URL\('\.\/lab-runtime\.worker\.js'/)
  assert.doesNotMatch(source, /new WorkerConstructor/)
})