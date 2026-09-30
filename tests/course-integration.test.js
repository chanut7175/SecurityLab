import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { labs } from '../src/data/course.js'
import { labIds, quizQuestionIds } from '../src/data/islands/index.js'
import { isBossUnlocked } from '../src/components/game/map-model.js'

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const shellSource = readFileSync(new URL('../src/components/game/GameShell.jsx', import.meta.url), 'utf8')
const missionSource = readFileSync(new URL('../src/components/game/MissionCard.jsx', import.meta.url), 'utf8')

test('only the 25 Labs unlock Final Boss', () => {
  assert.equal(isBossUnlocked(labs, new Set(labIds)), true)
  assert.equal(isBossUnlocked(labs, new Set(quizQuestionIds)), false)
})

test('App wires structured progress, runner previews, and Security Flow', () => {
  assert.match(appSource, /recordV3Completion\(/)
  assert.match(appSource, /completeFinal\(/)
  assert.match(appSource, /recordCorrectQuizAnswer\(/)
  assert.match(appSource, /preview:\s*challenge\.simulation\.preview/)
  assert.match(appSource, /<SecurityFlow[\s\S]*challenge=\{challenge\}[\s\S]*result=\{result\}/)
})

test('navigation and mission card describe Hubs, separate progress, and React plus Express', () => {
  assert.match(shellSource, /เกาะปัจจุบัน/)
  assert.match(shellSource, /ข้อมูลจำลอง · React \+ Express/)
  assert.match(missionSource, /LAB/)
  assert.match(missionSource, /QUIZ/)
  assert.match(missionSource, /Learning Hub/)
})
test('uses the world map as the only entry to the complete v3 course', () => {
  assert.match(appSource, /v3Islands/)
  assert.match(appSource, /V3IslandLab/)
  assert.match(appSource, /createV3IslandProgress/)
  assert.doesNotMatch(appSource, /readCurriculumMode/)
  assert.doesNotMatch(appSource, /CurriculumV3Page/)
  assert.doesNotMatch(appSource, /mode\.version === 'v3'/)
})