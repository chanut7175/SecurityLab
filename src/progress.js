import { finalProject, labs } from './data/course.js'
import { labIds, quizQuestionIds } from './data/islands/index.js'

export const PROGRESS_KEY = 'secure-quest-progress-session-v2'

const validLabIds = new Set(labIds)
const validQuizIds = new Set(quizQuestionIds)
const validIslandIds = new Set(labs.map((island) => island.id))

export function createEmptyProgress() {
  return {
    version: 2,
    completedLabs: [],
    correctQuizQuestions: [],
    quizBestScores: {},
  }
}

function uniqueKnown(candidate, allowed) {
  if (!Array.isArray(candidate)) return []
  return [...new Set(candidate.filter((id) => allowed.has(id)))]
}

export function canonicalizeProgress(candidate) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return createEmptyProgress()
  }

  const completedLabs = uniqueKnown(
    candidate.completedLabs,
    new Set([...validLabIds, finalProject.id]),
  )
  const correctQuizQuestions = uniqueKnown(candidate.correctQuizQuestions, validQuizIds)
  const quizBestScores = {}

  if (candidate.quizBestScores && typeof candidate.quizBestScores === 'object') {
    for (const [islandId, score] of Object.entries(candidate.quizBestScores)) {
      if (validIslandIds.has(islandId) && Number.isInteger(score)) {
        quizBestScores[islandId] = Math.max(0, Math.min(5, score))
      }
    }
  }

  return { version: 2, completedLabs, correctQuizQuestions, quizBestScores }
}

export function completeLab(candidate, id) {
  const progress = canonicalizeProgress(candidate)
  if (!validLabIds.has(id) || progress.completedLabs.includes(id)) return progress
  return { ...progress, completedLabs: [...progress.completedLabs, id] }
}

export function completeFinal(candidate) {
  const progress = canonicalizeProgress(candidate)
  if (progress.completedLabs.includes(finalProject.id)) return progress
  return { ...progress, completedLabs: [...progress.completedLabs, finalProject.id] }
}

export function recordCorrectQuizAnswer(candidate, questionId, islandId) {
  const progress = canonicalizeProgress(candidate)
  const island = labs.find((record) => record.id === islandId)
  const belongsToIsland = island?.quiz.some((question) => question.id === questionId) === true
  if (!validQuizIds.has(questionId) || !belongsToIsland) return progress

  const correctQuizQuestions = progress.correctQuizQuestions.includes(questionId)
    ? progress.correctQuizQuestions
    : [...progress.correctQuizQuestions, questionId]
  const score = island.quiz.filter((question) => correctQuizQuestions.includes(question.id)).length
  const previousBest = progress.quizBestScores[islandId] ?? 0

  return {
    ...progress,
    correctQuizQuestions,
    quizBestScores: {
      ...progress.quizBestScores,
      [islandId]: Math.max(previousBest, score),
    },
  }
}

export function createProgressModel(candidate) {
  const progress = canonicalizeProgress(candidate)
  const completed = new Set(progress.completedLabs)
  const labXp = progress.completedLabs.filter((id) => validLabIds.has(id)).length * 100
  const finalXp = completed.has(finalProject.id) ? 500 : 0
  const quizXp = progress.correctQuizQuestions.length * 10

  return {
    ...progress,
    items: progress.completedLabs,
    completed,
    correctQuizQuestionSet: new Set(progress.correctQuizQuestions),
    cleared: progress.completedLabs.length,
    total: labIds.length + 1,
    xp: labXp + finalXp + quizXp,
  }
}

export function readProgress(storage) {
  try {
    const target = storage === undefined ? globalThis.sessionStorage : storage
    if (!target || typeof target.getItem !== 'function') return createEmptyProgress()
    return canonicalizeProgress(JSON.parse(target.getItem(PROGRESS_KEY) ?? 'null'))
  } catch {
    return createEmptyProgress()
  }
}

export function writeProgress(candidate, storage) {
  try {
    const target = storage === undefined ? globalThis.sessionStorage : storage
    if (!target || typeof target.setItem !== 'function') return false
    target.setItem(PROGRESS_KEY, JSON.stringify(canonicalizeProgress(candidate)))
    return true
  } catch {
    return false
  }
}
