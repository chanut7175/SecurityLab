import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let FullStackEditor

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  })
  ;({ default: FullStackEditor } = await server.ssrLoadModule(
    '/src/components/labs/FullStackEditor.jsx',
  ))
})

after(async () => server?.close())

test('always renders Frontend and Backend tabs with editability labels', () => {
  const exercise = {
    files: {
      frontend: { editable: false },
      backend: { editable: true },
    },
  }
  const html = renderToStaticMarkup(React.createElement(FullStackEditor, {
    exercise,
    sources: { frontend: 'front', backend: 'back' },
    activeLayer: 'backend',
    onLayerChange() {},
    onSourceChange() {},
  }))
  assert.match(html, /role="tablist"/)
  assert.match(html, /Frontend/)
  assert.match(html, /Backend/)
  assert.match(html, /อ่านอย่างเดียว/)
  assert.match(html, /แก้โค้ดฝั่งนี้/)
  assert.match(html, /aria-selected="true"/)
})
