import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { labs } from '../src/data/course.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const consoleSource = readFileSync(new URL('../src/components/game/CodeBattleConsole.jsx', import.meta.url), 'utf8')

test('keeps all 25 Labs inside the approved beginner contract', () => {
  const exercises = labs.flatMap((lab) => lab.exercises)
  assert.equal(exercises.length, 25)

  labs.forEach((lab) => {
    lab.exercises.forEach((exercise, exerciseIndex) => {
      assertBeginnerLabContract(exercise, exerciseIndex)
    })
    assert.equal(lab.exercises[0].learningContract.starterCompleteness, 'guided')
    assert.ok(lab.exercises.slice(1).every(
      (exercise) => exercise.learningContract.starterCompleteness === 'practice',
    ))
  })
})

test('labels syntax help as the beginner Explain Box', () => {
  assert.match(appSource, /Explain Box/)
  assert.match(appSource, /JavaScript ที่ใช้วันนี้/)
  assert.doesNotMatch(appSource, />Syntax Lens</)
  assert.match(consoleSource, /VULNERABLE STARTER/)
})
