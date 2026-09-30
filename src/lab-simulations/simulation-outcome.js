const clone = (value) => structuredClone(value ?? null)

export function createSimulationOutcome({
  request = {},
  expectedAllowed,
  actualAllowed,
  requirement = '',
  securityFindings = [],
  databaseChanges = [],
}) {
  const passed = securityFindings.length === 0 && expectedAllowed === actualAllowed
  const kind = passed
    ? expectedAllowed ? 'allowed-pass' : 'denied-pass'
    : expectedAllowed ? 'allowed-fail' : 'denied-fail'

  return {
    kind,
    passed,
    expectedAllowed: expectedAllowed === true,
    actualAllowed: actualAllowed === true,
    request: clone(request),
    requirement,
    securityFindings: clone(securityFindings),
    databaseChanges: clone(databaseChanges),
  }
}
