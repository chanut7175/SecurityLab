import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const responsive = readFileSync(new URL('../src/styles/pixel-responsive.css', import.meta.url), 'utf8')

test('reserves scrollbar width so the mobile companion stays inside the client viewport', () => {
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion\s*\{[^}]*width:\s*min\(390px,\s*calc\(100vw\s*-\s*48px\)\)/,
  )
})
