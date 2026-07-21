const BEFORE_FIELDS = ['input', 'output', 'example']
const STEP_FIELDS = ['title', 'instruction', 'syntax', 'why', 'checkpoint']

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

export function validateGuide(guide, { minSteps = 4, maxSteps = 8 } = {}) {
  if (!guide || typeof guide !== 'object') return ['guide must be an object']

  const errors = []
  if (!['walkthrough', 'practice'].includes(guide.mode)) {
    errors.push('mode must be walkthrough or practice')
  }

  for (const field of BEFORE_FIELDS) {
    if (!hasText(guide.beforeYouCode?.[field])) {
      errors.push(`beforeYouCode.${field} must contain text`)
    }
  }

  if (!Array.isArray(guide.steps) || guide.steps.length < minSteps || guide.steps.length > maxSteps) {
    errors.push(`steps must contain ${minSteps}-${maxSteps} items`)
  }

  for (const [index, step] of (guide.steps ?? []).entries()) {
    for (const field of STEP_FIELDS) {
      if (!hasText(step?.[field])) errors.push(`steps[${index}].${field} must contain text`)
    }
  }

  return errors
}

function numberedTodoMarkers(code) {
  return [...String(code).matchAll(/TODO\s+(\d+)/g)].map((match) => Number(match[1]))
}

export function validateCourseGuides(labs, finalProject, guides) {
  const labChallenges = labs.flatMap((lab) => lab.exercises.map((challenge) => ({ challenge, lab })))
  const activities = [...labChallenges, { challenge: finalProject, lab: null }]
  const expectedIds = new Set(activities.map(({ challenge }) => challenge.id))
  const errors = []

  for (const id of Object.keys(guides)) {
    if (!expectedIds.has(id)) errors.push(`${id}: guide has no matching activity`)
  }

  for (const { challenge, lab } of activities) {
    const guide = guides[challenge.id]
    if (!guide) {
      errors.push(`${challenge.id}: guide is missing`)
      continue
    }

    const minSteps = challenge.id === finalProject.id ? 6 : 4
    const maxSteps = challenge.id === finalProject.id ? 8 : 7
    for (const error of validateGuide(guide, { minSteps, maxSteps })) {
      errors.push(`${challenge.id}: ${error}`)
    }

    const expectedMode = challenge.example ? 'walkthrough' : 'practice'
    if (guide.mode !== expectedMode) errors.push(`${challenge.id}: mode must be ${expectedMode}`)

    if (!challenge.example) {
      const markers = numberedTodoMarkers(challenge.starterCode)
      const expectedMarkers = Array.from({ length: guide.steps.length }, (_, index) => index + 1)
      if (JSON.stringify(markers) !== JSON.stringify(expectedMarkers)) {
        errors.push(`${challenge.id}: numbered TODO markers must be 1-${guide.steps.length}`)
      }
    }

    if (lab?.number <= 2 && guide.steps.length < 5) {
      errors.push(`${challenge.id}: Labs 1-2 require at least 5 steps`)
    }
  }

  return errors
}
