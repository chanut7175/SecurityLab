export const V3_DRAFTS_KEY = 'secure-quest-drafts-v3'

const targetStorage = (storage) => (
  storage === undefined ? globalThis.sessionStorage : storage
)

function readAll(storage) {
  try {
    const target = targetStorage(storage)
    const parsed = JSON.parse(target?.getItem(V3_DRAFTS_KEY) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function writeAll(value, storage) {
  try {
    const target = targetStorage(storage)
    if (!target?.setItem) return false
    target.setItem(V3_DRAFTS_KEY, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function readV3Draft(exerciseId, storage) {
  const draft = readAll(storage)[exerciseId]
  return draft
    && typeof draft.frontend === 'string'
    && typeof draft.backend === 'string'
    ? { frontend: draft.frontend, backend: draft.backend }
    : null
}

export function writeV3Draft(exerciseId, files, storage) {
  if (
    !exerciseId
    || typeof files?.frontend !== 'string'
    || typeof files?.backend !== 'string'
  ) {
    return false
  }
  return writeAll({ ...readAll(storage), [exerciseId]: files }, storage)
}

export function clearV3Draft(exerciseId, storage) {
  const drafts = readAll(storage)
  delete drafts[exerciseId]
  return writeAll(drafts, storage)
}
