import { validateDataContract } from './data-contract.js'

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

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

function validateLearningContract(exercise, path, errors) {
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

  if (![1, 2].includes(contract.editablePoints)) {
    errors.push(`${path}.learningContract.editablePoints must be 1 or 2`)
  }
  if (!['guided', 'practice'].includes(contract.starterCompleteness)) {
    errors.push(`${path}.learningContract.starterCompleteness must be guided or practice`)
  }
  if (asArray(contract.introducedSyntax).length === 0 || !contract.introducedSyntax.every(isText)) {
    errors.push(`${path}.learningContract.introducedSyntax must contain syntax labels`)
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
    validateLearningContract(exercise, exercisePath, errors)
    if (exercise?.dataContract) {
      errors.push(...validateDataContract(exercise, exercisePath))
    }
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
