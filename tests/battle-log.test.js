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

test('shows contract warnings before passing security tests without blocking them', () => {
  const result = {
    ok: true,
    passed: true,
    contractDiagnostics: [{
      id: 'contract-path-0',
      kind: 'unknown-direct',
      expression: 'input.old',
      message: 'ไม่พบ input.old ใน Data Contract',
      availablePaths: ['input.name', 'input.age'],
    }],
    results: [{
      id: 'valid-profile',
      passed: true,
      label: 'ตรวจ Profile',
      expectedBranchId: 'accepted',
    }],
  }
  const html = renderToStaticMarkup(React.createElement(BattleLog, { result, running: false, formatOutput }))

  assert.ok(html.indexOf('Data Contract Check') < html.indexOf('Security Tests'))
  assert.match(html, /ไม่พบ input\.old/)
  assert.match(html, /input\.name/)
  assert.match(html, /Expected branch: accepted/)
  assert.match(html, /ผ่านทั้งหมด/)
})
