import { inputValidationScenarios as base } from './input-validation-scenarios.js'

function addCases(policy, accepted = [], rejected = []) {
  const cases = [...policy.cases]
  for (const [index, input] of accepted.entries()) {
    cases.push({ id: `${policy.id}-regression-accepted-${index + 1}`, label: 'Regression accepted boundary', kind: 'boundary-equal', input, expectedAllowed: true, covers: ['policy'] })
  }
  for (const [index, input] of rejected.entries()) {
    cases.push({ id: `${policy.id}-regression-rejected-${index + 1}`, label: 'Regression rejected boundary', kind: 'policy-bypass', input, expectedAllowed: false, covers: ['policy'] })
  }
  return { ...policy, cases }
}

export const inputValidationScenarios = [
  addCases(base[0], [], [{ name: ' X ', age: 20 }]),
  addCases(base[1], [{ quantity: 10, postalCode: '10110' }], [{ quantity: 2, postalCode: 'ABCDE' }]),
  addCases(base[2], [], [{ subject: '  abc  ', message: '12345678901234567890' }, { subject: 'Help!', message: `  ${'x'.repeat(19)}  ` }]),
  addCases(base[3], [{ partnerId: 'partner-b', seatCount: 50 }], [{ partnerId: 'partner-c', seatCount: 5 }, { partnerId: 'partner-a', seatCount: 51 }]),
  addCases(base[4], [{ command: 'status', timeoutSeconds: 30 }, { command: 'version', timeoutSeconds: 5 }], [{ command: 'debug', timeoutSeconds: 5 }, { command: 'health', timeoutSeconds: 31 }]),
]
