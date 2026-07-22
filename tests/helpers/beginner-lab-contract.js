import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'

function compile(code, functionName) {
  return new Function(`${code}; return ${functionName};`)()
}

function changedLineCount(starterCode, solution) {
  const starterLines = starterCode.split('\n')
  const solutionLines = solution.split('\n')
  assert.equal(starterLines.length, solutionLines.length, 'starter and solution must keep the same scaffold')
  return starterLines.filter((line, index) => line !== solutionLines[index]).length
}

export function assertBeginnerLabContract(exercise, exerciseIndex) {
  const contract = exercise.learningContract
  const todoCount = (exercise.starterCode.match(/\/\/ TODO:/g) || []).length
  const expectedCompleteness = exerciseIndex === 0 ? 'guided' : 'practice'

  assert.equal(contract.starterCompleteness, expectedCompleteness, `${exercise.id}: completeness`)
  assert.equal(todoCount, contract.editablePoints, `${exercise.id}: TODO count`)
  assert.equal(
    changedLineCount(exercise.starterCode, exercise.solution),
    contract.editablePoints,
    `${exercise.id}: localized diff`,
  )
  if (exerciseIndex === 0) {
    assert.equal(contract.editablePoints, 1, `${exercise.id}: Guided Mission has one edit`)
  } else {
    assert.ok(contract.editablePoints <= 2, `${exercise.id}: Practice Mission has at most two edits`)
  }
  assert.doesNotMatch(exercise.solution, /\/\/ TODO:/)
  assert.doesNotMatch(exercise.solution, /\?\?|\?\.|\.\.\.|\.reduce\(|\s\?\s/)
  assert.doesNotMatch(exercise.solution, /if\s*\([^)]*\)\s*return/)

  for (const syntax of contract.introducedSyntax) {
    assert.ok(exercise.syntax.some(([label]) => label === syntax), `${exercise.id}: Explain Box lacks ${syntax}`)
  }

  const starterFunction = compile(exercise.starterCode, exercise.functionName)
  const starterResults = exercise.tests.map((testCase) => {
    let actual
    assert.doesNotThrow(() => {
      actual = starterFunction(...structuredClone(testCase.args))
    }, `${exercise.id}: starter must execute for ${testCase.label}`)
    return actual
  })
  assert.ok(
    starterResults.some((actual, index) => !isDeepStrictEqual(actual, exercise.tests[index].expected)),
    `${exercise.id}: starter must fail at least one Security test`,
  )

  const solutionFunction = compile(exercise.solution, exercise.functionName)
  exercise.tests.forEach((testCase) => {
    const actual = solutionFunction(...structuredClone(testCase.args))
    assert.deepEqual(actual, testCase.expected, `${exercise.id}: ${testCase.label}`)
  })
}
