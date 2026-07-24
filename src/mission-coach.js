export function getInitialCoachStepId(challenge) {
  return challenge?.guide?.steps?.[0]?.id ?? null
}

export function getCoachStep(challenge, stepId) {
  const steps = challenge?.guide?.steps
  if (!Array.isArray(steps) || steps.length === 0) return null
  const index = steps.findIndex((step) => step.id === stepId)
  if (index < 0) return null
  const step = steps[index]
  return { step, index, total: steps.length, editablePoint: step.editablePointId ?? null }
}
