export const V3_PROGRESS_KEY = 'secure-quest-curriculum-v3-session-v1'

function exerciseIds(curriculum) {
  return curriculum.chapters.flatMap((chapter) => (
    chapter.concepts.flatMap((concept) => concept.exercises.map((exercise) => exercise.id))
  ))
}

function buildChapterTotals(curriculum, completed) {
  return Object.fromEntries(curriculum.chapters.map((chapter) => {
    const ids = chapter.concepts.flatMap((concept) => (
      concept.exercises.map((exercise) => exercise.id)
    ))
    return [chapter.id, {
      completed: ids.filter((id) => completed.has(id)).length,
      total: ids.length,
    }]
  }))
}

export function createV3Progress(curriculum, completedIds = []) {
  const knownIds = new Set(exerciseIds(curriculum))
  const completed = new Set(completedIds.filter((id) => knownIds.has(id)))
  return {
    curriculum,
    knownIds,
    completed,
    total: knownIds.size,
    chapterTotals: buildChapterTotals(curriculum, completed),
    bossUnlocked: knownIds.size > 0 && completed.size === knownIds.size,
  }
}

export function recordV3Completion(progress, exerciseId, compileResult) {
  if (!progress.knownIds.has(exerciseId) || !compileResult?.accepted || !compileResult?.secure) {
    return progress
  }
  return createV3Progress(progress.curriculum, [...progress.completed, exerciseId])
}

export function readV3Progress(curriculum, storage = globalThis.sessionStorage) {
  try {
    const value = JSON.parse(storage?.getItem(V3_PROGRESS_KEY) ?? '{}')
    return createV3Progress(curriculum, Array.isArray(value.completed) ? value.completed : [])
  } catch {
    return createV3Progress(curriculum)
  }
}

export function writeV3Progress(progress, storage = globalThis.sessionStorage) {
  storage?.setItem(V3_PROGRESS_KEY, JSON.stringify({
    version: 1,
    completed: [...progress.completed],
  }))
}