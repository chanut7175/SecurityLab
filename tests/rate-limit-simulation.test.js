import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let RateLimitSimulation

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  })
  ;({ default: RateLimitSimulation } = await server.ssrLoadModule(
    '/src/components/labs/RateLimitSimulation.jsx',
  ))
})

after(async () => server?.close())

test('renders an interactive login preview beside its Mock Database state', () => {
  const exercise = {
    simulation: {
      scenario: {
        identity: 'learner@example.test',
        identityLabel: 'email',
      },
    },
  }
  const state = {
    now: 1000,
    mockDatabase: {
      attempts: [{
        identity: 'learner@example.test',
        failures: 3,
        lockedUntil: 31000,
      }],
    },
  }
  const html = renderToStaticMarkup(React.createElement(RateLimitSimulation, {
    exercise,
    state,
    disabled: false,
    onAction() {},
    onAdvanceTime() {},
    onReset() {},
  }))
  assert.match(html, /Login Lab/)
  assert.match(html, /Mock Database/)
  assert.match(html, /learner@example\.test/)
  assert.match(html, />3</)
  assert.match(html, /31000/)
  assert.match(html, /Login ผิด/)
  assert.match(html, /Login สำเร็จ/)
  assert.match(html, /เลื่อนเวลา/)
  assert.match(html, /Reset Simulation/)
})
