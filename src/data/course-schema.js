import { validateDataContract } from './data-contract.js'

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0
}
function asArray(value) {

  return Array.isArray(value) ? value : []
}

const PROGRESSION = [
  { level: 'guided', min: 1, max: 1 },
  { level: 'supported', min: 1, max: 2 },
  { level: 'applied', min: 2, max: 2 },
  { level: 'combined', min: 2, max: 3 },
  { level: 'independent', min: 3, max: 4 },
]

export function getQuizQuestionIds(islands) {
  return asArray(islands)
    .flatMap((island) => asArray(island?.quiz))
    .map((question) => question?.id)
    .filter(isText)
}

export function getLabIds(islands) {
  return asArray(islands)
    .flatMap((island) => asArray(island?.exercises))
    .map((exercise) => exercise?.id)
    .filter(isText)
}

function validateTheory(island, path, errors) {
  const sections = asArray(island?.theory?.sections)
  if (sections.length === 0) {
    errors.push(`${path}.theory.sections must not be empty`)
  }
  sections.forEach((section, index) => {
    if (!isText(section?.id) || !isText(section?.title) || asArray(section?.body).length === 0) {
      errors.push(`${path}.theory.sections[${index}] requires id, title, and body`)
    }
  })

  const mistakes = asArray(island?.commonMistakes)
  if (mistakes.length === 0) {
    errors.push(`${path}.commonMistakes must not be empty`)
  }
  mistakes.forEach((mistake, index) => {
    if (!isText(mistake?.id) || !isText(mistake?.title) || !isText(mistake?.explanation)) {
      errors.push(`${path}.commonMistakes[${index}] requires id, title, and explanation`)
    }
  })
}

function validateQuiz(island, path, errors) {
  const questions = asArray(island?.quiz)
  if (questions.length !== 5) {
    errors.push(`${path} must contain exactly 5 Quiz questions`)
  }

  questions.forEach((question, questionIndex) => {
    const questionPath = `${path}.quiz[${questionIndex}]`
    if (!isText(question?.id) || !isText(question?.prompt) || !isText(question?.explanation)) {
      errors.push(`${questionPath} requires id, prompt, and explanation`)
    }

    const choices = asArray(question?.choices)
    if (choices.length !== 4) {
      errors.push(`${questionPath} must contain exactly 4 choices`)
    }
    if (!choices.some((choice) => choice?.id === question?.correctChoiceId)) {
      errors.push(`${questionPath}.correctChoiceId must match one choice`)
    }
    choices.forEach((choice, choiceIndex) => {
      if (!isText(choice?.id) || !isText(choice?.text) || !isText(choice?.feedback)) {
        errors.push(`${questionPath}.choices[${choiceIndex}] requires id, text, and feedback`)
      }
    })
  })
}

function validateLearningContract(exercise, exerciseIndex, path, errors) {
  const contract = exercise?.learningContract
  if (!contract || typeof contract !== 'object') {
    errors.push(`${path}.learningContract is required`)
    return
  }

  for (const field of ['securityDecision', 'insecureBehavior', 'secureBehavior']) {
    if (!isText(contract[field])) {
      errors.push(`${path}.learningContract.${field} must contain text`)
    }
  }

  const progression = PROGRESSION[exerciseIndex]
  if (exercise?.progressionLevel !== progression?.level) {
    errors.push(`${path}.progressionLevel must be ${progression?.level}`)
  }

  const markerIds = [...String(exercise?.starterCode ?? '').matchAll(/\/\/\s*TODO\(([^)]+)\):/g)]
    .map((match) => match[1])
  const editableRegions = asArray(exercise?.editableRegions)
  if (!Number.isInteger(contract.editablePoints) || contract.editablePoints < 1 || contract.editablePoints > 4) {
    errors.push(`${path}.learningContract.editablePoints must be an integer from 1 to 4`)
  }
  if (contract.editablePoints !== markerIds.length || contract.editablePoints !== editableRegions.length) {
    errors.push(`${path}.learningContract.editablePoints must equal TODO markers and editable regions`)
  }
  if (new Set(markerIds).size !== markerIds.length) {
    errors.push(`${path}.starterCode TODO marker IDs must be unique`)
  }
  if (markerIds.some((id, index) => editableRegions[index]?.id !== id)) {
    errors.push(`${path}.editableRegions must follow stable TODO marker IDs`)
  }

  const insideGuidance = markerIds.length >= progression.min && markerIds.length <= progression.max
  if (!insideGuidance) {
    const rationale = exercise?.progressionRationale
    if (progression.level === 'guided' || !isText(rationale?.securityReason) || rationale?.singleDecision !== true) {
      errors.push(`${path}.progression edits must stay in guidance or include a single-decision security rationale`)
    }
  }
  const expectedCompleteness = exerciseIndex === 0 ? 'guided' : 'practice'
  if (contract.starterCompleteness !== expectedCompleteness) {
    errors.push(`${path}.learningContract.starterCompleteness must be ${expectedCompleteness}`)
  }
  if (asArray(contract.introducedSyntax).length === 0 || !contract.introducedSyntax.every(isText)) {
    errors.push(`${path}.learningContract.introducedSyntax must contain syntax labels`)
  }
}

