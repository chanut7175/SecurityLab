import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { createServer } from 'vite'

let server
let SecurityFlow

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: SecurityFlow } = await server.ssrLoadModule('/src/components/game/SecurityFlow.jsx'))
})

after(async () => server?.close())

const challenge = {
  id: 'xss-demo',
  layer: 'browser',
  simulation: {
    preview: { expectedBranchId: 'safe-text' },
    browser: { sink: 'textContent' },
    request: { method: 'GET', url: '/api/comments' },
    server: { responseType: 'JSON' },
    response: { comment: '<script>alert(1)</script>' },
  },
}

test('renders Browser, Request, Server, Response, and Result as structured text', () => {
  const html = renderToStaticMarkup(React.createElement(SecurityFlow, {
    challenge,
    result: {
      preview: { passed: true, actual: { sink: 'textContent' } },
    },
  }))

  assert.match(html, /Browser/)
  assert.match(html, /Request/)
  assert.match(html, /Server/)
  assert.match(html, /Response/)
  assert.match(html, /Result/)
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
  assert.match(html, /Expected branch/)
  assert.match(html, /Actual result/)
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/)
})

test('contains no raw HTML or dynamic execution sink', () => {
  const source = readFileSync(
    new URL('../src/components/game/SecurityFlow.jsx', import.meta.url),
    'utf8',
  )
  assert.doesNotMatch(source, /dangerouslySetInnerHTML|\.innerHTML|eval\s*\(/)
})
