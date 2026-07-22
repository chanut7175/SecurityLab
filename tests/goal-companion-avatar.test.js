import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
const responsive = readFileSync(new URL('../src/styles/pixel-responsive.css', import.meta.url), 'utf8')
const motion = readFileSync(new URL('../src/styles/pixel-motion.css', import.meta.url), 'utf8')

test('makes the collapsed mascot a borderless 200px control with a visible keyboard focus state', () => {
  const sizeRule = lab.match(/\.goal-companion-avatar,\s*\.goal-companion-avatar-button\s*\{([^}]*)\}/)?.[1] ?? ''
  const buttonRule = [...lab.matchAll(/\.goal-companion-avatar-button\s*\{([^}]*)\}/g)]
    .map((match) => match[1])
    .find((rule) => /padding:/.test(rule)) ?? ''

  assert.match(sizeRule, /width:\s*200px/)
  assert.match(sizeRule, /height:\s*200px/)
  assert.match(buttonRule, /padding:\s*0/)
  assert.match(buttonRule, /border:\s*0/)
  assert.match(buttonRule, /background:\s*transparent/)
  assert.match(buttonRule, /box-shadow:\s*none/)
  assert.match(lab, /\.goal-companion-avatar-button:focus-visible\s*\{[^}]*outline:/)
})

test('keeps the desktop mascot beside the full goal bubble without squeezing either one', () => {
  const companionRule = lab.match(/\.goal-companion\s*\{([^}]*)\}/)?.[1] ?? ''
  const bubbleRule = lab.match(/\.goal-companion-bubble\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(companionRule, /width:\s*min\(540px,\s*calc\(100vw\s*-\s*28px\)\)/)
  assert.match(bubbleRule, /max-width:\s*328px/)
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*1000px\)[\s\S]*?\.goal-companion\s*\{[^}]*width:\s*min\(540px,\s*calc\(100vw\s*-\s*32px\)\)/,
  )
})

test('does not override the expanded avatar dimensions with percentage artwork sizing', () => {
  const artworkRule = lab.match(/\.goal-companion-avatar-artwork\s*\{([^}]*)\}/)?.[1] ?? ''
  const buttonArtworkRule = lab.match(/\.goal-companion-avatar-button \.goal-companion-avatar-artwork\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.doesNotMatch(artworkRule, /width:\s*100%/)
  assert.doesNotMatch(artworkRule, /height:\s*100%/)
  assert.match(buttonArtworkRule, /width:\s*100%/)
  assert.match(buttonArtworkRule, /height:\s*100%/)
})

test('crossfades to hover artwork and lifts the avatar for mouse and keyboard users', () => {
  const imageRule = lab.match(/\.goal-companion-avatar-image\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(imageRule, /object-fit:\s*cover/)
  assert.match(imageRule, /transition:\s*opacity 180ms ease/)
  assert.match(lab, /\.goal-companion-avatar-image--rest\s*\{\s*opacity:\s*1/)
  assert.match(lab, /\.goal-companion-avatar-image--hover\s*\{\s*opacity:\s*0/)
  assert.match(lab, /translateY\(-4px\) scale\(1\.08\)/)
  assert.match(lab, /\.goal-companion-avatar-button:is\(:hover,\s*:focus-visible\)/)
  assert.match(lab, /\.goal-companion-avatar:hover[\s\S]*?\.goal-companion-avatar-image--hover[\s\S]*?opacity:\s*1/)
})

test('uses a 76px mobile avatar and removes movement for reduced motion', () => {
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion-avatar,\s*\.goal-companion-avatar-button\s*\{[^}]*width:\s*76px;[^}]*height:\s*76px/,
  )
  assert.match(
    motion,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.goal-companion-avatar:hover,\s*\.goal-companion-avatar-button:is\(:hover,\s*:focus-visible\)\s*\{[^}]*transform:\s*none/,
  )
  assert.doesNotMatch(motion, /goal-companion-avatar-image--hover[^}]*opacity:\s*0\s*!important/)
})
