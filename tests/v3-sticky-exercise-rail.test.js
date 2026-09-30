import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let V3ConceptPage

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  })
  ;({ default: V3ConceptPage } = await server.ssrLoadModule(
    '/src/components/labs/V3ConceptPage.jsx',
  ))
})

after(async () => server?.close())

const baseExercise = {
  stage: 'guided-copy',
  title: 'ตัวอย่างฝึก',
  story: 'สถานการณ์จำลอง',
  threat: 'ความเสี่ยงจำลอง',
  protectedAsset: 'ข้อมูลจำลอง',
  securityDecision: 'ตัดสินใจอย่างปลอดภัย',
  rules: ['ตรวจข้อมูลที่ Backend'],
  guidance: { hints: [], strategy: 'ตรวจที่ Backend', solutionExplanation: 'ตัวอย่าง' },
  files: {
    frontend: { source: 'function submit() {}', editable: false },
    backend: { source: 'function check() { return true }', editable: true },
  },
  officialSolution: {
    frontend: 'function submit() {}',
    backend: 'function check() { return true }',
  },
  mockDatabase: { seed: { records: [] } },
  simulation: {
    adapter: 'declarative',
    previewFamily: 'form-database',
    scenario: { previewTitle: 'ตัวอย่าง', request: {} },
    actions: [],
  },
}

test('renders a state-sharing compact exercise rail for desktop shortcut navigation', () => {
  const concept = {
    id: 'input-validation',
    title: 'Input Validation',
    chapterId: 'untrusted-input',
    exercises: Array.from({ length: 5 }, (_, index) => ({
      ...baseExercise,
      id: `input-validation-${index + 1}`,
      stage: ['worked-example', 'guided-copy', 'reduced-guidance', 'edge-cases', 'independent-adaptation'][index],
      title: `โจทย์ ${index + 1}`,
    })),
  }
  const html = renderToStaticMarkup(React.createElement(V3ConceptPage, {
    concept,
    progress: { completed: new Set(['input-validation-1']) },
    onBack() {},
    onSecureComplete() {},
  }))

  assert.match(html, /class="v3-exercise-rail"/)
  assert.match(html, /เลือกแบบฝึกหัดแบบลัด Input Validation/)
  assert.match(html, /v3-exercise-rail[\s\S]*aria-current="step"/)
  assert.match(html, /v3-exercise-rail[\s\S]*is-complete/)
  assert.match(html, /v3-exercise-status[\s\S]*✓[\s\S]*ผ่านแล้ว/)
})

test('styles the exercise rail as a desktop-only fixed shortcut', () => {
  const css = readFileSync(
    new URL('../src/styles/full-stack-lab.css', import.meta.url),
    'utf8',
  )

  assert.match(css, /\.v3-exercise-rail\s*\{[^}]*position:\s*fixed/)
  assert.match(css, /\.v3-exercise-rail\s*\{[^}]*width:\s*150px/)
  assert.match(css, /\.v3-exercise-rail\.is-visible\s*\{[^}]*opacity:\s*1/)
  assert.match(css, /\.v3-exercise-rail button\s*\{[^}]*border-radius:\s*8px/)
  assert.match(css, /\.v3-exercise-status span\s*\{[^}]*border-radius:\s*50%/)
  assert.match(css, /@media \(max-width: 1500px\)[\s\S]*\.v3-exercise-rail\s*\{[^}]*display:\s*none/)
})
