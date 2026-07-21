import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let BattleLog

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: BattleLog } = await server.ssrLoadModule('/src/components/game/BattleLog.jsx'))
})

after(async () => server?.close())

const formatOutput = (value) => JSON.stringify(value)

test('renders Thai empty and running states', () => {
  assert.match(renderToStaticMarkup(React.createElement(BattleLog, { result: null, running: false, formatOutput })), /กดรันภารกิจ/)
  assert.match(renderToStaticMarkup(React.createElement(BattleLog, { result: null, running: true, formatOutput })), /กำลังคอมไพล์/)
})

test('renders Thai failed result details', () => {
  const result = { ok: true, passed: false, results: [{ passed: false, label: 'ตรวจค่าทดสอบ', expected: true, actual: false }] }
  const html = renderToStaticMarkup(React.createElement(BattleLog, { result, running: false, formatOutput }))
  assert.match(html, /ตรวจโค้ดอีกครั้ง/)
  assert.match(html, /ค่าที่ควรได้/)
  assert.match(html, /ค่าที่ได้รับ/)
})

test('renders Thai all-pass state', () => {
  const result = { ok: true, passed: true, results: [{ passed: true, label: 'ตรวจค่าทดสอบ' }] }
  assert.match(renderToStaticMarkup(React.createElement(BattleLog, { result, running: false, formatOutput })), /ผ่านทั้งหมด/)
})
