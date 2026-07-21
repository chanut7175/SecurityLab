import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { createProgressModel } from '../src/progress.js'

let server
let GameShell

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  ;({ default: GameShell } = await server.ssrLoadModule('/src/components/game/GameShell.jsx'))
})

after(async () => server?.close())

test('renders the pixel game navigation, status, theme control, and content', () => {
  const html = renderToStaticMarkup(React.createElement(GameShell, {
    view: 'map',
    setView() {},
    progress: createProgressModel([]),
    theme: 'light',
    onToggleTheme() {},
  }, React.createElement('p', null, 'Game stage')))
  assert.match(html, /SECURE QUEST/)
  assert.match(html, /เมนูภารกิจ/)
  assert.match(html, /แผนที่โลก/)
  assert.match(html, /Lab ปัจจุบัน/)
  assert.match(html, /Final Boss/)
  assert.match(html, /เปลี่ยนเป็นโหมดกลางคืน/)
  assert.match(html, /Byte Guardian/)
  assert.match(html, /Game stage/)
})
