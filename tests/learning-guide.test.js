import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let viteServer
let LearningGuide

before(async () => {
  viteServer = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: LearningGuide } = await viteServer.ssrLoadModule('/src/components/LearningGuide.jsx'))
})

after(async () => {
  await viteServer?.close()
})

const guide = {
  mode: 'practice',
  beforeYouCode: {
    input: 'รับ value',
    output: 'คืน object',
    example: 'Mira → { ok: true }',
  },
  steps: [{
    title: 'ประกาศตัวแปร',
    instruction: 'สร้างตัวแปร normalized',
    syntax: 'const normalized = ...',
    why: 'ใช้ค่าที่จัดรูปแล้วเพียงค่าเดียว',
    checkpoint: 'normalized เป็น string',
  }],
}

test('renders before-you-code content and every step field', () => {
  const html = renderToStaticMarkup(React.createElement(LearningGuide, { challengeId: '1-2', guide }))
  assert.match(html, /เตรียมตัวก่อนเริ่ม/)
  assert.match(html, /เส้นทางภารกิจ/)
  assert.match(html, /const normalized =/)
  assert.match(html, /ทำไมต้องทำ/)
  assert.match(html, /เช็กตัวเอง/)
})

test('renders a non-blocking warning when guide data is missing', () => {
  const html = renderToStaticMarkup(React.createElement(LearningGuide, { challengeId: 'missing' }))
  assert.match(html, /role="alert"/)
  assert.match(html, /ไกด์ของข้อนี้ยังไม่สมบูรณ์/)
})
