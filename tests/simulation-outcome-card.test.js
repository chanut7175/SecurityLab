import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let SimulationOutcomeCard

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: SimulationOutcomeCard } = await server.ssrLoadModule(
    '/src/components/labs/SimulationOutcomeCard.jsx',
  ))
})

after(async () => server?.close())

test('shows a green result when a required denial succeeds', () => {
  const html = renderToStaticMarkup(React.createElement(SimulationOutcomeCard, {
    outcome: {
      kind: 'denied-pass',
      request: { input: 'attack' },
      requirement: 'ต้องปฏิเสธ attack',
      databaseChanges: [],
    },
  }))
  assert.match(html, /✓ ป้องกันสำเร็จ/)
  assert.match(html, /simulation-outcome-card--success/)
  assert.match(html, /ต้องปฏิเสธ attack/)
})

test('shows a red result when an attack was accepted', () => {
  const html = renderToStaticMarkup(React.createElement(SimulationOutcomeCard, {
    outcome: {
      kind: 'denied-fail',
      request: { input: 'attack' },
      requirement: 'ต้องปฏิเสธ attack',
      databaseChanges: [],
    },
  }))
  assert.match(html, /✕ ไม่ผ่าน — ระบบยอมรับคำขอที่ควรปฏิเสธ/)
  assert.match(html, /simulation-outcome-card--danger/)
})
