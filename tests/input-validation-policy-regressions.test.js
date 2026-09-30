import test from 'node:test'
import assert from 'node:assert/strict'

import { inputValidationConcept } from '../src/data/curriculum-v3/chapters/untrusted-input/index.js'
import { executeLabCompile } from '../src/lab-runtime/lab-runtime-engine.js'

function compile(exercise, backend) {
  return executeLabCompile({
    files: { backend: { source: backend } },
    entrypoint: exercise.entrypoints.backend,
    behaviorTests: exercise.behaviorTests,
    securityTests: exercise.securityTests,
  })
}

const mutations = [
  ['profile requires trimmed name length', 0, (source) => source.replace('input.name.trim().length >= 2', 'input.name.length >= 2')],
  ['checkout requires numeric post code and maximum quantity', 1, (source) => source.replace('/^\\d{5}$/.test(input.postalCode)', 'input.postalCode.length === 5').replace('input.quantity <= 10', 'input.quantity <= 60')],
  ['ticket requires subject and message trimmed lower limits', 2, (source) => source.replace('input.subject.trim().length >= 5', 'input.subject.trim().length >= 2').replace('input.message.trim().length >= 20', 'input.message.trim().length >= 10')],
  ['partner allows only declared IDs and maximum seats', 3, (source) => source.replace("['partner-a', 'partner-b']", "['partner-a', 'partner-b', 'partner-c']").replace('input.seatCount <= 50', 'input.seatCount <= 60')],
  ['console allows only declared commands and maximum timeout', 4, (source) => source.replace("['status', 'health', 'version']", "['status', 'health', 'version', 'debug']").replace('input.timeoutSeconds <= 30', 'input.timeoutSeconds <= 60')],
]

for (const [label, index, mutate] of mutations) {
  test(label, () => {
    const exercise = inputValidationConcept.exercises[index]
    const result = compile(exercise, mutate(exercise.officialSolution.backend))
    assert.equal(result.accepted, true)
    assert.equal(result.secure, false)
  })
}
