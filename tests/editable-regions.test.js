import test from 'node:test'
import assert from 'node:assert/strict'
import { validateEditableRegions } from '../src/editable-regions.js'

const editableRegions = [
  {
    id: 'profile-validity',
    kind: 'expression',
    securityRole: 'รวมผลตรวจชื่อและอายุ',
    requiredPaths: ['input.age'],
  },
]

const starterCode = `function validateProfile(input) {
  const nameIsValid = input.name.length >= 2
  const ageIsValid = input.age >= 13
  const ok = true // TODO(profile-validity): รวมผลตรวจด้วย &&
  return { ok }
}`

const solution = `function validateProfile(input) {
  const nameIsValid = input.name.length >= 2
  const ageIsValid = input.age >= 13
  const ok = nameIsValid && ageIsValid
  return { ok }
}`

test('accepts a solution that changes only the marked expression', () => {
  const result = validateEditableRegions({ starterCode, solution, editableRegions })

  assert.equal(result.valid, true)
  assert.deepEqual(result.errors, [])
  assert.equal(result.starterRegions[0].id, 'profile-validity')
  assert.equal(result.solutionRegions[0].id, 'profile-validity')
})

test('ignores formatting and non-marker comments outside editable regions', () => {
  const reformatted = `function validateProfile(input) {
    // อ่านค่าที่ Server ได้รับ
    const nameIsValid = input.name.length >= 2
    const ageIsValid = input.age >= 13
    const ok = nameIsValid && ageIsValid
    return {ok}
  }`

  assert.equal(validateEditableRegions({
    starterCode,
    solution: reformatted,
    editableRegions,
  }).valid, true)
})

test('rejects unresolved markers and unchanged editable expressions', () => {
  const result = validateEditableRegions({
    starterCode,
    solution: starterCode,
    editableRegions,
  })

  assert.equal(result.valid, false)
  assert.match(result.errors.join('\n'), /unresolved TODO marker/)
  assert.match(result.errors.join('\n'), /must change editable region profile-validity/)
})

test('rejects changes outside editable regions', () => {
  const changedReturn = solution.replace('return { ok }', 'return { allowed: ok }')
  const result = validateEditableRegions({ starterCode, solution: changedReturn, editableRegions })

  assert.equal(result.valid, false)
  assert.match(result.errors.join('\n'), /outside editable regions/)
})

test('rejects function signature changes', () => {
  const changedSignature = solution.replace('validateProfile(input)', 'validateProfile(request)')
  const result = validateEditableRegions({ starterCode, solution: changedSignature, editableRegions })

  assert.equal(result.valid, false)
  assert.match(result.errors.join('\n'), /outside editable regions/)
})

test('rejects duplicate and unknown marker IDs', () => {
  const duplicateStarter = starterCode.replace(
    'return { ok }',
    'return { ok } // TODO(profile-validity): duplicate',
  )
  const duplicate = validateEditableRegions({
    starterCode: duplicateStarter,
    solution,
    editableRegions,
  })
  assert.match(duplicate.errors.join('\n'), /duplicate marker profile-validity/)

  const unknownStarter = starterCode.replace('profile-validity', 'missing-edit')
  const unknown = validateEditableRegions({
    starterCode: unknownStarter,
    solution,
    editableRegions,
  })
  assert.match(unknown.errors.join('\n'), /unknown editable region missing-edit/)
})
