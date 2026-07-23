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
  progressionLevel: 'supported',
  starterCode: `const comment = response.comment // TODO(comment-source): อ่าน comment
const sink = 'innerHTML' // TODO(comment-sink): เลือก safe sink`,
  editableRegions: [
    {
      id: 'comment-source',
      securityRole: 'อ่าน Comment ที่ยังไม่น่าเชื่อถือ',
      requiredPaths: ['response.comment'],
    },
    {
      id: 'comment-sink',
      securityRole: 'แสดง Comment เป็นข้อความ ไม่ใช่ HTML',
      requiredPaths: ['response.comment'],
    },
  ],
}

const nextChallenge = {
  id: '2-1',
  title: 'Generic Login Response',
  objective: 'ใช้ข้อความล้มเหลวแบบเดียวกัน',
  concept: 'Generic authentication response',
  progressionLevel: 'guided',
  starterCode: 'const message = status // TODO(login-message): hide account state',
  editableRegions: [{
    id: 'login-message',
    securityRole: 'ใช้ข้อความ Login ล้มเหลวแบบเดียวกัน',
    requiredPaths: ['loginResult.status'],
  }],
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
  assert.match(firstHtml, /comment-source|อ่าน Comment/)
  assert.match(nextHtml, /ใช้ข้อความ Login ล้มเหลวแบบเดียวกัน/)
  assert.doesNotMatch(nextHtml, /อ่าน Comment/)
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
  assert.doesNotMatch(html, />สิ่งที่ต้องทำ</)
  assert.doesNotMatch(html, /undefined/)
})

test('renders Objective, every Coach task, then Security Concept in order', () => {
  const html = renderToStaticMarkup(React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  }))

  assert.ok(html.indexOf('เป้าหมาย') < html.indexOf('สิ่งที่ต้องทำ'))
  assert.ok(html.indexOf('สิ่งที่ต้องทำ') < html.indexOf('แนวคิด Security'))
  assert.match(html, /TODO 1/)
  assert.match(html, /TODO 2/)
  assert.equal((html.match(/⚠ ตัวอย่างที่ยังไม่ปลอดภัย/g) ?? []).length, 2)
  assert.match(html, /<ol/)
  assert.match(html, /<pre><code>const comment = response\.comment<\/code><\/pre>/)
  assert.match(html, /response\.comment/)
})

test('does not expose a control that copies or inserts unsafe examples', () => {
  const element = React.createElement(GoalCompanionView, {
    challenge: firstChallenge,
    collapsed: false,
    onClose() {},
    onOpen() {},
  })
  const unsafeControls = findHostElements(element, (node) =>
    ['button', 'a'].includes(node.type)
      && /copy|apply|insert|คัดลอก|นำไปใช้|แทรก/i.test(String(node.props.children)),
  )

  assert.deepEqual(unsafeControls, [])
})
