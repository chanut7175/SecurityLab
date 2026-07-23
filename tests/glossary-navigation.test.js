import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const islandHubSource = readFileSync(new URL('../src/components/game/IslandHub.jsx', import.meta.url), 'utf8')
const labCss = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')

test('renders Related Terms between Explain Box and Available Data', () => {
  const explain = appSource.indexOf('<section className="syntax-lens"')
  const relatedTerms = appSource.indexOf('<section className="related-terms"')
  const availableData = appSource.indexOf('<AvailableDataDock')

  assert.ok(explain < relatedTerms)
  assert.ok(relatedTerms < availableData)
  assert.match(appSource, /challenge\.relatedTerms\.map\(\(term\) =>/)
  assert.match(appSource, /onClick=\{\(\) => onOpenGlossary\(term\)\}/)
  assert.match(appSource, /className="related-term-button"/)
})

test('opens the existing central Glossary with the selected term', () => {
  assert.match(appSource, /function ChallengeWorkspace\(\{[^}]*onOpenGlossary/)
  assert.match(appSource, /function LabPage\(\{[^}]*onOpenGlossary/)
  assert.match(appSource, /const \[glossaryTerm, setGlossaryTerm\] = useState\(''\)/)
  assert.match(appSource, /function openGlossary\(term\)/)
  assert.match(appSource, /<GlossaryPage[\s\S]*?selectedTerm=\{glossaryTerm\}/)
  assert.match(appSource, /selectedHeadingRef\.current\?\.focus\(\)/)
  assert.match(appSource, /goBack=\{\(\) => navigate\(glossaryTerm \? 'island' : 'map'\)\}/)
})

test('derives Related Lab labels from exercise IDs and opens the exact mission', () => {
  assert.match(appSource, /createExerciseIndex\(labs\)/)
  assert.match(appSource, /resolveRelatedLab\(exerciseId, exerciseIndex\)/)
  assert.match(appSource, /target\.label/)
  assert.match(appSource, /onClick=\{\(\) => onOpenRelatedLab\(target\)\}/)
  assert.match(appSource, /function openRelatedLab\(target\)/)
  assert.match(appSource, /setLabIndex\(target\.labIndex\)/)
  assert.match(appSource, /setExerciseIndex\(target\.exerciseIndex\)/)
  assert.match(appSource, /setActiveIslandTab\('lab'\)/)
  assert.match(appSource, /setView\('island'\)/)
  assert.doesNotMatch(appSource, /entry\.relatedLabs\.join/)
})

test('makes Glossary Related Terms selectable and focusable', () => {
  assert.match(appSource, /entry\.relatedTerms\.map\(\(term\) =>/)
  assert.match(appSource, /onClick=\{\(\) => selectRelatedTerm\(term\)\}/)
  assert.match(appSource, /onSelectTerm\(term\)/)
  assert.match(appSource, /selectedHeadingRef\.current\?\.focus\(\)/)
  assert.doesNotMatch(appSource, /entry\.relatedTerms\.join/)
})

test('keeps the four-tab Island Hub unchanged', () => {
  assert.doesNotMatch(islandHubSource, /id:\s*['"]glossary['"]/)
  assert.match(islandHubSource, /grid-template-columns|TABS/)
  assert.equal((islandHubSource.match(/\{ id: '/g) ?? []).length, 4)
})

test('styles Related Terms as accessible compact controls', () => {
  assert.match(labCss, /\.related-terms\s*\{[^}]*border:/)
  assert.match(labCss, /\.related-term-button\s*\{[^}]*cursor:\s*pointer/)
  assert.match(labCss, /\.related-term-button:focus-visible\s*\{[^}]*outline:/)
  assert.match(labCss, /\.glossary-meta\s*\{[^}]*display:\s*flex/)
})
