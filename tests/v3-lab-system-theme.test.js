import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let FullStackEditor
let FullStackLabWorkspace
let GoalCompanionView

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  })
  ;({ default: FullStackEditor } = await server.ssrLoadModule(
    '/src/components/labs/FullStackEditor.jsx',
  ))
  ;({ default: FullStackLabWorkspace } = await server.ssrLoadModule(
    '/src/components/labs/FullStackLabWorkspace.jsx',
  ))
  ;({ GoalCompanionView } = await server.ssrLoadModule(
    '/src/components/game/GoalCompanion.jsx',
  ))
})

after(async () => server?.close())

const exercise = {
  id: 'input-validation-profile-api',
  stage: 'guided-copy',
  title: 'Input Validation - Profile API',
  story: 'ตรวจคำขอแก้ไขโปรไฟล์ก่อนบันทึกลงฐานข้อมูลจำลอง',
  threat: 'Malformed input and validation bypass',
  protectedAsset: 'ข้อมูลโปรไฟล์จำลอง',
  securityDecision: 'รับชื่อยาวอย่างน้อย 2 ตัวอักษรและอายุจำนวนเต็มตั้งแต่ 13 ปี',
  rules: [
    'name ต้องเป็นข้อความและยาวอย่างน้อย 2 ตัวอักษร',
    'age ต้องเป็นจำนวนเต็มและมีค่าตั้งแต่ 13 ขึ้นไป',
  ],
  guidance: {
    hints: ['ตรวจชนิดข้อมูลก่อน', 'ตรวจช่วงค่าหลังแปลงข้อมูล'],
    strategy: 'ตรวจชนิดและช่วงค่าที่ Backend',
    solutionExplanation: 'Backend ต้องเป็นผู้ตัดสินใจรับหรือปฏิเสธคำขอ',
  },
  files: {
    frontend: { source: 'function submitProfile() {}', editable: false },
    backend: { source: 'function validateInput() {}', editable: true },
  },
  officialSolution: {
    frontend: 'function submitProfile() {}',
    backend: 'function validateInput() { return true }',
  },
  mockDatabase: { seed: { profiles: [] } },
  simulation: {
    adapter: 'declarative',
    previewFamily: 'form-database',
    scenario: {
      previewTitle: 'Profile API',
      request: { name: 'Mock Learner', age: 20 },
    },
    actions: [
      { id: 'ALLOW', label: 'ทดสอบคำขอที่ถูกต้อง' },
      { id: 'DENY', label: 'ทดสอบคำขอที่ต้องปฏิเสธ' },
    ],
  },
}

const runtime = {
  async compile() {
    return { accepted: true, secure: true, buildId: 'build-1' }
  },
  async dispatch() {
    return { ok: true, output: { allowed: true } }
  },
  dispose() {},
}

test('shows a Thai mission brief and the existing Avatar for the current V3 exercise', () => {
  const html = renderToStaticMarkup(React.createElement(FullStackLabWorkspace, {
    exercise,
    runtime,
  }))

  assert.match(html, /สถานการณ์จำลอง/)
  assert.match(html, /เป้าหมายภารกิจ/)
  assert.match(html, /ภัยที่กำลังป้องกัน/)
  assert.match(html, /สิ่งที่ต้องปกป้อง/)
  assert.match(html, /เงื่อนไขที่ต้องผ่าน/)
  assert.match(html, /รับชื่อยาวอย่างน้อย 2 ตัวอักษร/)
  assert.match(html, /goal-companion/)
  assert.match(html, /ava\.png/)
})

test('puts run and expand controls in the Full-stack Editor command bar', () => {
  const html = renderToStaticMarkup(React.createElement(FullStackEditor, {
    exercise,
    sources: { frontend: 'front', backend: 'back' },
    activeLayer: 'backend',
    onLayerChange() {},
    onSourceChange() {},
    onRun() {},
    onResetCode() {},
    running: false,
  }))

  assert.match(html, /⚡ รันภารกิจ/)
  assert.match(html, /⛶ ขยาย Editor/)
  assert.match(html, /aria-expanded="false"/)
  assert.match(html, /full-stack-editor__commands/)
})

test('puts code reset directly beneath the Editor without rendering a full-exercise reset', () => {
  const editorHtml = renderToStaticMarkup(React.createElement(FullStackEditor, {
    exercise,
    sources: { frontend: 'front', backend: 'back' },
    activeLayer: 'backend',
    onLayerChange() {},
    onSourceChange() {},
    onRun() {},
    onResetCode() {},
  }))
  const workspaceHtml = renderToStaticMarkup(React.createElement(FullStackLabWorkspace, {
    exercise,
    runtime,
  }))

  assert.match(editorHtml, /full-stack-editor__reset[\s\S]*รีเซ็ตโค้ด/)
  assert.doesNotMatch(workspaceHtml, /full-stack-lab-resets|รีเซ็ตทั้งข้อ/)
})

test('shows the approved Thai simulator, learning support, and reset labels', () => {
  const html = renderToStaticMarkup(React.createElement(FullStackLabWorkspace, {
    exercise,
    runtime,
  }))

  assert.match(html, /ทดสอบคำขอที่ถูกต้อง/)
  assert.match(html, /ทดสอบคำขอที่ต้องปฏิเสธ/)
  assert.match(html, /รีเซ็ตสถานการณ์/)
  assert.match(html, /เปิดคำใบ้/)
  assert.match(html, /เปิดเฉลย/)
  assert.match(html, /รีเซ็ตโค้ด/)
  assert.doesNotMatch(html, /รีเซ็ตทั้งข้อ/)
  assert.doesNotMatch(html, /Compile &amp; Apply|Reset Simulation|Reset Code|Reset All in Exercise|Reveal next hint|View solution/)
})

test('lets the Avatar explain the V3 scenario and pass conditions', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: {
      id: exercise.id,
      title: exercise.title,
      scenario: exercise.story,
      objective: exercise.securityDecision,
      concept: exercise.threat,
      rules: exercise.rules,
    },
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))

  assert.match(html, /สถานการณ์/)
  assert.match(html, /เงื่อนไขที่ต้องผ่าน/)
  assert.match(html, /name ต้องเป็นข้อความ/)
})

test('defines themed Pixel buttons and a bounded expanded Editor overlay', () => {
  const css = readFileSync(
    new URL('../src/styles/full-stack-lab.css', import.meta.url),
    'utf8',
  )

  assert.match(css, /\.lab-button--run/)
  assert.match(css, /\.lab-button--action/)
  assert.match(css, /\.lab-button--hint/)
  assert.match(css, /\.lab-button--solution/)
  assert.match(css, /\.full-stack-editor--expanded\s*\{[^}]*position:\s*fixed/)
  assert.match(css, /\.full-stack-editor__commands\s*\{[^}]*flex-wrap:\s*wrap/)
  assert.match(css, /\.full-stack-editor__commands button\s*\{[^}]*min-height:\s*44px/)
})
