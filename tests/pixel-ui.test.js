import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (name) => readFileSync(new URL(`../src/styles/${name}`, import.meta.url), 'utf8')
const tokens = read('pixel-tokens.css')
const shell = read('pixel-shell.css')
const map = read('pixel-map.css')
const lab = read('pixel-lab.css')
const motion = read('pixel-motion.css')
const responsive = read('pixel-responsive.css')

test('defines both semantic theme palettes', () => {
  assert.match(tokens, /data-theme="light"/)
  assert.match(tokens, /data-theme="dark"/)
  for (const name of ['--pixel-page', '--pixel-surface', '--pixel-ink', '--pixel-border', '--pixel-accent', '--pixel-editor']) {
    assert.ok(tokens.split(name).length >= 3, `${name} must exist in both themes`)
  }
})

test('provides pixel focus, map, lab, and console contracts', () => {
  assert.match(shell, /:focus-visible/)
  assert.match(map, /\.island-map/)
  assert.match(lab, /\.learning-guide/)
  assert.match(lab, /\.battle-workbench/)
  assert.match(lab, /\.battle-log/)
})

test('keeps before-code cards semantic in both palettes', () => {
  assert.match(lab, /\.before-code dl > div\s*\{[^}]*color:\s*var\(--pixel-ink\)[^}]*background:\s*var\(--pixel-elevated\)/)
})

test('stacks guide and workbench on mobile without shrinking fonts', () => {
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)/)
  assert.match(responsive, /\.guide-step\s*\{[^}]*grid-template-columns:\s*1fr/)
  assert.match(responsive, /\.battle-workbench\s*\{[^}]*grid-template-columns:\s*1fr/)
})

test('turns off decorative motion for reduced-motion users', () => {
  assert.match(motion, /prefers-reduced-motion:\s*reduce/)
  assert.match(motion, /animation-duration:\s*0\.01ms/)
})

test('keeps all mobile mission button content on one explicit grid row', () => {
  assert.match(responsive, /\.mobile-quest-path button\s*\{[^}]*grid-template-columns:\s*42px 36px minmax\(0,\s*1fr\) auto/)
})
test('composes the art map and enlarges only the hovered or focused island', () => {
  assert.match(map, /\.island-map\s*\{[^}]*background-image:\s*var\(--ocean-background\)/)
  assert.match(map, /\.island-node\s*\{[^}]*position:\s*absolute/)
  assert.match(map, /\.island-node:is\(:hover,\s*:focus-visible\)\s*\{[^}]*scale\(1\.12\)/)
  assert.match(map, /\.island-node--locked/)
  assert.match(map, /\.island-routes/)
})

test('keeps island state understandable with reduced motion and mobile thumbnails', () => {
  assert.match(motion, /\.island-node--active/)
  assert.match(motion, /prefers-reduced-motion:\s*reduce/)
  assert.match(responsive, /\.island-map\s*\{[^}]*display:\s*none/)
  assert.match(responsive, /\.mobile-island-thumb/)
})

test('keeps active island state visible when reduced motion is enabled', () => {
  assert.match(map, /\.island-node--active \.island-marker\s*\{[^}]*background:\s*var\(--pixel-accent\)[^}]*box-shadow:[^}]*var\(--pixel-accent-strong\)/)
  assert.match(motion, /@keyframes node-pulse\s*\{[^}]*scale:\s*1\.08/)
  assert.doesNotMatch(motion, /@keyframes node-pulse\s*\{[^}]*stroke-width/)
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)/)
})

test('keeps the ocean frame fitted to the aspect-ratio map', () => {
  assert.match(map, /\.world-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*310px/)
  assert.match(map, /\.archipelago-frame\s*\{[^}]*align-self:\s*start/)
  assert.match(map, /\.island-map\s*\{[^}]*aspect-ratio:\s*1672\s*\/\s*941/)
})
