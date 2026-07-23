import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const labCss = readFileSync(new URL('../src/styles/pixel-lab.css', import.meta.url), 'utf8')
const responsiveCss = readFileSync(new URL('../src/styles/pixel-responsive.css', import.meta.url), 'utf8')
const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')

test('uses semantic theme tokens for a visible selected exercise', () => {
  assert.match(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*background:\s*var\(--pixel-accent\)/)
  assert.match(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*color:\s*var\(--pixel-on-bright\)/)
  assert.match(labCss, /\.exercise-stepper button:focus-visible\s*\{[^}]*outline:/)
  assert.doesNotMatch(labCss, /\.exercise-stepper button\.active\s*>\s*span\s*\{[^}]*var\(--lab-color\)/)
})

test('stacks learning tools at stable full width and contains long solution code', () => {
  assert.match(labCss, /\.learning-tools\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/)
  assert.match(labCss, /\.learning-tools\s*>\s*\*\s*\{[^}]*min-width:\s*0/)
  assert.match(labCss, /\.solution-code\s*\{[^}]*max-width:\s*100%/)
  assert.match(labCss, /\.solution-code pre\s*\{[^}]*max-width:\s*100%[^}]*overflow-x:\s*auto/)
})

test('keeps contract data in normal flow near the existing two-column workbench', () => {
  assert.match(labCss, /\.data-contract-panel\s*\{[^}]*min-width:\s*0/)
  assert.match(labCss, /\.available-data-dock\s*\{[^}]*position:\s*static/)
  assert.doesNotMatch(labCss, /\.available-data-dock\s*\{[^}]*position:\s*sticky/)
  assert.match(labCss, /\.available-data-dock\s*\{[^}]*min-width:\s*0/)
  assert.match(labCss, /\.available-data-dock ul\s*\{[^}]*display:\s*flex[^}]*flex-wrap:\s*wrap/)
  assert.match(labCss, /\.contract-field--required\s*\{[^}]*border-color:/)
  assert.match(labCss, /\.contract-sheet-trigger\s*\{[^}]*display:\s*none/)
})

test('expands the editor above a full-width Battle Log without shrinking either panel', () => {
  assert.match(
    labCss,
    /\.battle-workbench--editor-expanded\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
  )
  assert.match(
    labCss,
    /\.battle-workbench--editor-expanded \.code-battle-console\s*\{[^}]*border-right:\s*0[^}]*border-bottom:/,
  )
  assert.match(labCss, /\.javascript-code-editor \.cm-editor\s*\{[^}]*min-height:\s*340px/)
  assert.match(
    labCss,
    /\.javascript-code-editor\s*\{[^}]*flex:\s*1 1 auto[^}]*width:\s*100%[^}]*height:\s*100%/,
  )
  assert.match(
    labCss,
    /\.javascript-code-editor \.cm-editor\s*\{[^}]*height:\s*100%/,
  )
  assert.match(
    labCss,
    /\.javascript-code-editor \.cm-scroller\s*\{[^}]*flex:\s*1 1 auto[^}]*min-height:\s*0/,
  )
  assert.match(labCss, /\.javascript-code-editor \.cm-scroller\s*\{[^}]*overflow:\s*auto/)
  assert.match(labCss, /\.editor-expand-button:focus-visible\s*\{[^}]*outline:/)
  assert.match(
    responsiveCss,
    /@media \(max-width:\s*1000px\)[\s\S]*\.editor-expand-button\s*\{[^}]*display:\s*none/,
  )
})
test('uses a viewport-safe mobile contract sheet with reduced motion', () => {
  assert.match(labCss, /\.contract-sheet-backdrop\s*\{[^}]*position:\s*fixed/)
  assert.match(labCss, /\.contract-sheet-body\s*\{[^}]*overflow-y:\s*auto/)
  assert.match(responsiveCss, /@media \(max-width:\s*720px\)[\s\S]*\.contract-sheet-trigger\s*\{[^}]*display:\s*inline-flex/)
  assert.match(responsiveCss, /\.contract-sheet\s*\{[^}]*height:\s*min\(88dvh,\s*760px\)/)
  assert.match(responsiveCss, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]*\.contract-sheet\s*\{[^}]*animation:\s*none/)
})

test('orders contract-first mission context before the editor', () => {
  const quest = appSource.indexOf('<QuestLog')
  const flow = appSource.indexOf('<SecurityFlow')
  const contract = appSource.indexOf('<DataContractPanel')
  const explain = appSource.indexOf('<section className="syntax-lens"')
  const dock = appSource.indexOf('<AvailableDataDock')
  const workbench = appSource.indexOf("className={'battle-workbench ")

  assert.ok(quest < flow)
  assert.ok(flow < contract)
  assert.ok(contract < explain)
  assert.ok(explain < dock)
  assert.ok(dock < workbench)
  assert.match(appSource, /buildContractViewModel\(challenge\.dataContract\)/)
  assert.match(appSource, /diagnoseContractPaths\(\{ code, dataContract: challenge\.dataContract \}\)/)
})

test('keeps staged Battle Log feedback readable at narrow widths', () => {
  assert.match(labCss, /\.battle-stage\s*\{[^}]*min-width:\s*0/)
  assert.match(labCss, /\.battle-stage\s*\{[^}]*overflow-wrap:\s*anywhere/)
  assert.match(labCss, /\.contract-check li\s*\{[^}]*border:/)
})
