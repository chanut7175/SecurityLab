import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let FullStackLabWorkspace

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  })
  ;({ default: FullStackLabWorkspace } = await server.ssrLoadModule(
    '/src/components/labs/FullStackLabWorkspace.jsx',
  ))
})

after(async () => server?.close())

test('connects the editor, preview, runtime model, drafts, inspector, and reset controls', () => {
  const source = readFileSync(
    new URL('../src/components/labs/FullStackLabWorkspace.jsx', import.meta.url),
    'utf8',
  )
  const exercise = {
    id: 'rate-1',
    stage: 'worked-example',
    title: 'Rate Limit Login',
    story: 'หยุดการเดารหัสผ่าน',
    threat: 'Brute Force',
    protectedAsset: 'Account',
    securityDecision: 'Backend locks identity',
    rules: ['นับที่ Backend', 'ใช้ trusted time'],
    guidance: {
      hints: ['Count on the backend', 'Compare with the policy'],
      strategy: 'Use trusted state.',
      solutionExplanation: 'The backend owns the limit.',
    },
    files: {
      frontend: { source: 'function submit() {}', editable: false },
      backend: { source: 'function decision() {}', editable: true },
    },
    officialSolution: {
      frontend: 'function submit() {}',
      backend: 'function decision() {}',
    },
    mockDatabase: {
      seed: {
        attempts: [{
          identity: 'learner@example.test',
          failures: 0,
          lockedUntil: 0,
        }],
      },
    },
    simulation: {
      adapter: 'rate-limiting',
      previewFamily: 'form-database',
      actions: [{ id: 'LOGIN_FAILURE', label: 'Login failed' }],
      scenario: {
        previewTitle: 'Login Lab',
        request: { email: 'learner@example.test' },
        identity: 'learner@example.test',
        identityLabel: 'email',
        now: 1000,
        policy: { maxFailures: 3, lockMs: 30000 },
      },
    },
  }
  const runtime = {
    compile: async () => ({ accepted: true, secure: true, buildId: 'build-1' }),
    dispatch: async () => ({ ok: true, output: {} }),
    dispose() {},
  }
  const html = renderToStaticMarkup(React.createElement(FullStackLabWorkspace, {
    exercise,
    runtime,
  }))

  assert.match(html, /⚡ รันภารกิจ/)
  assert.match(html, /goal-companion/)
  assert.match(html, /Frontend/)
  assert.match(html, /Backend/)
  assert.match(html, /APP PREVIEW/)
  assert.match(html, /SYSTEM INSPECTOR/)
  assert.match(source, /getSimulationAdapter/)
  assert.match(source, /SimulationPreview/)
  assert.match(source, /simulationAdapter\.createArgs/)
  assert.match(source, /simulationAdapter\.applyOutput/)
  assert.match(source, /writeV3Draft/)
  assert.match(source, /RESET_SIMULATION/)
  assert.match(source, /RESET_CODE/)
})
