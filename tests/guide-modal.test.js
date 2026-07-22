import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { findHostElements } from './react-elements.js'

let server
let GuideModalView
let GuideLauncherView

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  ;({ GuideModalView } = await server.ssrLoadModule('/src/components/game/GuideModal.jsx'))
  ;({ GuideLauncherView } = await server.ssrLoadModule('/src/components/game/GuideLauncher.jsx'))
})

after(async () => server?.close())

const challenge = { id: '1-1', title: 'Render Safe Text' }
const guide = {
  mode: 'practice',
  beforeYouCode: { input: 'รับ input', output: 'คืน string', example: '<b>Hello</b>' },
  steps: [
    { title: 'อ่าน input', instruction: 'อ่าน parameter', syntax: 'function safe(input)', why: 'รู้จุดรับข้อมูล', checkpoint: 'เห็น input' },
    { title: 'คืนข้อความ', instruction: 'ใช้ String', syntax: 'return String(input)', why: 'ไม่ execute', checkpoint: 'ได้ string' },
  ],
}

test('renders a labelled modal with before-you-code content and the first step open', () => {
  const html = renderToStaticMarkup(React.createElement(GuideModalView, {
    challenge,
    guide,
    expandedStepIds: new Set(['guide-step-0']),
    onToggleStep() {},
    onClose() {},
  }))

  assert.match(html, /role="dialog"/)
  assert.match(html, /aria-modal="true"/)
  assert.match(html, /Render Safe Text/)
  assert.match(html, /รับ input/)
  assert.match(html, /คืน string/)
  assert.match(html, /aria-expanded="true"/)
  assert.match(html, /อ่าน parameter/)
  assert.match(html, /aria-expanded="false"/)
  assert.doesNotMatch(html, /ใช้ String/)
})

test('wires close, backdrop, and independent accordion actions', () => {
  const actions = []
  const view = React.createElement(GuideModalView, {
    challenge,
    guide,
    expandedStepIds: new Set(['guide-step-0']),
    onToggleStep: (id) => actions.push(id),
    onClose: () => actions.push('close'),
  })
  const buttons = findHostElements(view, (element) => element.type === 'button')
  buttons.find((button) => button.props['aria-label'] === 'ปิดคู่มือภารกิจ').props.onClick()
  buttons.find((button) => button.props['aria-controls']?.endsWith('guide-step-1-panel')).props.onClick()

  const backdrop = findHostElements(view, (element) => element.props.className === 'guide-modal-backdrop').at(0)
  const marker = {}
  backdrop.props.onClick({ target: marker, currentTarget: marker })
  backdrop.props.onClick({ target: {}, currentTarget: marker })

  assert.deepEqual(actions, ['close', 'guide-step-1', 'close'])
})

test('renders the launcher closed and provides a missing-guide warning', () => {
  const closed = renderToStaticMarkup(React.createElement(GuideLauncherView, {
    challenge,
    guide,
    open: false,
    expandedStepIds: new Set(['guide-step-0']),
    onOpen() {},
    onClose() {},
    onToggleStep() {},
  }))
  const missing = renderToStaticMarkup(React.createElement(GuideModalView, {
    challenge,
    expandedStepIds: new Set(),
    onToggleStep() {},
    onClose() {},
  }))

  assert.match(closed, /เปิดคู่มือภารกิจ/)
  assert.doesNotMatch(closed, /role="dialog"/)
  assert.match(missing, /role="alert"/)
  assert.match(missing, /ไกด์ของข้อนี้ยังไม่สมบูรณ์/)
  assert.doesNotMatch(missing, /guide-accordion-trigger/)
})
