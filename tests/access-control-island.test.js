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

test('Mission 1 teaches ownership through authorization behavior', () => {
  const mission = accessControlIsland.exercises[0]
  const explain = Object.fromEntries(mission.syntax)

  assert.equal(mission.concept, 'Ownership check')
  assert.match(mission.story, /Public.*ทุกคน/i)
  assert.match(mission.story, /Private.*เจ้าของ/i)
  assert.match(mission.objective, /อ่าน.*public.*เจ้าของ/i)
  assert.doesNotMatch(mission.objective, /คืน true/i)
  assert.match(explain['Document Owner'], /user\.id.*document\.ownerId/i)
  assert.ok(explain['==='])
})

test('Mission 2 keeps only the authorization TODO and explains IDOR with trusted identity', () => {
  const mission = accessControlIsland.exercises[1]
  const explain = Object.fromEntries(mission.syntax)
  const identity = mission.dataContract.parameters.find(
    (parameter) => parameter.name === 'serverIdentity',
  )

  assert.equal(mission.concept, 'IDOR/BOLA')
  assert.match(mission.objective, /ค้น.*Document.*public.*เจ้าของ/i)
  assert.match(mission.objective, /404.*ไม่พบ.*403.*ไม่มีสิทธิ์/i)
  assert.match(mission.starterCode, /const documentId = request\.params\.documentId/)
  assert.doesNotMatch(
    mission.starterCode,
    /request\.params\.documentId[^\n]*TODO/,
  )
  assert.deepEqual(
    mission.editableRegions.map((region) => region.id),
    ['document-access'],
  )
  assert.match(explain['IDOR / BOLA'], /เปลี่ยน.*ID.*คนอื่น/i)
  assert.match(explain['Ownership Check'], /Server.*identity.*owner/i)
  assert.ok(explain['Array.find()'])
  assert.match(identity.source, /Server.*เชื่อถือ/i)
  assert.doesNotMatch(identity.source, /Client/i)
})

test('Mission 3 teaches a deny-by-default Permission Map from Server identity', () => {
  const mission = accessControlIsland.exercises[2]
  const explain = Object.fromEntries(mission.syntax)

  assert.equal(mission.concept, 'Permission policy')
  assert.match(mission.story, /Role.*Server.*เชื่อถือ/i)
  assert.match(mission.objective, /Permission Map/i)
  assert.match(mission.objective, /ปฏิเสธ.*Role.*Action.*ไม่รู้จัก/i)
  assert.match(explain['Permission Map'], /Role.*Action.*อนุญาต/i)
  assert.ok(explain['Array.isArray()'])
  assert.ok(explain['Array.includes()'])
})

test('Mission 4 keeps only record-source and comparison TODOs for Tenant Isolation', () => {
  const mission = accessControlIsland.exercises[3]
  const explain = Object.fromEntries(mission.syntax)

  assert.equal(mission.concept, 'Tenant isolation')
  assert.match(
    mission.objective,
    /tenantId.*Tenant identity.*Server/i,
  )
  assert.match(
    mission.starterCode,
    /const tenantId = serverIdentity\.tenantId/,
  )
  assert.doesNotMatch(
    mission.starterCode,
    /serverIdentity\.tenantId[^\n]*TODO/,
  )
  assert.deepEqual(
    mission.editableRegions.map((region) => region.id),
    ['record-tenant-source', 'tenant-match'],
  )
  assert.match(explain['Tenant Isolation'], /เฉพาะ.*Tenant.*ตนเอง/i)
  assert.ok(explain['Array.filter()'])
})

test('Mission 5 teaches Field Allowlist without inventing a Role allowlist', () => {
  const mission = accessControlIsland.exercises[4]
  const explain = Object.fromEntries(mission.syntax)
  const request = mission.dataContract.parameters.find(
    (parameter) => parameter.name === 'request',
  )

  assert.equal(mission.concept, 'Mass assignment prevention')
  assert.match(mission.objective, /displayName.*bio/i)
  assert.match(mission.objective, /Role.*admin/i)
  assert.doesNotMatch(mission.objective, /Role allowlist/i)
  assert.match(
    mission.starterCode,
    /updatedUser\.role = request\.body\.role/,
  )
  assert.doesNotMatch(
    mission.starterCode,
    /request\.body\.role[^\n]*TODO/,
  )
  assert.deepEqual(
    mission.editableRegions.map((region) => region.id),
    ['display-name-field', 'bio-field', 'role-policy'],
  )
  assert.match(explain['Field Allowlist'], /เลือก.*field.*copy|คัดลอก/i)
  assert.match(explain['Mass Assignment'], /ผู้ใช้ทั่วไป.*role.*admin/i)
  assert.match(request.source, /PATCH/i)
  assert.match(request.source, /มี.*displayName.*bio.*อยู่/i)
})

test('Lab 3 review preserves concepts, functions, difficulty, and progression', () => {
  const exercises = accessControlIsland.exercises

  assert.deepEqual(
    exercises.map((exercise) => exercise.difficulty),
    [1, 2, 2, 2, 3],
  )
  assert.deepEqual(
    exercises.map((exercise) => exercise.progressionLevel),
    ['guided', 'supported', 'applied', 'combined', 'independent'],
  )
  assert.deepEqual(
    exercises.map((exercise) => exercise.learningContract.editablePoints),
    [1, 1, 2, 2, 3],
  )
  assert.deepEqual(
    exercises.map((exercise) => exercise.functionName),
    ['canReadDocument', 'getAuthorizedDocument', 'hasPermission', 'filterTenantRecords', 'pickWritableUserFields'],
  )
})
