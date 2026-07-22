import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
const responsive = readFileSync(new URL('../src/styles/pixel-responsive.css', import.meta.url), 'utf8')

test('uses the shared readable type scale for companion metadata and body copy', () => {
  const headerRule = lab.match(/\.goal-companion-bubble-header\s*\{([^}]*)\}/)?.[1] ?? ''
  const paragraphRule = lab.match(/\.goal-companion-bubble p\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(headerRule, /font-size:\s*var\(--font-meta\)/)
  assert.match(paragraphRule, /font-size:\s*var\(--font-body\)/)
  assert.doesNotMatch(responsive, /\.goal-companion-bubble p\s*\{[^}]*font-size:\s*\d+px/)
})
