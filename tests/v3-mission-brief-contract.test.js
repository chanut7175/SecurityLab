import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let V3MissionBrief

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  })
  ;({ default: V3MissionBrief } = await server.ssrLoadModule(
    '/src/components/labs/V3MissionBrief.jsx',
  ))
})

after(async () => server?.close())

test('shows a beginner the exact data contract, allowlist, and examples', () => {
  const html = renderToStaticMarkup(React.createElement(V3MissionBrief, {
    exercise: {
      id: 'input-validation-4', stage: 'edge-cases', title: 'Partner Portal',
      story: 'ตรวจ partner', securityDecision: 'ตัดสินใจที่ Backend',
      threat: 'Validation bypass', protectedAsset: 'ข้อมูลจำลอง', rules: [],
      learnerContract: {
        functionSignature: 'function validatePartner(input)',
        returnShape: '{ allowed: boolean, status: number, reason: string }',
        inputs: [{ path: 'input.partnerId', type: 'string', required: true, description: 'รหัส Partner' }],
        normalization: ['ใช้ trim() ก่อนตรวจ'],
        rules: ['partnerId อนุญาตเฉพาะ partner-a และ partner-b'],
        acceptedExample: { partnerId: 'partner-a', seatCount: 1 },
        rejectedExample: { partnerId: 'partner-root', seatCount: 1 },
      },
    },
  }))

  assert.match(html, /สัญญาข้อมูลที่ต้องทำ/)
  assert.match(html, /function validatePartner\(input\)/)
  assert.match(html, /partner-a และ partner-b/)
  assert.match(html, /ตัวอย่างที่ต้องยอมรับ/)
  assert.match(html, /ตัวอย่างที่ต้องปฏิเสธ/)
})
