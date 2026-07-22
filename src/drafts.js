export const DRAFTS_KEY = 'secure-quest-drafts-v1'

function getStorage(storage) {
  return storage === undefined ? globalThis.sessionStorage : storage
}

function readAll(storage) {
  try {
    const target = getStorage(storage)
    if (!target || typeof target.getItem !== 'function') return {}
    const candidate = JSON.parse(target.getItem(DRAFTS_KEY) ?? '{}')
    if (!candidate || Array.isArray(candidate) || typeof candidate !== 'object') return {}
    return Object.fromEntries(Object.entries(candidate).filter(([key, value]) => key && typeof value === 'string'))
  } catch {
    return {}
  }
}

function writeAll(drafts, storage) {
  try {
    const target = getStorage(storage)
    if (!target || typeof target.setItem !== 'function') return false
    target.setItem(DRAFTS_KEY, JSON.stringify(drafts))
    return true
  } catch {
    return false
  }
}

export function readDraft(challengeId, storage) {
  if (typeof challengeId !== 'string' || !challengeId) return null
  const value = readAll(storage)[challengeId]
  return typeof value === 'string' ? value : null
}

export function writeDraft(challengeId, code, storage) {
  if (typeof challengeId !== 'string' || !challengeId || typeof code !== 'string') return false
  return writeAll({ ...readAll(storage), [challengeId]: code }, storage)
}

export function clearDraft(challengeId, storage) {
  if (typeof challengeId !== 'string' || !challengeId) return false
  const drafts = readAll(storage)
  delete drafts[challengeId]
  return writeAll(drafts, storage)
}
