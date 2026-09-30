import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const editorUrl = new URL('../src/components/game/JavaScriptCodeEditor.jsx', import.meta.url)

test('configures a controlled accessible JavaScript CodeMirror editor', () => {
  assert.equal(existsSync(editorUrl), true, 'JavaScriptCodeEditor.jsx must exist')
  const source = readFileSync(editorUrl, 'utf8')

  assert.match(source, /@uiw\/react-codemirror/)
  assert.match(source, /javascript\(\)/)
  assert.match(source, /oneDark/)
  assert.match(source, /indentUnit\.of\(' {2}'\)/)
  assert.match(source, /indentWithTab/)
  assert.match(source, /EditorView\.contentAttributes\.of/)
  assert.match(source, /'aria-label': ariaLabel/)
  assert.match(source, /value=\{value\}/)
  assert.match(source, /onChange=\{onChange\}/)
})

test('supports an explicit read-only state and accessible label', () => {
  const source = readFileSync(editorUrl, 'utf8')
  assert.match(source, /readOnly\s*=\s*false/)
  assert.match(source, /ariaLabel\s*=\s*'JavaScript code'/)
  assert.match(source, /editable=\{!readOnly\}/)
  assert.match(
    source,
    /EditorView\.contentAttributes\.of\(\{\s*'aria-label': ariaLabel/s,
  )
})
