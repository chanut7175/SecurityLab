import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let DataContractSheetView

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  ;({ DataContractSheetView } = await server.ssrLoadModule('/src/components/game/DataContractSheet.jsx'))
})

after(async () => server?.close())

const model = {
  schemaVersion: 1,
  signature: 'policy(request)',
  parameters: [],
  availableFields: [{
    path: 'request.origin',
    type: 'string',
    source: 'Origin header',
    required: true,
    example: 'https://learn.example',
    description: 'Origin ที่ Browser ส่งมา',
    usedByEdits: ['origin-source'],
    highlighted: true,
    highlightReason: 'ใช้ตรวจ CORS allowlist',
  }],
  examples: [],
  returns: { type: 'object', displayShape: '{ allowed }', fields: [{ path: 'result.allowed', type: 'boolean' }] },
  branches: [{ id: 'allowed', when: 'Origin อยู่ใน allowlist', displayShape: '{ allowed: true }' }],
  knownVulnerableBehaviors: [{ id: 'reflects-origin', when: 'Starter สะท้อน Origin', expectedBranchId: 'denied' }],
}

test('renders a labelled modal sheet with full contract data and close control', () => {
  const html = renderToStaticMarkup(React.createElement(DataContractSheetView, {
    challengeId: 'config-5-cors',
    model,
    onClose() {},
    dialogRef: { current: null },
    closeButtonRef: { current: null },
  }))

  assert.match(html, /role="dialog"/)
  assert.match(html, /aria-modal="true"/)
  assert.match(html, /Data Contract/)
  assert.match(html, /request\.origin/)
  assert.match(html, /aria-label="ปิด Data Contract"/)
})

test('implements portal, Escape, focus trap, cleanup, and trigger restoration', () => {
  const source = readFileSync(new URL('../src/components/game/DataContractSheet.jsx', import.meta.url), 'utf8')

  assert.match(source, /createPortal/)
  assert.match(source, /event\.key === 'Escape'/)
  assert.match(source, /trapDialogFocus\(event, dialogRef\.current\)/)
  assert.match(source, /lockDialogEnvironment\(document\)/)
  assert.match(source, /restoreDialogFocus\(triggerRef\)/)
  assert.match(source, /\[challengeId, onClose, triggerRef\]/)
})
