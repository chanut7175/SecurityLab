import { finalProject, labs } from './data/course.js'

export const PROGRESS_KEY = 'secure-quest-progress-session-v1'

const validProgressIds = new Set([
  ...labs.flatMap((lab) => lab.exercises.map((exercise) => exercise.id)),
  finalProject.id,
])

export function canonicalizeProgress(candidate) {
  if (!Array.isArray(candidate)) return []
  return [...new Set(candidate.filter((id) => validProgressIds.has(id)))]
}

export function createProgressModel(candidate) {
  const items = canonicalizeProgress(candidate)
  const completed = new Set(items)
  const xp = items.reduce(
    (total, id) => total + (id === finalProject.id ? 500 : 100),
    0,
  )

  return {
    items,
    completed,
    cleared: items.length,
    total: validProgressIds.size,
    xp,
  }
}

export function readProgress(storage) {
  try {
    const target = storage === undefined ? globalThis.sessionStorage : storage
    if (!target || typeof target.getItem !== 'function') return []
    const saved = JSON.parse(target.getItem(PROGRESS_KEY) ?? '[]')
    return canonicalizeProgress(saved)
  } catch {
    return []
  }
}

export function writeProgress(items, storage) {
  try {
    const target = storage === undefined ? globalThis.sessionStorage : storage
    if (!target || typeof target.setItem !== 'function') return false
    target.setItem(PROGRESS_KEY, JSON.stringify(canonicalizeProgress(items)))
    return true
  } catch {
    return false
  }
}
