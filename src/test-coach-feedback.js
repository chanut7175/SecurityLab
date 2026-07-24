export function getPrimaryCoachRecovery(result, challenge) {
  if (!result?.ok || result.passed || !Array.isArray(result.results)) return null
  const tests = Array.isArray(challenge?.tests) ? challenge.tests : []
  const steps = Array.isArray(challenge?.guide?.steps) ? challenge.guide.steps : []
  for (const failed of result.results) {
    if (failed.passed) continue
    const source = tests.find((item) => item.id === failed.id || item.label === failed.label)
    const step = steps.find((item) => item.id === source?.guideStepId)
    if (step) return { guideStepId: step.id, title: step.title, message: `ลองกลับไปดู: ${step.title}` }
  }
  return null
}
