import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'
import { assertionMatches, validateDataContract } from '../../src/data/data-contract.js'
import { validateEditableRegions } from '../../src/editable-regions.js'

function compile(code, functionName) {
  return new Function(`${code}; return ${functionName};`)()
}

function isDeepPartialMatch(actual, partial) {
  if (!partial || typeof partial !== 'object' || Array.isArray(partial)) {
    return isDeepStrictEqual(actual, partial)
  }
  if (!actual || typeof actual !== 'object') return false
  return Object.entries(partial).every(([key, value]) => isDeepPartialMatch(actual[key], value))
}

const PROGRESSION = {
  guided: { min: 1, max: 1 },
  supported: { min: 1, max: 2 },
  applied: { min: 2, max: 2 },
  combined: { min: 2, max: 3 },
  independent: { min: 3, max: 4 },
}

export function assertBeginnerLabContract(exercise, exerciseIndex) {
  const contract = exercise.learningContract
  const markerIds = [...exercise.starterCode.matchAll(/\/\/\s*TODO\(([^)]+)\):/g)].map((match) => match[1])
  const expectedLevel = ['guided', 'supported', 'applied', 'combined', 'independent'][exerciseIndex]
  const progression = PROGRESSION[exercise.progressionLevel]

  assert.equal(exercise.progressionLevel, expectedLevel, `${exercise.id}: progression level`)
  assert.ok(progression, `${exercise.id}: known progression level`)
  assert.equal(markerIds.length, exercise.editableRegions.length, `${exercise.id}: marker count`)
  assert.deepEqual(markerIds, exercise.editableRegions.map((region) => region.id), `${exercise.id}: stable edit IDs`)
  const withinGuidance = markerIds.length >= progression.min && markerIds.length <= progression.max
  if (!withinGuidance) {
    assert.notEqual(exercise.progressionLevel, 'guided', `${exercise.id}: Guided cannot use an exception`)
    assert.ok(exercise.progressionRationale?.securityReason, `${exercise.id}: exception security reason`)
    assert.equal(exercise.progressionRationale?.singleDecision, true, `${exercise.id}: exception stays one decision`)
  }
  assert.ok(markerIds.length <= 4, `${exercise.id}: hard maximum four edits`)
  assert.equal(contract.editablePoints, markerIds.length, `${exercise.id}: learning contract edit count`)
  assert.equal(contract.starterCompleteness, exerciseIndex === 0 ? 'guided' : 'practice', `${exercise.id}: completeness`)
  assert.ok(exercise.editableRegions.every((region) => region.securityRole?.trim()), `${exercise.id}: every edit has a security role`)

  const schemaErrors = validateDataContract(exercise, exercise.id)
  assert.deepEqual(schemaErrors, [], `${exercise.id}: valid versioned Data Contract`)

  const semantic = validateEditableRegions(exercise)
  assert.equal(semantic.valid, true, `${exercise.id}: ${semantic.errors.join('; ')}`)
  assert.doesNotMatch(exercise.solution, /\/\/\s*TODO\(/)
  assert.doesNotMatch(exercise.solution, /\?\?|\?\.|\.\.\.|\.reduce\(|\s\?\s/)
  assert.doesNotMatch(exercise.solution, /if\s*\([^)]*\)\s*return/)

  for (const syntax of contract.introducedSyntax) {
    assert.ok(exercise.syntax.some(([label]) => label === syntax), `${exercise.id}: Explain Box lacks ${syntax}`)
  }

  const starterFunction = compile(exercise.starterCode, exercise.functionName)
  const starterResults = new Map(exercise.tests.map((testCase) => {
    let actual
    assert.doesNotThrow(() => {
      actual = starterFunction(...structuredClone(testCase.args))
    }, `${exercise.id}: Starter executes ${testCase.id}`)
    return [testCase.id, actual]
  }))
  for (const behavior of exercise.dataContract.knownVulnerableBehaviors) {
    assert.ok(behavior.caseIds.some((caseId) => (
      isDeepPartialMatch(starterResults.get(caseId), behavior.observedOutput)
    )), `${exercise.id}: observes ${behavior.id}`)
  }

  const solutionFunction = compile(exercise.solution, exercise.functionName)
  exercise.tests.forEach((testCase) => {
    const actual = solutionFunction(...structuredClone(testCase.args))
    assert.deepEqual(actual, testCase.expected, `${exercise.id}: ${testCase.id}`)
    const branch = exercise.dataContract.branches.find((item) => item.id === testCase.expectedBranchId)
    assert.equal(assertionMatches({
      assertion: branch.expected,
      output: actual,
      dataContract: exercise.dataContract,
      args: testCase.args,
    }), true, `${exercise.id}: ${testCase.id} satisfies ${branch.id}`)
  })
}