function validateGuideCoachLinks(exercise, path, errors) {
  const steps = asArray(exercise?.guide?.steps)
  const editableIds = new Set(asArray(exercise?.editableRegions).map((region) => region?.id))
  const stepIds = new Set()
  steps.forEach((step, index) => {
    const stepPath = `${path}.guide.steps[${index}]`
    if (!isText(step?.id) || stepIds.has(step.id)) errors.push(`${stepPath}.id must be unique and contain text`)
    stepIds.add(step?.id)
    for (const field of ['title', 'instruction', 'syntax', 'syntaxMeaning', 'why', 'checkpoint']) {
      if (!isText(step?.[field])) errors.push(`${stepPath}.${field} must contain text`)
    }
    if (step?.editablePointId !== undefined && !editableIds.has(step.editablePointId)) {
      errors.push(`${stepPath}.editablePointId must reference a declared editable region`)
    }
  })
  asArray(exercise?.tests).forEach((testCase, index) => {
    if (testCase?.guideStepId !== undefined && !stepIds.has(testCase.guideStepId)) {
      errors.push(`${path}.tests[${index}].guideStepId must reference a declared guide step`)
    }
  })
}
function validateCoach(exercise, path, errors) {
  if (exercise?.coach === undefined) return
  if (!exercise.coach || typeof exercise.coach !== 'object' || Array.isArray(exercise.coach)) {
    errors.push(`${path}.coach must be an object`)
    return
  }

  for (const key of Object.keys(exercise.coach)) {
    if (key !== 'edits') {
      errors.push(`${path}.coach.${key} is not supported`)
    }
  }

  const edits = exercise.coach.edits
  if (!edits || typeof edits !== 'object' || Array.isArray(edits)) {
    errors.push(`${path}.coach.edits must be an object`)
    return
  }

  const editableIds = new Set(asArray(exercise?.editableRegions).map((region) => region?.id))
  for (const [editId, metadata] of Object.entries(edits)) {
    const editPath = `${path}.coach.edits.${editId}`
    if (!editableIds.has(editId)) {
      errors.push(`${editPath} must reference a declared editable region`)
    }
    if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
      errors.push(`${editPath} must be an object`)
      continue
    }
    for (const key of Object.keys(metadata)) {
      if (!['unsafeCode', 'prompt'].includes(key)) {
        errors.push(`${editPath}.${key} is not supported`)
      }
    }
    for (const field of ['unsafeCode', 'prompt']) {
      if (Object.hasOwn(metadata, field) && !isText(metadata[field])) {
        errors.push(`${editPath}.${field} must contain text`)
      }
    }
  }
}

function validateLabs(island, path, errors) {
  const exercises = asArray(island?.exercises)
  if (exercises.length !== 5) {
    errors.push(`${path} must contain exactly 5 Labs`)
  }

  exercises.forEach((exercise, exerciseIndex) => {
    const exercisePath = `${path}.exercises[${exerciseIndex}]`
    if (!isText(exercise?.id) || !isText(exercise?.title) || !isText(exercise?.functionName)) {
      errors.push(`${exercisePath} requires id, title, and functionName`)
    }
    if (!['browser', 'server'].includes(exercise?.layer)) {
      errors.push(`${exercisePath}.layer must be browser or server`)
    }
    if (!exercise?.guide || typeof exercise.guide !== 'object') {
      errors.push(`${exercisePath}.guide is required`)
    }
    const preview = exercise?.simulation?.preview
    if (!exercise?.simulation || !Array.isArray(preview?.args) || !Object.hasOwn(preview, 'expected')) {
      errors.push(`${exercisePath}.simulation.preview requires args and expected`)
    }
    validateLearningContract(exercise, exerciseIndex, exercisePath, errors)
    validateCoach(exercise, exercisePath, errors)
    if (asArray(exercise?.guide?.steps).some((step) => step?.id || step?.editablePointId) || asArray(exercise?.tests).some((testCase) => testCase?.guideStepId)) {
      validateGuideCoachLinks(exercise, exercisePath, errors)
    }
    errors.push(...validateDataContract(exercise, exercisePath))
  })
}

export function validateCourse(islands) {
  const errors = []
  const records = asArray(islands)

  if (records.length !== 5) {
    errors.push('course must contain exactly 5 islands')
  }

  records.forEach((island, islandIndex) => {
    const path = `islands[${islandIndex}]`
    if (!isText(island?.id) || !Number.isInteger(island?.number) || !isText(island?.worldName)) {
      errors.push(`${path} requires id, number, and worldName`)
    }
    if (!isText(island?.overview)) {
      errors.push(`${path}.overview is required`)
    }
    validateTheory(island, path, errors)
    validateQuiz(island, path, errors)
    validateLabs(island, path, errors)
  })

  const ids = [
    ...records.map((island) => island?.id).filter(isText),
    ...getQuizQuestionIds(records),
    ...getLabIds(records),
  ]
  if (new Set(ids).size !== ids.length) {
    errors.push('course IDs must be unique')
  }

  return errors
}
