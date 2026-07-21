import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')

test('defines the approved extra-large type scale', () => {
  assert.match(css, /--font-body:\s*18px/)
  assert.match(css, /--font-guide:\s*19px/)
  assert.match(css, /--font-step-title:\s*21px/)
  assert.match(css, /--font-code:\s*17px/)
  assert.match(css, /--font-control:\s*16px/)
  assert.match(css, /--font-meta:\s*14px/)
})

test('provides guide and mobile stacking selectors', () => {
  assert.match(css, /\.learning-guide\s*\{/)
  assert.match(css, /\.guide-step\s*\{/)
  assert.match(css, /@media\(max-width:720px\)/)
  assert.match(css, /\.guide-step\s*\{\s*grid-template-columns:\s*1fr/)
})

test('keeps 19px guide copy from being overridden by the global paragraph rule', () => {
  assert.match(css, /body \.app-shell \.guide-heading p[\s\S]*font-size:\s*var\(--font-guide\)/)
  assert.match(css, /body \.app-shell \.guide-step p[\s\S]*font-size:\s*var\(--font-guide\)/)
})

test('keeps the fixed bottom navigation attached to the mobile viewport', () => {
  assert.match(css, /@media\(max-width:720px\)[\s\S]*\.app-header\s*\{[^}]*backdrop-filter:\s*none/)
})
