import { createSimulationOutcome } from './simulation-outcome.js'

const clone = (value) => JSON.parse(JSON.stringify(value))

function readPath(value, path = '') {
  if (!path) return value
  return path.split('.').reduce((current, key) => current?.[key], value)
}

function actionDescriptor(exercise, action) {
  const descriptor = exercise.simulation.actions.find((item) => item.id === action.type)
  if (!descriptor || !exercise.simulation.supportedActions.includes(action.type)) {
    throw new Error(`Unsupported simulation action: ${action.type}`)
  }
  return descriptor
}

function requestFor(descriptor, action) {
  return {
    ...clone(descriptor.request ?? {}),
    ...clone(action.payload ?? {}),
  }
}

function resolveBinding(binding, context) {
  if (!binding || typeof binding !== 'object') return undefined
  if (binding.source === 'literal') return clone(binding.value)
  if (binding.source === 'request') return readPath(context.request, binding.path)
  if (binding.source === 'scenario') return readPath(context.scenario, binding.path)
  if (binding.source === 'state') return readPath(context.state, binding.path)
  if (binding.source === 'now') return context.state.now
  if (binding.source === 'mockDatabase') {
    return readPath(context.state.mockDatabase, binding.path)
  }
  if (binding.source === 'mockRecord') {
    const records = context.state.mockDatabase[binding.collection] ?? []
    const matchValue = resolveBinding(binding.matchSource, context)
    const record = records.find((item) => item[binding.matchField] === matchValue)
    return clone(record ?? binding.fallback ?? {})
  }
  throw new Error(`Unsupported simulation binding: ${binding.source}`)
}

function buildContext(exercise, state, action) {
  const descriptor = actionDescriptor(exercise, action)
  return {
    descriptor,
    request: requestFor(descriptor, action),
    scenario: exercise.simulation.scenario,
    state,
  }
}

export function createSimulationArgs({ exercise, state, action }) {
  const context = buildContext(exercise, state, action)
  return (context.descriptor.args ?? []).map((binding) => (
    clone(resolveBinding(binding, context))
  ))
}

function compare(actual, assertion, context) {
  const expected = assertion.expectedSource
    ? resolveBinding(assertion.expectedSource, context)
    : assertion.expected
  if (assertion.operator === 'equals') return actual === expected
  if (assertion.operator === 'notEquals') return actual !== expected
  if (assertion.operator === 'truthy') return Boolean(actual)
  if (assertion.operator === 'falsy') return !actual
  if (assertion.operator === 'greaterThan') return actual > expected
  if (assertion.operator === 'greaterOrEqual') return actual >= expected
  if (assertion.operator === 'includes') return Array.isArray(actual) && actual.includes(expected)
  return false
}

function redactRequest(request, fields) {
  const redacted = clone(request)
  for (const field of fields ?? []) {
    if (Object.hasOwn(redacted, field)) redacted[field] = '[REDACTED]'
  }
  return redacted
}

function applyEffects(database, descriptor, context, output) {
  const changes = []
  for (const effect of descriptor.effects ?? []) {
    const records = database[effect.collection] ?? []
    const matchValue = resolveBinding(effect.matchSource, context)
    const index = records.findIndex((item) => item[effect.matchField] === matchValue)
    const before = index >= 0 ? clone(records[index]) : null
    const after = { ...(before ?? { [effect.matchField]: matchValue }) }
    for (const [field, outputPath] of Object.entries(effect.fields ?? {})) {
      const nextValue = readPath(output, outputPath)
      if (nextValue !== undefined) after[field] = clone(nextValue)
    }
    if (index >= 0) records[index] = after
    else if (effect.createIfMissing !== false) records.push(after)
    database[effect.collection] = records
    changes.push({ before, after: clone(after) })
  }
  return changes
}

export function applySimulationOutput({ exercise, state, action, output }) {
  const context = buildContext(exercise, state, action)
  const database = clone(state.mockDatabase)
  const changes = applyEffects(database, context.descriptor, context, output)
  const securityFindings = (context.descriptor.assertions ?? [])
    .filter((assertion) => !compare(readPath(output, assertion.path), assertion, context))
    .map((assertion) => ({
      id: assertion.id,
      severity: assertion.severity ?? 'danger',
      message: assertion.message,
    }))
  const decisionAssertion = context.descriptor.assertions?.find((assertion) => (
    assertion.path === 'allowed' && typeof assertion.expected === 'boolean'
  ))
  const outcome = decisionAssertion
    ? createSimulationOutcome({
      request: redactRequest(context.request, exercise.simulation.redact),
      expectedAllowed: decisionAssertion.expected,
      actualAllowed: output?.allowed === true,
      requirement: decisionAssertion.message,
      securityFindings,
      databaseChanges: changes,
    })
    : null

  return {
    mockDatabase: database,
    trace: {
      browser: { action: action.type },
      request: redactRequest(context.request, exercise.simulation.redact),
      backendDecision: clone(output),
      databaseChanges: changes.length === 1 ? changes[0] : changes,
      response: { status: Number(output?.status ?? 500) },
      ui: { state: String(output?.uiState ?? (output?.allowed ? 'allowed' : 'ready')) },
      securityFindings,
    },
    outcome,
  }
}
