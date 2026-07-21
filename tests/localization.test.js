import assert from 'node:assert/strict'
import test from 'node:test'

import { UI_COPY } from '../src/ui-copy.js'
import { finalProject, labs } from '../src/data/course.js'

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
