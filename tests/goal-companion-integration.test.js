import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const readStyle = (name) => readFileSync(new URL(`../src/styles/${name}`, import.meta.url), 'utf8')
const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const lab = readStyle('pixel-lab.css')
const responsive = readStyle('pixel-responsive.css')

test('mounts the current challenge companion in the shared workspace', () => {
  assert.match(appSource, /import GoalCompanion from ['"]\.\/components\/game\/GoalCompanion['"]/)
  assert.match(appSource, /<GoalCompanion challenge=\{challenge\}\s*\/>/)
  assert.equal((appSource.match(/<GoalCompanion challenge=\{challenge\}\s*\/>/g) ?? []).length, 1)
})

test('keeps the goal companion fixed, bounded, and above workspace content', () => {
  const companionRule = lab.match(/\.goal-companion\s*\{([^}]*)\}/)?.[1] ?? ''
  const bubbleRule = lab.match(/\.goal-companion-bubble\s*\{([^}]*)\}/)?.[1] ?? ''
  const bodyRule = lab.match(/\.goal-companion-bubble-body\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(companionRule, /position:\s*fixed/)
  assert.match(companionRule, /left:\s*14px/)
  assert.match(companionRule, /bottom:\s*42px/)
  assert.match(companionRule, /z-index:\s*35/)
  assert.match(bubbleRule, /overflow:\s*visible/)
  assert.match(bodyRule, /max-height:\s*min\(48vh,\s*360px\)/)
  assert.match(bodyRule, /overflow-y:\s*auto/)
  assert.match(bubbleRule, /background:\s*var\(--pixel-elevated\)/)
  assert.match(lab, /\.goal-companion-bubble::before/)
  assert.match(lab, /\.goal-companion--collapsed\s*\{[^}]*width:\s*auto/)
})

test('moves the goal companion above the mobile bottom navigation', () => {
  assert.match(responsive, /@media\s*\(max-width:\s*1000px\)[\s\S]*?\.goal-companion\s*\{[^}]*right:\s*16px;[^}]*bottom:\s*112px;[^}]*left:\s*auto;[^}]*flex-direction:\s*row-reverse/)
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion\s*\{[^}]*width:\s*min\(390px,\s*calc\(100vw\s*-\s*48px\)\)/)
  assert.match(responsive, /\.goal-companion-bubble::before\s*\{[^}]*right:\s*-12px;[^}]*left:\s*auto/)
})
