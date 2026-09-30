import { finalProject, labs } from '../../data/course.js'
import { curriculumV3 } from './index.js'

export const v3Islands = Object.freeze(curriculumV3.chapters.map((chapter, index) => {
  const island = labs[index]
  const concepts = chapter.concepts

  return Object.freeze({
    ...island,
    chapterId: chapter.id,
    title: chapter.title,
    worldName: chapter.title,
    description: `ฝึก ${concepts.map((concept) => concept.title).join(', ')}`,
    skills: concepts.map((concept) => concept.title),
    concepts,
    exercises: concepts.flatMap((concept) => concept.exercises),
  })
}))

export function resolveV3ConceptLocation(search = globalThis.location?.search ?? '') {
  const conceptId = new URLSearchParams(search).get('concept')
  if (!conceptId) return null

  const islandIndex = v3Islands.findIndex((island) => (
    island.concepts.some((concept) => concept.id === conceptId)
  ))
  return islandIndex === -1 ? null : { conceptId, islandIndex }
}

export function createV3IslandProgress(v3Progress, quizProgress) {
  const finalComplete = quizProgress.completed.has(finalProject.id)
  const completed = new Set(v3Progress.completed)
  if (finalComplete) completed.add(finalProject.id)

  const quizXp = quizProgress.correctQuizQuestions.length * 10
  const labXp = v3Progress.completed.size * 100
  const finalXp = finalComplete ? 500 : 0

  return {
    ...quizProgress,
    items: [...completed],
    completed,
    cleared: v3Progress.completed.size + Number(finalComplete),
    total: v3Progress.total + 1,
    xp: labXp + quizXp + finalXp,
  }
}
