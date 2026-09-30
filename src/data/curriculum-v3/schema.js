import { validateScenarioPolicy } from './scenario-policy.js'
import { validateLearnerContract } from './learner-contract.js'

export const EXERCISE_STAGES = Object.freeze([
  'worked-example',
  'guided-copy',
  'reduced-guidance',
  'edge-cases',
  'independent-adaptation',
])

export const PREVIEW_FAMILIES = Object.freeze([
  'form-database',
  'request-query',
  'rendered-content',
  'access-console',
  'session-console',
  'delivery-console',
])

const text = (value) => typeof value === 'string' && value.trim().length > 0
const object = (value) => value && typeof value === 'object' && !Array.isArray(value)

export function validateV3Exercise(exercise) {
  const errors = []
  if (!object(exercise)) return ['exercise must be an object']

  for (const key of [
    'id',
    'chapterId',
    'conceptId',
    'stage',
    'title',
    'story',
    'securityDecision',
    'protectedAsset',
    'threat',
  ]) {
    if (!text(exercise[key])) errors.push(`${key} is required`)
  }
  if (!text(exercise.trustBoundary)) errors.push('trustBoundary is required')
  if (!Array.isArray(exercise.relatedTerms) || exercise.relatedTerms.length === 0) {
    errors.push('relatedTerms requires at least 1 item')
  }
  if (!object(exercise.guidance)) {
    errors.push('guidance is required')
  } else {
    if (!Array.isArray(exercise.guidance.hints) || exercise.guidance.hints.length < 2) errors.push('guidance.hints requires at least 2 items')
    if (!text(exercise.guidance.strategy)) errors.push('guidance.strategy is required')
    if (!text(exercise.guidance.solutionExplanation)) errors.push('guidance.solutionExplanation is required')
  }
  if (!EXERCISE_STAGES.includes(exercise.stage)) errors.push('stage must be supported')
  if (!Array.isArray(exercise.rules) || exercise.rules.length < 2) {
    errors.push('rules requires at least 2 items')
  }

  for (const layer of ['frontend', 'backend']) {
    const file = exercise.files?.[layer]
    if (!object(file) || file.language !== 'javascript' || !text(file.source) || typeof file.editable !== 'boolean') {
      errors.push(`files.${layer} requires javascript source and editable`)
    }
  }
  const editableCount = ['frontend', 'backend'].filter((layer) => exercise.files?.[layer]?.editable).length
  if (editableCount < 1) errors.push('at least one file must be editable')
  if (!text(exercise.entrypoints?.backend)) errors.push('entrypoints.backend is required')
  if (!object(exercise.mockDatabase?.schema)) errors.push('mockDatabase.schema is required')
  if (!object(exercise.mockDatabase?.seed)) errors.push('mockDatabase.seed is required')
  if (!text(exercise.simulation?.adapter)) errors.push('simulation.adapter is required')
  if (!object(exercise.simulation?.scenario)) errors.push('simulation.scenario is required')
  if (!Array.isArray(exercise.simulation?.supportedActions) || exercise.simulation.supportedActions.length === 0) {
    errors.push('simulation.supportedActions requires at least one action')
  }
  if (!PREVIEW_FAMILIES.includes(exercise.simulation?.previewFamily)) {
    errors.push('simulation.previewFamily must be supported')
  }
  if (!Array.isArray(exercise.simulation?.actions) || exercise.simulation.actions.length === 0) {
    errors.push('simulation.actions requires at least one action')
  } else {
    const actionIds = exercise.simulation.actions.map((action) => action?.id)
    if (actionIds.some((id) => !text(id))) errors.push('simulation action id is required')
    if (exercise.simulation.actions.some((action) => !text(action?.label))) errors.push('simulation action label is required')
    if (new Set(actionIds).size !== actionIds.length) errors.push('simulation action ids must be unique')
    if (exercise.simulation.supportedActions?.some((id) => !actionIds.includes(id))) errors.push('supportedActions must have action descriptors')
  }
  if (!Array.isArray(exercise.behaviorTests) || exercise.behaviorTests.length === 0) {
    errors.push('behaviorTests requires at least one test')
  }
  if (!Array.isArray(exercise.securityTests) || exercise.securityTests.length === 0) {
    errors.push('securityTests requires at least one test')
  }
  if (!object(exercise.officialSolution) || !text(exercise.officialSolution.frontend) || !text(exercise.officialSolution.backend)) {
    errors.push('officialSolution requires frontend and backend source')
  }

  errors.push(...validateLearnerContract(exercise.learnerContract))

  if (exercise.scenarioPolicy !== undefined) {
    errors.push(...validateScenarioPolicy(exercise.scenarioPolicy))
  }

  if (exercise.stage === 'worked-example') {
    for (const marker of ['WHAT:', 'WHY:', 'TRY:']) {
      if (!exercise.files?.backend?.source?.includes(marker) && !exercise.files?.frontend?.source?.includes(marker)) {
        errors.push(`worked example requires ${marker.replace(':', '')}`)
      }
    }
  }
  return errors
}

