import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let LabChecks

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  })
  ;({ default: LabChecks } = await server.ssrLoadModule(
    '/src/components/labs/LabChecks.jsx',
  ))
})

after(async () => server?.close())

test('renders four compile stages and an interactive insecure status', () => {
  const compileResult = {
    accepted: true,
    behaviorResults: [{ id: 'behavior', label: 'ทำงานได้', passed: true }],
    securityResults: [{ id: 'security', label: 'ยังไม่ล็อก', passed: false }],
  }
  const html = renderToStaticMarkup(React.createElement(LabChecks, {
    compileResult,
    buildStatus: 'insecure',
  }))
  assert.match(html, /1\. ตรวจไวยากรณ์โค้ด/)
  assert.match(html, /2\. ตรวจการรันโค้ด/)
  assert.match(html, /3\. ทดสอบกรณีที่ต้องอนุญาต/)
  assert.match(html, /4\. ทดสอบกรณีที่ต้องปฏิเสธ/)
  assert.match(html, /ทดลองได้ แต่ยังไม่ปลอดภัย/)
})

test('does not present a stale secure badge after the current compile is rejected', () => {
  const html = renderToStaticMarkup(React.createElement(LabChecks, {
    compileResult: {
      accepted: false,
      errorKind: 'syntax',
      error: "Unexpected token ')'",
    },
    buildStatus: 'secure',
  }))

  assert.doesNotMatch(html, /Build .* Security Policy/)
  assert.match(
    html,
    /Compile .* Build .* Compile/,
  )
})
