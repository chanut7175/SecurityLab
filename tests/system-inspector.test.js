import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let SystemInspector

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  })
  ;({ default: SystemInspector } = await server.ssrLoadModule(
    '/src/components/labs/SystemInspector.jsx',
  ))
})

after(async () => server?.close())

test('renders the full trace as structured text without an HTML sink', () => {
  const trace = {
    browser: { action: 'LOGIN_FAILURE' },
    request: { identity: 'u1' },
    backendDecision: { reason: 'LIMIT_REACHED' },
    databaseChanges: { before: {}, after: {} },
    response: { status: 429 },
    ui: { state: 'locked' },
    securityFindings: [],
  }
  const html = renderToStaticMarkup(React.createElement(SystemInspector, {
    trace,
    history: [trace],
  }))
  assert.match(html, /Browser/)
  assert.match(html, /Request/)
  assert.match(html, /Backend Decision/)
  assert.match(html, /Mock Database/)
  assert.match(html, /Response/)
  assert.doesNotMatch(html, /dangerouslySetInnerHTML/)
})
