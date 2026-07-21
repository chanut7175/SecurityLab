import { useCallback, useEffect, useState } from 'react'
import {
  applyTheme,
  readStoredTheme,
  resolveTheme,
  shouldFollowSystem,
  writeStoredTheme,
} from '../theme'

const darkMediaQuery = '(prefers-color-scheme: dark)'

function getStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function getMediaQuery() {
  return typeof window === 'undefined' || !window.matchMedia
    ? null
    : window.matchMedia(darkMediaQuery)
}

export function useTheme() {
  const [storedTheme, setStoredTheme] = useState(() => readStoredTheme(getStorage()))
  const [theme, setTheme] = useState(() => {
    const mediaQuery = getMediaQuery()
    return resolveTheme(readStoredTheme(getStorage()), mediaQuery?.matches)
  })

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    if (!shouldFollowSystem(storedTheme)) return undefined

    const mediaQuery = getMediaQuery()
    if (!mediaQuery) return undefined

    const handleChange = (event) => setTheme(resolveTheme(null, event.matches))
    mediaQuery.addEventListener?.('change', handleChange)
    mediaQuery.addListener?.(handleChange)

    return () => {
      mediaQuery.removeEventListener?.('change', handleChange)
      mediaQuery.removeListener?.(handleChange)
    }
  }, [storedTheme])

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    writeStoredTheme(nextTheme, getStorage())
    setStoredTheme(nextTheme)
    setTheme(nextTheme)
  }, [theme])

  return { theme, toggleTheme }
}