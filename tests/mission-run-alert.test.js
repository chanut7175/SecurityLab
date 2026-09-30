import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let MissionRunAlert

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  })
  ;({ default: MissionRunAlert } = await server.ssrLoadModule(
    '/src/components/labs/MissionRunAlert.jsx',
  ))
})

after(async () => server?.close())

test('renders the approved success alert copy and icon', () => {
  const html = renderToStaticMarkup(React.createElement(MissionRunAlert, {
    outcome: 'success',
    onDismiss() {},
  }))

  assert.match(html, /mission-run-alert--success/)
  assert.match(html, /✓/)
  assert.match(html, /ภารกิจผ่านแล้ว!/)
  assert.match(html, /โค้ดของคุณผ่านเงื่อนไขความปลอดภัยของข้อนี้แล้ว ลุยภารกิจต่อไปได้เลย/)
})

test('renders the approved generic failure alert without diagnostic details', () => {
  const html = renderToStaticMarkup(React.createElement(MissionRunAlert, {
    outcome: 'failure',
    onDismiss() {},
  }))

  assert.match(html, /mission-run-alert--failure/)
  assert.match(html, /!/)
  assert.match(html, /ภารกิจยังไม่ผ่าน/)
  assert.match(html, /ตรวจผลการรันภารกิจด้านล่าง แล้วแก้เงื่อนไขและลองใหม่อีกครั้ง/)
  assert.doesNotMatch(html, /syntax|boundary|runtime/i)
})

test('defines distinct success and failure alert styling at the top center', () => {
  const css = readFileSync(
    new URL('../src/styles/full-stack-lab.css', import.meta.url),
    'utf8',
  )

  assert.match(css, /\.mission-run-alert\s*\{[^}]*position:\s*fixed/)
  assert.match(css, /\.mission-run-alert\s*\{[^}]*left:\s*50%/)
  assert.match(css, /\.mission-run-alert--success/)
  assert.match(css, /\.mission-run-alert--failure/)
})
