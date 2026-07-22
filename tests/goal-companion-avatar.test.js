import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const lab = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')

test('crops the transparent landscape canvas so the mascot remains recognizable', () => {
  const expandedAvatar = lab.match(/\.goal-companion-avatar\s*\{([^}]*)\}/)?.[1] ?? ''
  const collapsedAvatar = lab.match(/\.goal-companion-avatar-button img\s*\{([^}]*)\}/)?.[1] ?? ''

  assert.match(expandedAvatar, /object-fit:\s*cover/)
  assert.match(collapsedAvatar, /object-fit:\s*cover/)
})
