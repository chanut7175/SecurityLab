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

test('documents every typed operator flagged by the beginner audit', () => {
  const requiredSyntax = {
    'input-5-path': ['&&', 'filename.length > 0'],
    'auth-4-mfa': ['account.mfaVerified', '&&', '||'],
    'access-4-tenant': ['Array.filter()', 'function callback', '==='],
  }
  const exercises = labs.flatMap((lab) => lab.exercises)

  for (const [exerciseId, labels] of Object.entries(requiredSyntax)) {
    const exercise = exercises.find((item) => item.id === exerciseId)
    const explainLabels = exercise.syntax.map(([label]) => label)

    for (const label of labels) {
      assert.ok(explainLabels.includes(label), `${exerciseId}: Explain Box lacks ${label}`)
      assert.ok(exercise.learningContract.introducedSyntax.includes(label))
    }
  }
})
