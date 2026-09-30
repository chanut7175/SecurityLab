import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let SimulationPreview

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: SimulationPreview } = await server.ssrLoadModule(
    '/src/components/labs/SimulationPreview.jsx',
  ))
})

after(async () => server?.close())

const familyLabels = {
  'form-database': 'Form + Mock Database',
  'request-query': 'Request + Query Inspector',
  'rendered-content': 'Browser Rendering',
  'access-console': 'Trusted Identity + Protected Resource',
  'session-console': 'Session State',
  'delivery-console': 'Response Headers',
}

function exerciseFor(previewFamily) {
  return {
    id: `preview-${previewFamily}`,
    title: 'Preview Exercise',
    simulation: {
      previewFamily,
      scenario: {
        previewTitle: 'Safe Preview',
        renderedText: '<img src=x onerror=alert(1)>',
        trustedIdentity: { id: 'server-user', role: 'member' },
        request: { email: 'learner@example.test' },
        query: { text: 'SELECT * FROM users WHERE email = ?', values: ['learner@example.test'] },
        responseHeaders: { 'Strict-Transport-Security': 'max-age=31536000' },
      },
      actions: [{ id: 'SUBMIT', label: 'Submit safely' }],
      supportedActions: ['SUBMIT'],
    },
  }
}

const state = {
  now: 1000,
  mockDatabase: { records: [{ id: 'record-1', safe: true }] },
}

test('renders every declared preview family with actions and mock state', () => {
  for (const [family, label] of Object.entries(familyLabels)) {
    const html = renderToStaticMarkup(React.createElement(SimulationPreview, {
      exercise: exerciseFor(family),
      state,
      disabled: false,
      onAction() {},
      onAdvanceTime() {},
      onReset() {},
    }))
    assert.match(html, new RegExp(label.replace(/[+]/g, '\\+')))
    assert.match(html, /Submit safely/)
    assert.match(html, /Mock Database/)
  }
})

test('renders hostile-looking content as escaped text without an HTML sink', () => {
  const html = renderToStaticMarkup(React.createElement(SimulationPreview, {
    exercise: exerciseFor('rendered-content'),
    state,
    disabled: false,
    onAction() {},
    onAdvanceTime() {},
    onReset() {},
  }))
  const source = readFileSync(
    new URL('../src/components/labs/SimulationPreview.jsx', import.meta.url),
    'utf8',
  )
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/)
  assert.doesNotMatch(source, /dangerouslySetInnerHTML/)
})

test('renders the inline Result Card from the latest simulator outcome', () => {
  const html = renderToStaticMarkup(React.createElement(SimulationPreview, {
    exercise: exerciseFor('form-database'),
    state: {
      ...state,
      lastOutcome: {
        kind: 'denied-fail',
        expectedAllowed: false,
        actualAllowed: true,
        request: { payload: 'attack' },
        requirement: 'ต้องปฏิเสธคำขอนี้',
        databaseChanges: [],
      },
    },
    disabled: false,
    onAction() {},
    onAdvanceTime() {},
    onReset() {},
  }))
  assert.match(html, /ระบบยอมรับคำขอที่ควรปฏิเสธ/)
  assert.match(html, /simulation-outcome-card--danger/)
})

test('fails closed for an unknown preview family', () => {
  assert.throws(() => renderToStaticMarkup(React.createElement(SimulationPreview, {
    exercise: exerciseFor('unknown-preview'),
    state,
    disabled: false,
    onAction() {},
    onAdvanceTime() {},
    onReset() {},
  })), /Unknown simulation preview family/)
})
