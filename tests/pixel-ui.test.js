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

test('keeps direct island hover feedback smooth when reduced motion is enabled', () => {
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.island-node\s*\{[^}]*transition-duration:\s*220ms\s*!important/)
  assert.doesNotMatch(motion, /\.island-node:is\(:hover,\s*:focus-visible\)\s*\{[^}]*transform:\s*none/)
})

test('moves green progress blocks seamlessly inside the completed width', () => {
  const fillRule = map.match(/\.pixel-progress span\s*\{([^}]*)\}/)?.[1] ?? ''
  const scanRule = map.match(/\.pixel-progress span::after\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(fillRule, /position:\s*relative/)
  assert.match(fillRule, /overflow:\s*hidden/)
  assert.match(fillRule, /background:\s*var\(--pixel-page\)/)
  assert.match(scanRule, /inset:\s*0 auto 0 -12px/)
  assert.match(scanRule, /width:\s*calc\(100%\s*\+\s*12px\)/)
  assert.match(scanRule, /repeating-linear-gradient\(90deg,\s*var\(--pixel-accent\)\s*0 10px,\s*transparent 10px 12px\)/)
  assert.doesNotMatch(scanRule, /color-mix\(/)
  assert.match(motion, /\.pixel-progress span::after\s*\{[^}]*animation:\s*progress-scan 1\.1s steps\(12,\s*end\) infinite/)
  assert.match(motion, /@keyframes progress-scan\s*\{\s*from\s*\{\s*transform:\s*translateX\(0\);\s*\}\s*to\s*\{\s*transform:\s*translateX\(12px\);\s*\}\s*\}/)
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.pixel-progress span::after\s*\{[^}]*animation-duration:\s*1\.1s\s*!important;[^}]*animation-iteration-count:\s*infinite\s*!important;/)
})

test('keeps all mobile mission button content on one explicit grid row', () => {
  assert.match(responsive, /\.mobile-quest-path button\s*\{[^}]*grid-template-columns:\s*42px 36px minmax\(0,\s*1fr\) auto/)
})

test('keeps the selected mobile mission number readable on its dark badge', () => {
  assert.match(map, /\.mobile-quest-path button\.is-selected > span\s*\{[^}]*color:\s*var\(--pixel-ink\)/)
})

test('composes the art map and enlarges only the hovered or focused island', () => {
  const islandRule = map.match(/\.island-node\s*\{([^}]*)\}/)?.[1] ?? ''
  const hoverRule = map.match(/\.island-node:is\(:hover,\s*:focus-visible\)\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(map, /\.island-map\s*\{[^}]*background-image:\s*var\(--ocean-background\)/)
  assert.match(islandRule, /position:\s*absolute/)
  assert.match(islandRule, /transition:\s*transform 220ms cubic-bezier\(\.2,\s*\.8,\s*\.2,\s*1\)/)
  assert.match(hoverRule, /translateY\(-10px\)\s*scale\(1\.16\)/)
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

test('keeps the system header sticky to the document viewport', () => {
  const gameShellRule = shell.match(/\.game-shell\s*\{([^}]*)\}/)?.[1] ?? ''
  const systemBarRule = shell.match(/\.system-bar\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(gameShellRule, /overflow-x:\s*clip/)
  assert.match(gameShellRule, /overflow-y:\s*visible/)
  assert.match(systemBarRule, /position:\s*sticky/)
  assert.match(systemBarRule, /top:\s*0/)
  assert.match(systemBarRule, /z-index:\s*50/)
})

test('animates staggered dashed routes and stops them for reduced motion', () => {
  assert.match(map, /\.island-route\s*\{[^}]*animation:\s*route-flow 1\.35s linear infinite/)
  assert.match(map, /\.island-route:nth-child\(2\)\s*\{[^}]*animation-delay:\s*-\.18s/)
  assert.match(map, /\.island-route:nth-child\(5\)\s*\{[^}]*animation-delay:\s*-\.72s/)
  assert.match(motion, /@keyframes route-flow\s*\{[^}]*stroke-dashoffset:\s*-3\.3/)
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.island-route\s*\{[^}]*animation:\s*none/)
})