export function validateV3Concept(concept) {
  const errors = []
  if (!object(concept)) return ['concept must be an object']
  if (!text(concept.id)) errors.push('concept.id is required')
  if (!text(concept.chapterId)) errors.push('concept.chapterId is required')
  if (!text(concept.simulationAdapter)) errors.push('concept.simulationAdapter is required')
  if (!Array.isArray(concept.exercises) || concept.exercises.length !== 5) {
    errors.push('concept requires exactly 5 exercises')
  }
  const stages = (concept.exercises ?? []).map((exercise) => exercise?.stage)
  if (new Set(stages).size !== stages.length) errors.push('concept requires a unique stage per exercise')
  if (EXERCISE_STAGES.some((stage) => !stages.includes(stage))) {
    errors.push('concept must include every ordered stage')
  }
  for (const exercise of concept.exercises ?? []) {
    for (const error of validateV3Exercise(exercise)) {
      errors.push(`${exercise?.id ?? 'exercise'}: ${error}`)
    }
    if (exercise?.conceptId !== concept.id) errors.push(`${exercise?.id}: conceptId must match concept`)
  }
  return errors
}

export function validateV3Curriculum(curriculum) {
  const errors = []
  if (!object(curriculum)) return ['curriculum must be an object']
  if (curriculum.version !== 3) errors.push('curriculum.version must be 3')
  if (!Array.isArray(curriculum.chapters) || curriculum.chapters.length !== 5) {
    errors.push('curriculum requires exactly 5 chapters')
  }

  const chapterIds = new Set()
  const conceptIds = new Set()
  const exerciseIds = new Set()

  for (const chapter of curriculum.chapters ?? []) {
    if (!text(chapter?.id)) errors.push('chapter.id is required')
    if (!text(chapter?.title)) errors.push(`${chapter?.id ?? 'chapter'}: title is required`)
    if (chapterIds.has(chapter?.id)) errors.push(`duplicate chapter id: ${chapter.id}`)
    chapterIds.add(chapter?.id)
    if (!Array.isArray(chapter?.concepts) || chapter.concepts.length !== 5) {
      errors.push(`${chapter?.id ?? 'chapter'}: requires exactly 5 concepts`)
    }

    for (const concept of chapter?.concepts ?? []) {
      if (conceptIds.has(concept?.id)) errors.push(`duplicate concept id: ${concept.id}`)
      conceptIds.add(concept?.id)
      if (concept?.chapterId !== chapter.id) {
        errors.push(`${concept?.id ?? 'concept'}: chapterId must match chapter`)
      }
      for (const error of validateV3Concept(concept)) {
        errors.push(`${concept?.id ?? 'concept'}: ${error}`)
      }
      for (const exercise of concept?.exercises ?? []) {
        if (exerciseIds.has(exercise?.id)) {
          errors.push(`duplicate exercise id: ${exercise.id}`)
        }
        exerciseIds.add(exercise?.id)
      }
    }
  }

  if (conceptIds.size !== 25) errors.push('curriculum requires exactly 25 unique concepts')
  if (exerciseIds.size !== 125) errors.push('curriculum requires exactly 125 unique exercises')
  return errors
}
