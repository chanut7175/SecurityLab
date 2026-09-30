import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = [
  '../src/styles.css',
  '../src/styles/pixel-tokens.css',
  '../src/styles/pixel-lab.css',
  '../src/styles/pixel-responsive.css',
].map((path) => readFileSync(new URL(path, import.meta.url), 'utf8')).join('\n')
const labCss = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
const mapCss = readFileSync(new URL('../src/styles/pixel-map.css', import.meta.url), 'utf8')
const tokenCss = readFileSync(new URL('../src/styles/pixel-tokens.css', import.meta.url), 'utf8')
const fullStackCss = readFileSync(new URL('../src/styles/full-stack-lab.css', import.meta.url), 'utf8')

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

test('reasserts readable semantic type and Night colors after the legacy cascade', () => {
  assert.match(tokenCss, /--pixel-on-bright:\s*#07130b/)
  assert.match(labCss, /body \.game-shell \.guide-step h5\s*\{[^}]*font-size:\s*var\(--font-step-title\)/)
  assert.match(labCss, /body \.game-shell \.guide-step p[\s\S]*font-size:\s*var\(--font-guide\)[^}]*color:\s*var\(--pixel-ink\)/)
  assert.match(labCss, /body \.game-shell \.syntax-grid code[\s\S]*font-size:\s*var\(--font-code\)/)
  assert.match(labCss, /body \.game-shell \.test-list article > div strong[\s\S]*font-size:\s*var\(--font-meta\)/)
  assert.match(labCss, /\.hint-card > p,[\s\S]*\.glossary-grid p\s*\{[^}]*color:\s*var\(--pixel-muted\)/)
  assert.match(labCss, /\.syntax-grid article\s*\{[^}]*background:\s*var\(--pixel-elevated\)/)
  assert.match(labCss, /\.learning-tools \.hint-card > button,[\s\S]*\.learning-tools \.solution-card > button\s*\{[^}]*color:\s*var\(--pixel-ink\)[^}]*background:\s*var\(--pixel-elevated\)/)
  assert.match(labCss, /\.run-button\s*\{[^}]*color:\s*var\(--pixel-on-bright\)[^}]*background:\s*var\(--pixel-accent\)/)
  assert.match(mapCss, /\.enter-mission\s*\{[^}]*color:\s*var\(--pixel-on-bright\)[^}]*background:\s*var\(--pixel-accent\)/)
  assert.match(mapCss, /\.mobile-quest-path button\.is-selected\s*\{[^}]*color:\s*var\(--pixel-on-bright\)/)
  assert.match(mapCss, /\.mobile-quest-path button\.is-selected small\s*\{[^}]*color:\s*var\(--pixel-on-bright\)/)
})
test('keeps the Full-stack Lab readable for a beginner', () => {
  assert.match(fullStackCss, /\.full-stack-lab-brief p,[\s\S]*font-size:\s*18px/)
  assert.match(fullStackCss, /\.javascript-code-editor[\s\S]*font-size:\s*17px/)
  assert.match(fullStackCss, /\.rate-limit-simulation button,[\s\S]*font-size:\s*16px/)
  assert.match(fullStackCss, /\.full-stack-editor small,[\s\S]*font-size:\s*14px/)
})