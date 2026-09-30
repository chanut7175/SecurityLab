import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let LabLearningSupport

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: LabLearningSupport } = await server.ssrLoadModule(
    '/src/components/labs/LabLearningSupport.jsx',
  ))
})

after(async () => server?.close())

const exercise = {
  guidance: {
    hints: ['Hint one', 'Hint two'],
    strategy: 'Use trusted server data.',
    solutionExplanation: 'The server makes the decision.',
  },
  files: {
    frontend: { editable: false },
    backend: { editable: true },
  },
  officialSolution: { frontend: 'front solution', backend: 'back solution' },
}

test('reveals only the requested number of hints', () => {
  const html = renderToStaticMarkup(React.createElement(LabLearningSupport, {
    exercise,
    guidanceState: { revealedHints: 1, solutionOpen: false, applyPending: false },
    onRevealHint() {},
    onToggleSolution() {},
    onRequestApply() {},
    onConfirmApply() {},
    onCancelApply() {},
  }))
  assert.match(html, /Hint one/)
  assert.doesNotMatch(html, /Hint two/)
  assert.match(html, /เปิดคำใบ้/)
  assert.doesNotMatch(html, /back solution/)
})

test('solution reveal is read-only and apply requires a second confirmation control', () => {
  const html = renderToStaticMarkup(React.createElement(LabLearningSupport, {
    exercise,
    guidanceState: { revealedHints: 2, solutionOpen: true, applyPending: true },
    onRevealHint() {},
    onToggleSolution() {},
    onRequestApply() {},
    onConfirmApply() {},
    onCancelApply() {},
  }))
  assert.match(html, /back solution/)
  assert.match(html, /ยืนยันใช้เฉลย/)
  assert.match(html, /ยกเลิก/)
  assert.match(html, /The server makes the decision/)
})
