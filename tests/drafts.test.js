import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { DRAFTS_KEY, clearDraft, readDraft, writeDraft } from '../src/drafts.js'

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

test('writes, restores, and clears independent challenge drafts', () => {
  const storage = createStorage()
  assert.equal(writeDraft('1-1', 'first code', storage), true)
  assert.equal(writeDraft('1-2', 'second code', storage), true)
  assert.equal(readDraft('1-1', storage), 'first code')
  assert.equal(readDraft('1-2', storage), 'second code')
  assert.equal(clearDraft('1-1', storage), true)
  assert.equal(readDraft('1-1', storage), null)
  assert.equal(readDraft('1-2', storage), 'second code')
})

test('rejects malformed storage and invalid draft inputs without throwing', () => {
  assert.equal(readDraft('1-1', createStorage({ [DRAFTS_KEY]: '{broken' })), null)
  assert.equal(readDraft('', createStorage()), null)
  assert.equal(writeDraft('', 'code', createStorage()), false)
  assert.equal(writeDraft('1-1', null, createStorage()), false)
  assert.equal(clearDraft('1-1', null), false)
})

test('ChallengeWorkspace restores, updates, and resets its tab-session draft', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /readDraft\(challenge\.id\)\s*\?\?\s*challenge\.starterCode/)
  assert.match(app, /writeDraft\(challenge\.id, nextCode\)/)
  assert.match(app, /clearDraft\(challenge\.id\)[\s\S]*setCode\(challenge\.starterCode\)/)
  assert.match(app, /onCodeChange=\{\(event\) => updateCode\(event\.target\.value\)\}/)
})
