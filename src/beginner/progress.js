import { beginnerLessons } from './course.js'

export const LEARNING_KEY = 'secure-quest-beginner-v1'

const knownIds = new Set(beginnerLessons.map((lesson) => lesson.id))
const emptyState = () => ({ completed: [], drafts: {}, activeLessonId: beginnerLessons[0].id })

export function readLearningState(storage = globalThis.localStorage) {
  try {
    const raw = JSON.parse(storage?.getItem(LEARNING_KEY) ?? '{}')
    return {
      completed: Array.isArray(raw.completed) ? [...new Set(raw.completed.filter((id) => knownIds.has(id)))] : [],
      drafts: raw.drafts && typeof raw.drafts === 'object' && !Array.isArray(raw.drafts)
        ? Object.fromEntries(Object.entries(raw.drafts).filter(([id, code]) => knownIds.has(id) && typeof code === 'string' && code.length <= 6000))
        : {},
      activeLessonId: knownIds.has(raw.activeLessonId) ? raw.activeLessonId : beginnerLessons[0].id,
    }
  } catch {
    return emptyState()
  }
}

export function saveLearningState(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(LEARNING_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function completeLesson(state, lessonId) {
  if (!knownIds.has(lessonId) || state.completed.includes(lessonId)) return state
  return { ...state, completed: [...state.completed, lessonId] }
}
