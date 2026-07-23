import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const responsive = readFileSync(new URL('../src/styles/pixel-responsive.css', import.meta.url), 'utf8')
const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')

test('reserves scrollbar width so the mobile companion stays inside the client viewport', () => {
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion\s*\{[^}]*width:\s*min\(390px,\s*calc\(100vw\s*-\s*48px\)\)/,
  )
})

test('keeps mobile Coach tasks compact without widening the fixed companion', () => {
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion-task\s*\{[^}]*padding:\s*8px/,
  )
  assert.match(
    responsive,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.goal-companion-unsafe-example pre\s*\{[^}]*font-size:\s*12px/,
  )
  assert.match(lab, /\.goal-companion-task-list\s*\{[^}]*padding:\s*0/)
})
