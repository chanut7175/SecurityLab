import test from 'node:test'
import assert from 'node:assert/strict'

import { accessControlIsland } from '../src/data/islands/access-control.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

const solutionFor = (exercise) => new Function(`${exercise.solution}; return ${exercise.functionName};`)()

test('defines Authorization & Access Control with Broken Access Control coverage', () => {
  assert.equal(accessControlIsland.worldName, 'Authorization & Access Control')
  assert.deepEqual(accessControlIsland.exercises.map((exercise) => exercise.functionName), [
    'canReadDocument',
    'getAuthorizedDocument',
    'hasPermission',
    'filterTenantRecords',
    'pickWritableUserFields',
  ])
  assert.ok(accessControlIsland.theory.sections.some(
    (section) => section.title === 'Broken Access Control',
  ))
})

test('ships deny-by-default solutions for Access Control Labs', () => {
  const [canRead, getDocument, hasPermission, tenantFilter, writable] = accessControlIsland.exercises.map(solutionFor)
  const documents = [
    { id: 'd1', ownerId: 'u1', visibility: 'private', title: 'ของ Nut' },
    { id: 'd2', ownerId: 'u2', visibility: 'public', title: 'สาธารณะ' },
  ]

  assert.equal(canRead({ id: 'u1' }, documents[0]), true)
  assert.equal(canRead({ id: 'u2' }, documents[0]), false)
  assert.equal(canRead(null, documents[1]), true)
  assert.deepEqual(getDocument({ userId: 'u2' }, { params: { documentId: 'd1' } }, documents), { status: 403, document: null })
  assert.deepEqual(getDocument({ userId: 'u1' }, { params: { documentId: 'missing' } }, documents), { status: 404, document: null })
  assert.equal(hasPermission({ role: 'editor' }, 'edit'), true)
  assert.equal(hasPermission({ role: 'member' }, 'delete'), false)
  assert.equal(hasPermission({ role: 'root-from-request' }, 'delete'), false)
  assert.deepEqual(tenantFilter({ tenantId: 't1' }, [
    { id: 1, tenantId: 't1' },
    { id: 2, tenantId: 't2' },
  ]), [{ id: 1, tenantId: 't1' }])
  assert.deepEqual(writable({ role: 'member' }, { role: 'member' }, { body: { displayName: 'Nut', bio: 'Hi', role: 'admin' } }), {
    displayName: 'Nut',
    bio: 'Hi',
    role: 'member',
  })
  assert.deepEqual(writable({ role: 'member' }, { role: 'admin' }, { body: { displayName: 'Nut', bio: 'Hi', role: 'editor' } }), {
    displayName: 'Nut',
    bio: 'Hi',
    role: 'editor',
  })
})

test('keeps every Access Control mission focused on a beginner Security decision', () => {
  accessControlIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})
