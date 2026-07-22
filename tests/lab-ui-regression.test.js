import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

import { labs } from '../src/data/course.js'

const labCss = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
let server
let QuestHeader

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  })
  ;({ default: QuestHeader } = await server.ssrLoadModule('/src/components/game/QuestHeader.jsx'))
})

after(async () => server?.close())

test('marks exactly one selected Lab exercise as the current step', () => {
  const lab = labs[0]
  const html = renderToStaticMarkup(React.createElement(QuestHeader, {
    lab,
    exerciseIndex: 1,
    completed: new Set([lab.exercises[1].id]),
    selectExercise: () => {},
    onBack: () => {},
  }))

  assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1)
  assert.match(html, /class="active"[^>]*aria-current="step"/)
})

test('uses semantic theme tokens for a visible selected exercise', () => {
  assert.match(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*background:\s*var\(--pixel-accent\)/)
  assert.match(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*color:\s*var\(--pixel-on-bright\)/)
  assert.match(labCss, /\.exercise-stepper button:focus-visible\s*\{[^}]*outline:/)
  assert.doesNotMatch(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*var\(--lab-color\)/)
})

test('stacks learning tools at stable full width and contains long solution code', () => {
  assert.match(labCss, /\.learning-tools\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/)
  assert.match(labCss, /\.learning-tools\s*>\s*\*\s*\{[^}]*min-width:\s*0/)
  assert.match(labCss, /\.solution-code\s*\{[^}]*max-width:\s*100%/)
  assert.match(labCss, /\.solution-code pre\s*\{[^}]*max-width:\s*100%[^}]*overflow-x:\s*auto/)
})
