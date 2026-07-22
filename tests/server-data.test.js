import test from 'node:test'
import assert from 'node:assert/strict'

import {
  MOCK_CREDENTIALS,
  createInitialData,
  resetData,
  verifyMockLogin,
} from '../server/data.js'

test('creates isolated copies of the mock training data', () => {
  const first = createInitialData()
  const second = createInitialData()

  first.comments.push({ id: 'changed', author: 'Learner', text: 'changed' })

  assert.equal(first.comments.length, second.comments.length + 1)
  assert.notEqual(first.users, second.users)
  assert.notEqual(first.documents, second.documents)
})

test('reset restores all collections to their seed values', () => {
  const state = createInitialData()
  const expected = createInitialData()
  state.users.length = 0
  state.documents.length = 0
  state.comments.push({ id: 'extra', author: 'Learner', text: 'extra' })

  assert.equal(resetData(state), state)
  assert.deepEqual(state, expected)
})

test('mock login returns only public user fields and rejects invalid credentials', () => {
  const { users } = createInitialData()

  assert.deepEqual(
    verifyMockLogin(users, MOCK_CREDENTIALS.username, MOCK_CREDENTIALS.password),
    { id: 'user-alice', username: 'alice', displayName: 'Alice', role: 'member' },
  )
  assert.equal(verifyMockLogin(users, 'alice', 'wrong-password'), null)
  assert.equal(verifyMockLogin(users, 'missing', MOCK_CREDENTIALS.password), null)
  assert.equal(verifyMockLogin(users, null, null), null)
})
