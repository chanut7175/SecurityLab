import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { labs } from '../src/data/course.js'
import { createProgressModel } from '../src/progress.js'
import { findHostElements } from './react-elements.js'

let server
let GameShell

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  ;({ default: GameShell } = await server.ssrLoadModule('/src/components/game/GameShell.jsx'))
})

after(async () => server?.close())

const completedLabIds = labs.flatMap((lab) =>
  lab.exercises.map((exercise) => exercise.id),
)

function renderShell({ bossUnlocked = false, progress = createProgressModel({}) } = {}) {
  return renderToStaticMarkup(React.createElement(GameShell, {
    view: 'map',
    setView() {},
    progress,
    bossUnlocked,
    theme: 'light',
    onToggleTheme() {},
  }, React.createElement('p', null, 'Game stage')))
}

function createShellElement({ bossUnlocked = false, setView = () => {} } = {}) {
  return React.createElement(GameShell, {
    view: 'map',
    setView,
    progress: createProgressModel({ completedLabs: bossUnlocked ? completedLabIds : [] }),
    bossUnlocked,
    theme: 'light',
    onToggleTheme() {},
  }, React.createElement('p', null, 'Game stage'))
}

test('renders the pixel game navigation, status, theme control, and content', () => {
  const html = renderShell()
  assert.match(html, /SECURE QUEST/)
  assert.match(html, /เมนูภารกิจ/)
  assert.match(html, /แผนที่โลก/)
  assert.match(html, /เกาะปัจจุบัน/)
  assert.match(html, /Final Boss/)
  assert.match(html, /เปลี่ยนเป็นโหมดกลางคืน/)
  assert.match(html, /Byte Guardian/)
  assert.match(html, /Game stage/)
})

test('visibly and accessibly disables the Final Boss sidebar entry while locked', () => {
  const html = renderShell()
  assert.match(html, /aria-label="Final Boss ล็อกอยู่"/)
  assert.match(html, /aria-disabled="true"/)
  assert.match(html, /disabled=""/)
  assert.ok(html.includes('Final Boss</span><small>ล็อกอยู่</small>'))
})

test('enables the Final Boss sidebar entry after all 25 Lab exercises', () => {
  const html = renderShell({
    bossUnlocked: true,
    progress: createProgressModel({ completedLabs: completedLabIds }),
  })
  assert.match(html, /aria-label="Final Boss"/)
  assert.doesNotMatch(html, /Final Boss ล็อกอยู่/)
  assert.doesNotMatch(html, /disabled=""/)
})

test('sidebar Final Boss callback blocks locked entry and navigates when unlocked', () => {
  const requestedViews = []
  const lockedButton = findHostElements(
    createShellElement({ setView: (view) => requestedViews.push(view) }),
    (element) => element.props['aria-label'] === 'Final Boss ล็อกอยู่',
  ).at(0)

  assert.ok(lockedButton)
  assert.equal(lockedButton.props.disabled, true)
  lockedButton.props.onClick()
  assert.deepEqual(requestedViews, [])

  const unlockedButton = findHostElements(
    createShellElement({ bossUnlocked: true, setView: (view) => requestedViews.push(view) }),
    (element) => element.props['aria-label'] === 'Final Boss',
  ).at(0)

  assert.ok(unlockedButton)
  assert.equal(unlockedButton.props.disabled, false)
  unlockedButton.props.onClick()
  assert.deepEqual(requestedViews, ['project'])
})
