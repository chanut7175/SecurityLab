import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const launcher = readFileSync(new URL('../src/components/game/GuideLauncher.jsx', import.meta.url), 'utf8')
const modal = readFileSync(new URL('../src/components/game/GuideModal.jsx', import.meta.url), 'utf8')

test('replaces the inline learning guide with one shared fixed launcher', () => {
  assert.doesNotMatch(app, /import LearningGuide/)
  assert.doesNotMatch(app, /<LearningGuide/)
  assert.match(app, /import GuideLauncher from ['"]\.\/components\/game\/GuideLauncher['"]/)
  assert.equal((app.match(/<GuideLauncher challenge=\{challenge\} guide=\{courseGuides\[challenge\.id\]\}\s*\/>/g) ?? []).length, 1)
  assert.ok(app.indexOf('<section className="syntax-lens"') < app.indexOf('<GuideLauncher'))
})

test('preserves accordion state across close and resets it for a new challenge', () => {
  assert.match(launcher, /useState\(\(\) => getDefaultExpandedStepIds\(guide\)\)/)
  assert.match(launcher, /setExpandedStepIds\(getDefaultExpandedStepIds\(guide\)\)/)
  assert.match(launcher, /\[challenge\.id, guide\]/)
  assert.match(launcher, /toggleExpandedStepIds\(current, stepId\)/)
})

test('implements portal layering, Escape, focus trapping, and environment cleanup', () => {
  assert.match(modal, /createPortal/)
  assert.match(modal, /event\.key === 'Escape'/)
  assert.match(modal, /trapGuideFocus\(event, dialogRef\.current\)/)
  assert.match(modal, /lockGuideEnvironment\(document\)/)
  assert.match(modal, /return restoreEnvironment/)
  assert.match(modal, /function GuideModal\(\{ onClose, \.\.\.viewProps \}\)/)
  assert.match(modal, /\}, \[onClose\]\)/)
  assert.doesNotMatch(modal, /props\.onClose/)
})
