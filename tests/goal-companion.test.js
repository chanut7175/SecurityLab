import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { findHostElements } from './react-elements.js'

let server
let GoalCompanion
let GoalCompanionView

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  ;({ default: GoalCompanion, GoalCompanionView } = await server.ssrLoadModule('/src/components/game/GoalCompanion.jsx'))
})

after(async () => server?.close())

const firstChallenge = {
  id: '1-1',
  title: 'Render Safe Text',
  objective: 'คืนข้อความโดยไม่ execute HTML',
  concept: 'Treat input as data',
}

const nextChallenge = {
  id: '2-1',
  title: 'Generic Login Response',
  objective: 'ใช้ข้อความล้มเหลวแบบเดียวกัน',
  concept: 'Generic authentication response',
}

function createStorage(value) {
  return {
    getItem() {
      return value
    },
    setItem() {},
  }
}

test('renders the current mission title, objective, concept, and existing mascot', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanion, {
    challenge: firstChallenge,
    storage: createStorage('false'),
  }))

  assert.match(html, /ภารกิจปัจจุบัน/)
  assert.match(html, /Render Safe Text/)
  assert.match(html, /คืนข้อความโดยไม่ execute HTML/)
  assert.match(html, /Treat input as data/)
  assert.match(html, /ava\.png/)
  assert.match(html, /aria-label="ปิดผู้ช่วยเป้าหมาย"/)
})

test('initializes collapsed from storage and leaves a labeled mascot button', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanion, {
    challenge: firstChallenge,
    storage: createStorage('true'),
  }))

  assert.match(html, /goal-companion--collapsed/)
  assert.match(html, /aria-label="เปิดผู้ช่วยเป้าหมาย"/)
  assert.match(html, /ava\.png/)
  assert.doesNotMatch(html, /คืนข้อความโดยไม่ execute HTML/)
})

test('preloads resting and hover avatar artwork in expanded and collapsed states', () => {
  const expandedHtml = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))
  const collapsedHtml = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: true,
    onClose() {},
    onOpen() {},
  }))

  for (const html of [expandedHtml, collapsedHtml]) {
    assert.match(html, /goal-companion-avatar-artwork/)
    assert.match(html, /goal-companion-avatar-image--rest/)
    assert.match(html, /goal-companion-avatar-image--hover/)
    assert.match(html, /ava\.png/)
    assert.match(html, /avahover\.png/)
  }
})

test('wires native buttons to close and reopen the companion', () => {
  const actions = []
  const expanded = React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose: () => actions.push('close'),
    onOpen: () => actions.push('open'),
  })
  const closeButton = findHostElements(expanded, (element) =>
    element.type === 'button' && element.props['aria-label'] === 'ปิดผู้ช่วยเป้าหมาย',
  ).at(0)
  closeButton.props.onClick()

  const collapsed = React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: true,
    onClose: () => actions.push('close'),
    onOpen: () => actions.push('open'),
  })
  const openButton = findHostElements(collapsed, (element) =>
    element.type === 'button' && element.props['aria-label'] === 'เปิดผู้ช่วยเป้าหมาย',
  ).at(0)
  openButton.props.onClick()

  assert.deepEqual(actions, ['close', 'open'])
})

test('renders newly supplied challenge content without retaining the old mission', () => {
  const firstHtml = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))
  const nextHtml = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: nextChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))

  assert.match(firstHtml, /Render Safe Text/)
  assert.match(nextHtml, /Generic Login Response/)
  assert.match(nextHtml, /Generic authentication response/)
  assert.doesNotMatch(nextHtml, /Render Safe Text/)
})

test('omits missing mission sections instead of rendering empty labels', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: { id: 'missing', title: 'Minimal mission' },
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))

  assert.match(html, /Minimal mission/)
  assert.doesNotMatch(html, />เป้าหมาย</)
  assert.doesNotMatch(html, />แนวคิด Security</)
  assert.doesNotMatch(html, /undefined/)
})
