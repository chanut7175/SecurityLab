import test from 'node:test'
import assert from 'node:assert/strict'

import {
  clearV3Draft,
  readV3Draft,
  V3_DRAFTS_KEY,
  writeV3Draft,
} from '../src/lab-session/v3-drafts.js'

function storage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
}

test('stores two-file drafts under the v3 namespace only', () => {
  const target = storage()
  target.setItem('secure-quest-drafts-v1', JSON.stringify({ old: 'legacy code' }))
  assert.equal(writeV3Draft('rate-1', { frontend: 'front', backend: 'back' }, target), true)
  assert.deepEqual(readV3Draft('rate-1', target), { frontend: 'front', backend: 'back' })
  assert.equal(JSON.parse(target.getItem('secure-quest-drafts-v1')).old, 'legacy code')
  assert.match(target.getItem(V3_DRAFTS_KEY), /rate-1/)
  assert.equal(clearV3Draft('rate-1', target), true)
  assert.equal(readV3Draft('rate-1', target), null)
})
