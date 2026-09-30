import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(
  new URL('../src/styles/full-stack-lab.css', import.meta.url),
  'utf8',
)
const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8')

test('loads the beginner course while retaining legacy lab styles as source', () => {
  assert.match(main, /\.\/BeginnerApp(?:\.jsx)?['"]/)
  assert.match(main, /\.\/beginner\.css/)
  assert.doesNotMatch(main, /full-stack-lab\.css/)
})

test('uses a bounded two-column desktop grid and one-column mobile flow', () => {
  assert.match(
    css,
    /\.full-stack-lab-workspace__grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(320px,\s*0\.8fr\)/,
  )
  assert.match(
    css,
    /@media \(max-width:\s*900px\)[\s\S]*\.full-stack-lab-workspace__grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
  )
})

test('prevents inspector, editor, and mock database overflow', () => {
  assert.match(
    css,
    /\.full-stack-editor,[\s\S]*\.system-inspector\s*\{[^}]*min-width:\s*0/,
  )
  assert.match(
    css,
    /\.system-inspector pre\s*\{[^}]*overflow-x:\s*auto/,
  )
  assert.match(
    css,
    /@media \(max-width:\s*480px\)[\s\S]*max-width:\s*100%/,
  )
})

test('defines focus, non-color status, and reduced-motion behavior', () => {
  assert.match(css, /:focus-visible\s*\{[^}]*outline:/)
  assert.match(
    css,
    /\.lab-build-status--insecure::before\s*\{[^}]*content:\s*['"]⚠['"]/,
  )
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)/)
})

test('keeps embedded v3 actions large enough for beginner touch targets', () => {
  assert.match(
    css,
    /\.v3-island-concepts button,[\s\S]*\.v3-concept-page button\s*\{[^}]*min-height:\s*44px/,
  )
})
test('keeps normal editor tabs compact instead of stretching across spare height', () => {
  assert.match(
    css,
    /\.full-stack-editor:not\(\.full-stack-editor--expanded\)\s*\{[^}]*align-content:\s*start/,
  )
  assert.match(
    css,
    /\.full-stack-editor__tabs button\s*\{[^}]*min-height:\s*44px[^}]*align-content:\s*center/,
  )
})
