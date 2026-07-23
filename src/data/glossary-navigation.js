export function createExerciseIndex(labs) {
  const index = new Map()

  labs.forEach((lab, labIndex) => {
    lab.exercises.forEach((exercise, exerciseIndex) => {
      index.set(exercise.id, {
        exerciseId: exercise.id,
        labIndex,
        exerciseIndex,
        label: `Lab ${lab.number} · Mission ${exerciseIndex + 1} — ${exercise.title}`,
      })
    })
  })

  return index
}

export function resolveRelatedLab(exerciseId, exerciseIndex) {
  return exerciseIndex.get(exerciseId) ?? null
}
