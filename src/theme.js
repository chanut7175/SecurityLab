export const THEME_KEY = 'secure-quest-theme'

export function isTheme(value) {
  return value === 'light' || value === 'dark'
}

export function resolveTheme(savedTheme, prefersDark) {
  if (isTheme(savedTheme)) return savedTheme

  return prefersDark ? 'dark' : 'light'
}

export function readStoredTheme(storage) {
  try {
    const storedTheme = storage?.getItem(THEME_KEY)
    return isTheme(storedTheme) ? storedTheme : null
  } catch {
    return null
  }
}

export function writeStoredTheme(theme, storage) {
  if (!isTheme(theme)) return false

  try {
    storage?.setItem(THEME_KEY, theme)
    return Boolean(storage)
  } catch {
    return false
  }
}

export function shouldFollowSystem(savedTheme) {
  return !isTheme(savedTheme)
}

export function applyTheme(theme, root = document.documentElement) {
  const resolvedTheme = isTheme(theme) ? theme : 'light'
  root.dataset.theme = resolvedTheme
  return resolvedTheme
}