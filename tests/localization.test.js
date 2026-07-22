import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'

import * as uiCopyModule from '../src/ui-copy.js'
import { finalProject, labs } from '../src/data/course.js'

const { UI_COPY } = uiCopyModule
const getVictoryFeedback = uiCopyModule.getVictoryFeedback ?? (() => 'missing-victory-feedback')
const thaiText = /[\u0E00-\u0E7F]/

test('every UI copy value contains Thai text', () => {
  for (const value of Object.values(UI_COPY)) {
    assert.match(value, thaiText)
  }
})

test('every exercise and Final Project test label contains Thai text', () => {
  const activities = [...labs.flatMap((lab) => lab.exercises), finalProject]

  for (const activity of activities) {
    for (const testCase of activity.tests) {
      assert.match(testCase.label, thaiText, `${activity.id}: ${testCase.label}`)
    }
  }
})

test('distinguishes a new reward from an already-cleared rerun', () => {
  assert.equal(getVictoryFeedback(true, false), 'รับ +100 XP')
  assert.equal(getVictoryFeedback(true, true), 'รับ +500 XP')
  assert.equal(getVictoryFeedback(false, false), 'ภารกิจนี้ผ่านแล้ว — รอบนี้ไม่ได้รับ XP เพิ่ม')
  assert.equal(getVictoryFeedback(false, true), 'ภารกิจนี้ผ่านแล้ว — รอบนี้ไม่ได้รับ XP เพิ่ม')

  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /newlyCompleted:\s*!isComplete/)
  assert.match(app, /getVictoryFeedback\(result\.newlyCompleted, project\)/)
})
