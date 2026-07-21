import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import {
  THEME_KEY,
  applyTheme,
  isTheme,
  readStoredTheme,
  resolveTheme,
  shouldFollowSystem,
  writeStoredTheme,
} from '../src/theme.js'

test('only light and dark are valid themes', () => {
  assert.equal(isTheme('light'), true)
  assert.equal(isTheme('dark'), true)
  assert.equal(isTheme('system'), false)
  assert.equal(isTheme(''), false)
  assert.equal(isTheme(null), false)
})

test('a saved choice wins and otherwise system preference decides', () => {
  assert.equal(resolveTheme('light', true), 'light')
  assert.equal(resolveTheme('dark', false), 'dark')
  assert.equal(resolveTheme(null, true), 'dark')
  assert.equal(resolveTheme(undefined, false), 'light')
})

test('applyTheme updates a document-like root with a light fallback', () => {
  const root = { dataset: {} }

  assert.equal(applyTheme('dark', root), 'dark')
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(applyTheme('invalid', root), 'light')
  assert.equal(root.dataset.theme, 'light')
})

test('storage helpers validate values and survive unavailable storage', () => {
  const values = new Map()
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
  const unavailable = {
    getItem: () => { throw new Error('blocked') },
    setItem: () => { throw new Error('blocked') },
  }

  values.set(THEME_KEY, 'dark')
  assert.equal(readStoredTheme(storage), 'dark')
  values.set(THEME_KEY, 'system')
  assert.equal(readStoredTheme(storage), null)
  assert.equal(writeStoredTheme('light', storage), true)
  assert.equal(values.get(THEME_KEY), 'light')
  assert.equal(writeStoredTheme('invalid', storage), false)
  assert.equal(readStoredTheme(unavailable), null)
  assert.equal(writeStoredTheme('dark', unavailable), false)
})

test('system changes are followed only before an explicit override', () => {
  assert.equal(shouldFollowSystem(null), true)
  assert.equal(shouldFollowSystem(undefined), true)
  assert.equal(shouldFollowSystem('invalid'), true)
  assert.equal(shouldFollowSystem('light'), false)
  assert.equal(shouldFollowSystem('dark'), false)
})

test('index bootstrap uses secure-quest-theme before main and checks dark preference', async () => {
  const indexPath = new URL('../index.html', import.meta.url)
  const html = await readFile(indexPath, 'utf8')
  const storageIndex = html.indexOf('secure-quest-theme')
  const mainIndex = html.indexOf('/src/main.jsx')

  assert.ok(storageIndex >= 0)
  assert.ok(storageIndex < mainIndex)
  assert.match(html, /prefers-color-scheme:\s*dark/)
})
