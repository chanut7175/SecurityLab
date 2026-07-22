import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (name) => readFileSync(new URL(`../src/styles/${name}`, import.meta.url), 'utf8')
const lab = read('pixel-lab.css')
const map = read('pixel-map.css')
const responsive = read('pixel-responsive.css')
const motion = read('pixel-motion.css')

test('keeps Hub tabs locally scrollable with a visible focus state', () => {
  assert.match(lab, /\.island-hub-tabs\s*\{[^}]*overflow-x:\s*auto/)
  assert.match(lab, /\.island-hub-tab:focus-visible\s*\{[^}]*outline:/)
  assert.match(lab, /\.island-hub-tab\[aria-selected="true"\]/)
})

test('lays out the security flow as five safe text panels and one column on mobile', () => {
  assert.match(lab, /\.security-flow\s*\{[^}]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/)
  assert.match(lab, /\.security-flow-panel\s+pre\s*\{[^}]*white-space:\s*pre-wrap/)
  assert.match(responsive, /@media\s*\(max-width:\s*720px\)[\s\S]*\.security-flow\s*\{[^}]*grid-template-columns:\s*1fr/)
})

test('communicates mistakes and quiz results with text, borders, and icons in addition to color', () => {
  assert.match(lab, /\.common-mistakes\s*\{[^}]*border:/)
  assert.match(lab, /\.quiz-choice--correct\s*\{[^}]*border/)
  assert.match(lab, /\.quiz-choice--incorrect\s*\{[^}]*border/)
  assert.match(map, /\.mission-course-progress/)
})

test('removes new Hub transitions when reduced motion is requested', () => {
  assert.match(motion, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*\.island-hub-tab/)
})
