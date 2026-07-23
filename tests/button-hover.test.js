import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const readStyle = (name) =>
  readFileSync(new URL(`../src/styles/${name}`, import.meta.url), 'utf8')

const tokens = readStyle('pixel-tokens.css')
const shell = readStyle('pixel-shell.css')
const lab = readStyle('pixel-lab.css')
const map = readStyle('pixel-map.css')
const motion = readStyle('pixel-motion.css')

const buttonTokens = [
  '--pixel-button-hover-surface',
  '--pixel-button-hover-ink',
  '--pixel-button-hover-border',
  '--pixel-button-hover-shadow',
  '--pixel-button-primary-hover-surface',
  '--pixel-button-primary-hover-ink',
  '--pixel-button-selected-hover-surface',
  '--pixel-button-selected-hover-ink',
  '--pixel-button-warning-hover-surface',
  '--pixel-button-warning-hover-ink',
  '--pixel-button-danger-hover-surface',
  '--pixel-button-danger-hover-ink',
  '--pixel-button-disabled-surface',
  '--pixel-button-disabled-ink',
]

test('defines the complete semantic button-state contract in both themes', () => {
  for (const token of buttonTokens) {
    assert.equal(
      tokens.split(token).length,
      3,
      `${token} must be defined exactly once in Light and once in Dark`,
    )
  }
})
test('gives enabled shared buttons a semantic Pixel Lift hover', () => {
  assert.match(
    shell,
    /\.game-shell :is\(\.pixel-button,\s*\.game-sidebar nav button\):enabled:hover\s*\{[^}]*transform:\s*translateY\(-2px\)/,
  )
  assert.match(
    shell,
    /\.game-shell :is\(\.pixel-button,\s*\.game-sidebar nav button\):enabled:hover\s*\{[^}]*color:\s*var\(--pixel-button-hover-ink\)[^}]*background:\s*var\(--pixel-button-hover-surface\)/,
  )
  assert.match(shell, /--pixel-button-hover-border/)
  assert.match(shell, /--pixel-button-hover-shadow/)
})

test('keeps disabled shared buttons visibly non-interactive', () => {
  assert.match(
    shell,
    /\.game-shell :is\(\.pixel-button,\s*\.game-sidebar nav button\):disabled\s*\{[^}]*transform:\s*none[^}]*cursor:\s*not-allowed/,
  )
  assert.match(shell, /background:\s*var\(--pixel-button-disabled-surface\)/)
  assert.match(shell, /color:\s*var\(--pixel-button-disabled-ink\)/)
})

test('keeps button labels and compatible icons on the button foreground', () => {
  assert.match(
    shell,
    /\.game-shell :is\(\.pixel-button,\s*\.game-sidebar nav button\):enabled:hover\s+:where\(span,\s*small,\s*svg\)\s*\{[^}]*color:\s*currentColor/,
  )
})

test('keeps the keyboard focus ring independent from hover styling', () => {
  assert.match(
    shell,
    /\.game-shell :focus-visible\s*\{[^}]*outline:\s*3px solid var\(--pixel-warning\)/,
  )
  assert.doesNotMatch(shell, /:enabled:hover\s*\{[^}]*outline:\s*none/)
})
test('keeps primary and selected controls in their semantic color families', () => {
  const primaryLabHover =
    lab.match(
      /:where\(\s*\.run-button,[\s\S]*?\):enabled:hover\s*\{([^}]*)\}/,
    )?.[1] ?? ''

  assert.match(
    primaryLabHover,
    /background:\s*var\(--pixel-button-primary-hover-surface\)/,
  )
  assert.match(
    map,
    /\.enter-mission:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-primary-hover-surface\)/,
  )
  assert.match(
    shell,
    /\.game-sidebar nav button\.active:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-selected-hover-surface\)/,
  )
  assert.match(
    lab,
    /\.island-hub-tab\[aria-selected="true"\]:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-selected-hover-surface\)/,
  )
})

test('covers non-pixel Lab controls with the same neutral interaction', () => {
  for (const selector of [
    '.editor-expand-button',
    '.quiz-pagination button',
    '.related-term-button',
    '.guide-accordion-trigger',
    '.goal-companion-bubble-header button',
  ]) {
    assert.ok(lab.includes(selector), `${selector} must be in the Lab button contract`)
  }
  assert.match(lab, /transform:\s*translateY\(-2px\)/)
  assert.match(lab, /--pixel-button-hover-surface/)
})

test('defines opt-in warning and danger button families', () => {
  assert.match(
    lab,
    /\.pixel-button--warning:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-warning-hover-surface\)/,
  )
  assert.match(
    lab,
    /\.pixel-button--danger:enabled:hover\s*\{[^}]*background:\s*var\(--pixel-button-danger-hover-surface\)/,
  )
})
test('removes button movement but keeps color feedback for reduced motion', () => {
  assert.match(
    motion,
    /@media \(prefers-reduced-motion: reduce\)[\s\S]*?:where\(\s*\.pixel-button,\s*\.game-sidebar nav button[\s\S]*?\)\s*\{[^}]*transform:\s*none\s*!important/,
  )
  assert.doesNotMatch(
    motion,
    /@media \(prefers-reduced-motion: reduce\)[\s\S]*?:where\(\.pixel-button[\s\S]*?background:\s*transparent\s*!important/,
  )
})

test('does not apply a generic framed hover to island or avatar artwork', () => {
  assert.doesNotMatch(shell, /(^|[,{]\s*)button:enabled:hover/)
  assert.doesNotMatch(
    map,
    /\.island-node[^}]*background:\s*var\(--pixel-button-hover-surface\)/,
  )
  assert.doesNotMatch(
    lab,
    /\.goal-companion-avatar-button[^}]*background:\s*var\(--pixel-button-hover-surface\)/,
  )
  assert.match(map, /\.island-node:is\(:hover,\s*:focus-visible\)/)
  assert.match(
    lab,
    /\.goal-companion-avatar-button:is\(:hover,\s*:focus-visible\)/,
  )
})