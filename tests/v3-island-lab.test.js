import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

import { curriculumV3 } from '../src/data/curriculum-v3/index.js'
import { v3Islands } from '../src/data/curriculum-v3/island-course.js'
import { createV3Progress } from '../src/progress-v3.js'

let server
let V3IslandLab

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: V3IslandLab } = await server.ssrLoadModule('/src/components/labs/V3IslandLab.jsx'))
})

after(async () => server?.close())

test('renders five concepts for the selected island before opening a workspace', () => {
  const html = renderToStaticMarkup(React.createElement(V3IslandLab, {
    island: v3Islands[1],
    progress: createV3Progress(curriculumV3),
    onOpenConcept() {},
    onSecureComplete() {},
  }))

  assert.match(html, /เลือกหัวข้อฝึกในเกาะ Authentication/)
  assert.match(html, /Password Hashing/)
  assert.match(html, /Rate Limiting/)
  assert.equal((html.match(/0 \/ 5/g) ?? []).length, 5)
})

test('opens a concept workspace inside the island and returns to its concept list', () => {
  const html = renderToStaticMarkup(React.createElement(V3IslandLab, {
    island: v3Islands[1],
    progress: createV3Progress(curriculumV3),
    selectedConceptId: 'rate-limiting',
    onOpenConcept() {},
    onCloseConcept() {},
    onSecureComplete() {},
  }))

  assert.match(html, /Rate Limiting/)
  assert.match(html, /← กลับรายการหัวข้อในเกาะ/)
  assert.match(html, /1 \/ 5/)
  assert.match(html, /ตัวอย่าง/)
})
