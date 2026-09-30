import { EXERCISE_STAGES } from './schema.js'

const clone = (value) => JSON.parse(JSON.stringify(value))

export function createV3Concept({
  id,
  chapterId,
  title,
  simulationAdapter,
  scenarios,
  createExercise,
}) {
  if (!Array.isArray(scenarios) || scenarios.length !== EXERCISE_STAGES.length) {
    throw new Error('createV3Concept requires exactly five scenarios')
  }
  if (typeof createExercise !== 'function') {
    throw new Error('createV3Concept requires createExercise')
  }

  const exercises = scenarios.map((sourceScenario, index) => {
    const stage = EXERCISE_STAGES[index]
    const exercise = createExercise({
      scenario: clone(sourceScenario),
      stage,
      index,
    })
    return {
      ...exercise,
      chapterId,
      conceptId: id,
      stage,
    }
  })

  return Object.freeze({
    id,
    chapterId,
    title,
    simulationAdapter,
    exercises,
  })
}
