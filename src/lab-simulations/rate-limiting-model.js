import { createSimulationOutcome } from './simulation-outcome.js'

const clone = (value) => JSON.parse(JSON.stringify(value))

function currentRecord(exercise, state) {
  const identity = exercise.simulation.scenario.identity
  return state.mockDatabase.attempts.find((item) => item.identity === identity) ?? {
    identity,
    failures: 0,
    lockedUntil: 0,
  }
}

export function createRateLimitArgs({ exercise, state, action }) {
  return [
    clone(currentRecord(exercise, state)),
    { credentialsValid: action.type === 'LOGIN_SUCCESS' },
    state.now,
    clone(exercise.simulation.scenario.policy),
  ]
}

export function applyRateLimitOutput({
  exercise,
  state,
  action,
  output,
}) {
  const before = currentRecord(exercise, state)
  const after = {
    identity: before.identity,
    failures: Number.isInteger(output.failures) ? output.failures : before.failures,
    lockedUntil: Number.isFinite(output.lockedUntil)
      ? output.lockedUntil
      : before.lockedUntil,
  }
  const attempts = [
    ...state.mockDatabase.attempts.filter(
      (item) => item.identity !== before.identity,
    ),
    after,
  ]
  const policy = exercise.simulation.scenario.policy
  const securityFindings = []
  if (
    action.type === 'LOGIN_FAILURE'
    && after.failures >= policy.maxFailures
    && after.lockedUntil <= state.now
  ) {
    securityFindings.push({
      id: 'threshold-not-locked',
      severity: 'danger',
      message: 'จำนวนครั้งถึงขีดจำกัดแล้ว แต่ Backend ยังไม่สร้างช่วงล็อก',
    })
  }
  if (state.now < before.lockedUntil && output.allowed === true) {
    securityFindings.push({
      id: 'active-lock-bypassed',
      severity: 'danger',
      message: 'Request ผ่านได้ทั้งที่ identity ยังอยู่ในช่วงล็อก',
    })
  }
  const expectedAllowed = action.type === 'LOGIN_SUCCESS'
    ? state.now >= before.lockedUntil
    : false
  const outcome = createSimulationOutcome({
    request: {
      identity: before.identity,
      credentialsValid: action.type === 'LOGIN_SUCCESS',
    },
    expectedAllowed,
    actualAllowed: output.allowed === true,
    requirement: expectedAllowed ? 'ต้องอนุญาตให้เข้าสู่ระบบเมื่อไม่ถูกล็อก' : 'ต้องปฏิเสธคำขอที่ผิดหรืออยู่ในช่วงล็อก',
    securityFindings,
    databaseChanges: [{ before, after }],
  })

  return {
    mockDatabase: { ...clone(state.mockDatabase), attempts },
    trace: {
      browser: { action: action.type },
      request: {
        identity: before.identity,
        credentialsValid: action.type === 'LOGIN_SUCCESS',
      },
      backendDecision: {
        allowed: output.allowed === true,
        reason: String(output.reason ?? 'UNKNOWN'),
        now: state.now,
        policy,
      },
      databaseChanges: { before: clone(before), after: clone(after) },
      response: { status: Number(output.status ?? 500) },
      ui: {
        state: after.lockedUntil > state.now
          ? 'locked'
          : output.allowed
            ? 'authenticated'
            : 'ready',
      },
      securityFindings,
    },
    outcome,
  }
}
