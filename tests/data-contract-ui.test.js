import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let DataContractPanel
let AvailableDataDock

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ default: DataContractPanel } = await server.ssrLoadModule('/src/components/game/DataContractPanel.jsx'))
  ;({ default: AvailableDataDock } = await server.ssrLoadModule('/src/components/game/AvailableDataDock.jsx'))
})

after(async () => server?.close())

const model = {
  schemaVersion: 1,
  signature: 'validateProfileRequest(input)',
  parameters: [{ name: 'input', type: 'object', source: 'JSON request body', fields: [] }],
  availableFields: [
    {
      path: 'input.name',
      type: 'string',
      source: 'JSON request body',
      required: true,
      example: '  Nut  ',
      description: 'ชื่อจาก Profile form',
      usedByEdits: [],
      highlighted: false,
    },
    {
      path: 'input.age',
      type: 'string | number',
      source: 'JSON request body',
      required: true,
      example: '18',
      description: 'อายุจาก request',
      usedByEdits: ['profile-validity'],
      highlighted: true,
      highlightReason: 'ใช้รวมผลตรวจชื่อและอายุ',
    },
  ],
  examples: [{
    label: 'ข้อมูลถูกต้อง',
    args: [{ name: '  Nut  ', age: '18' }],
    output: { ok: true, value: { name: 'Nut', age: 18 } },
  }],
  returns: {
    type: 'object',
    displayShape: '{ ok, value: { name, age } }',
    fields: [
      { path: 'result.ok', type: 'boolean' },
      { path: 'result.value.age', type: 'number' },
    ],
  },
  branches: [{
    id: 'accepted',
    when: 'ชื่อและอายุผ่านทุกกฎ',
    displayShape: '{ ok: true }',
    safety: 'safe',
    expected: { 'result.ok': true },
  }],
  knownVulnerableBehaviors: [{
    id: 'accepts-invalid-profile',
    when: 'Starter ยอมรับข้อมูลผิดกฎ',
    expectedBranchId: 'rejected',
  }],
}

test('full panel renders all learner-facing contract groups from the view model', () => {
  const html = renderToStaticMarkup(React.createElement(DataContractPanel, { model }))

  assert.match(html, /Data Contract/)
  assert.match(html, /validateProfileRequest\(input\)/)
  assert.match(html, /input\.name/)
  assert.match(html, /input\.age/)
  assert.match(html, /ข้อมูลถูกต้อง/)
  assert.match(html, /result\.value\.age/)
  assert.match(html, /ผลลัพธ์ที่ปลอดภัย/)
  assert.match(html, /พฤติกรรมของ Starter ที่ต้องแก้/)
  assert.match(html, /ใช้ในจุดแก้ profile-validity/)
})

test('desktop dock renders nearby available data and a mobile sheet trigger', () => {
  const html = renderToStaticMarkup(React.createElement(AvailableDataDock, {
    model,
    onOpenMobile() {},
  }))

  assert.match(html, /Available Data/)
  assert.match(html, /input\.age/)
  assert.match(html, /ใช้รวมผลตรวจชื่อและอายุ/)
  assert.match(html, /ดู Data Contract/)
})
