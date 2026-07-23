import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const consoleSource = readFileSync(
  new URL('../src/components/game/CodeBattleConsole.jsx', import.meta.url),
  'utf8',
)

test('ChallengeWorkspace owns presentation-only editor expansion state', () => {
  assert.match(app, /const \[editorExpanded, setEditorExpanded\] = useState\(false\)/)
  assert.match(app, /battle-workbench--editor-expanded/)
  assert.match(app, /expanded=\{editorExpanded\}/)
  assert.match(app, /onToggleExpanded=\{\(\) => setEditorExpanded\(\(current\) => !current\)\}/)
})

test('CodeBattleConsole exposes an accessible expansion toggle', () => {
  assert.match(consoleSource, /aria-pressed=\{expanded\}/)
  assert.match(consoleSource, /expanded \? '▣ กลับ Side-by-side' : '⛶ ขยาย Editor'/)
  assert.match(consoleSource, /onClick=\{onToggleExpanded\}/)
  assert.match(consoleSource, /<JavaScriptCodeEditor value=\{code\} onChange=\{onCodeChange\}/)
  assert.doesNotMatch(consoleSource, /<textarea/)
})
