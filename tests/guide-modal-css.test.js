import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
const responsive = readFileSync(new URL('../src/styles/pixel-responsive.css', import.meta.url), 'utf8')
const motion = readFileSync(new URL('../src/styles/pixel-motion.css', import.meta.url), 'utf8')

test('fixes the desktop launcher at the right-center above content', () => {
  const rule = lab.match(/\.guide-launcher\s*\{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /position:\s*fixed/)
  assert.match(rule, /z-index:\s*40/)
  assert.match(rule, /top:\s*50%/)
  assert.match(rule, /right:\s*14px/)
  assert.match(rule, /translateY\(-50%\)/)
  assert.match(lab, /\.guide-launcher:active\s*\{[^}]*translate\(3px,\s*calc\(-50% \+ 3px\)\)/)
})

test('keeps GUIDE hover color feedback without moving the launcher', () => {
  assert.match(
    lab,
    /\.game-shell button\.guide-launcher\.pixel-button:enabled:not\(:active\):hover\s*\{[^}]*transform:\s*translateY\(-50%\)/,
  )
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*1000px\)[\s\S]*?\.game-shell button\.guide-launcher\.pixel-button:enabled:not\(:active\):hover\s*\{[^}]*transform:\s*none/,
  )
  assert.match(
    lab,
    /\.guide-launcher:active\s*\{[^}]*translate\(3px,\s*calc\(-50% \+ 3px\)\)/,
  )
  assert.match(
    lab,
    /\.game-shell button\.guide-launcher\.pixel-button:enabled:active\s*\{[^}]*translate\(3px,\s*calc\(-50% \+ 3px\)\)/,
  )
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*1000px\)[\s\S]*?\.game-shell button\.guide-launcher\.pixel-button:enabled:active\s*\{[^}]*translate\(3px,\s*3px\)/,
  )
})

test('uses a viewport modal with a fixed header and internally scrolling body', () => {
  const modalRule = lab.match(/\.guide-modal\s*\{([^}]*)\}/)?.[1] ?? ''
  const bodyRule = lab.match(/\.guide-modal-body\s*\{([^}]*)\}/)?.[1] ?? ''
  assert.match(lab, /\.guide-modal-backdrop\s*\{[^}]*position:\s*fixed;[^}]*z-index:\s*80;[^}]*inset:\s*0/)
  assert.match(modalRule, /max-height:\s*calc\(100dvh\s*-\s*48px\)/)
  assert.match(modalRule, /overflow:\s*hidden/)
  assert.match(lab, /\.guide-modal-header\s*\{[^}]*position:\s*sticky;[^}]*top:\s*0/)
  assert.match(bodyRule, /flex:\s*1 1 auto/)
  assert.match(bodyRule, /min-height:\s*0/)
  assert.match(bodyRule, /overflow-y:\s*auto/)
  assert.match(lab, /\.guide-accordion-trigger\s*\{[^}]*grid-template-columns:/)
})

test('moves the compact launcher below the header and makes the mobile dialog full screen', () => {
  assert.match(responsive, /@media\s*\(max-width:\s*1000px\)[\s\S]*?\.guide-launcher\s*\{[^}]*top:\s*calc\(78px \+ env\(safe-area-inset-top, 0px\)\);[^}]*right:\s*12px;[^}]*transform:\s*none/)
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.guide-modal-backdrop\s*\{[^}]*padding:\s*0/)
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.guide-modal\s*\{[^}]*width:\s*100%;[^}]*height:\s*100dvh;[^}]*max-height:\s*none/)
  assert.match(responsive, /\.guide-accordion-panel\s*\{[^}]*grid-template-columns:\s*1fr/)
})

test('removes guide motion for reduced-motion users', () => {
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.guide-modal,[\s\S]*?\.guide-accordion-panel\s*\{[^}]*animation:\s*none/)
})
