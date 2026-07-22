export const GOAL_COMPANION_KEY = 'secure-quest-goal-companion-collapsed'

function resolveStorage(storage) {
  return storage === undefined ? globalThis.localStorage : storage
}

export function readGoalCompanionCollapsed(storage) {
  try {
    const target = resolveStorage(storage)
    if (!target || typeof target.getItem !== 'function') return false
    return target.getItem(GOAL_COMPANION_KEY) === 'true'
  } catch {
    return false
  }
}

export function writeGoalCompanionCollapsed(collapsed, storage) {
  if (typeof collapsed !== 'boolean') return false

  try {
    const target = resolveStorage(storage)
    if (!target || typeof target.setItem !== 'function') return false
    target.setItem(GOAL_COMPANION_KEY, String(collapsed))
    return true
  } catch {
    return false
  }
}

export function applyGoalCompanionCollapsed(collapsed, setCollapsed, storage) {
  if (typeof collapsed !== 'boolean' || typeof setCollapsed !== 'function') return false

  setCollapsed(collapsed)
  return writeGoalCompanionCollapsed(collapsed, storage)
}
