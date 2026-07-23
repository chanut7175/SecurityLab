import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assertionMatches,
  buildContractViewModel,
  resolveInputPath,
  validateDataContract,
} from '../src/data/data-contract.js'

function createExercise() {
  return {
    functionName: 'validateProfileRequest',
    editableRegions: [
      {
        id: 'profile-validity',
        kind: 'expression',
        securityRole: 'รวมผลตรวจชื่อและอายุ',
        requiredPaths: ['input.age'],
      },
    ],
    tests: [
      {
        id: 'valid-profile',
        label: 'ยอมรับข้อมูลที่ผ่านกฎ',
        args: [{ name: '  Nut  ', age: '18' }],
        expectedBranchId: 'accepted',
        expected: { ok: true, value: { name: 'Nut', age: 18 } },
      },
      {
        id: 'underage-profile',
        label: 'ปฏิเสธอายุต่ำกว่าเกณฑ์',
        args: [{ name: 'Nut', age: 12 }],
        expectedBranchId: 'rejected',
        expected: { ok: false, value: { name: 'Nut', age: 12 } },
      },
    ],
    dataContract: {
      schemaVersion: 1,
      functionSignature: 'validateProfileRequest(input)',
      parameters: [
        {
          name: 'input',
          type: 'object',
          source: 'JSON request body',
          fields: [
            {
              path: 'input.name',
              type: 'string',
              required: true,
              example: '  Nut  ',
              description: 'ชื่อจาก Profile form',
            },
            {
              path: 'input.age',
              type: 'string | number',
              required: true,
              example: '18',
              description: 'อายุจาก request ที่ยังไม่น่าเชื่อถือ',
            },
          ],
        },
      ],
      returns: {
        type: 'object',
        displayShape: '{ ok, value: { name, age } }',
        fields: [
          { path: 'result.ok', type: 'boolean' },
          { path: 'result.value.name', type: 'string' },
          { path: 'result.value.age', type: 'number' },
        ],
      },
      examples: [
        {
          label: 'ข้อมูลที่จัดรูปแล้วถูกต้อง',
          args: [{ name: '  Nut  ', age: '18' }],
          output: { ok: true, value: { name: 'Nut', age: 18 } },
        },
      ],
      requiredPaths: [
        {
          path: 'input.age',
          editIds: ['profile-validity'],
          reason: 'ใช้ตรวจอายุร่วมกับชื่อ',
        },
      ],
      branches: [
        {
          id: 'accepted',
          when: 'ชื่อและอายุผ่านทุกกฎ',
          safety: 'safe',
          displayShape: '{ ok: true, value: { name, age } }',
          expected: { 'result.ok': true },
        },
        {
          id: 'rejected',
          when: 'อย่างน้อยหนึ่งกฎไม่ผ่าน',
          safety: 'safe',
          displayShape: '{ ok: false, value: { name, age } }',
          expected: { 'result.ok': false },
        },
      ],
      knownVulnerableBehaviors: [
        {
          id: 'accepts-invalid-profile',
          when: 'Starter ยอมรับ request ที่ผิดกฎ',
          caseIds: ['underage-profile'],
          observedOutput: { ok: true },
          expectedBranchId: 'rejected',
        },
      ],
    },
  }
}

test('accepts a complete version 1 data contract', () => {
  assert.deepEqual(validateDataContract(createExercise(), 'exercise'), [])
})

test('rejects missing and unsupported schema versions without fallback', () => {
  const missing = createExercise()
  delete missing.dataContract.schemaVersion

  const unsupported = createExercise()
  unsupported.dataContract.schemaVersion = 2

  assert.match(validateDataContract(missing, 'exercise').join('\n'), /schemaVersion must equal 1/)
  assert.match(validateDataContract(unsupported, 'exercise').join('\n'), /unsupported schemaVersion 2/)
})

test('rejects positional examples whose arg count differs from parameters', () => {
  const exercise = createExercise()
  exercise.dataContract.examples[0].args.push('extra')

  assert.match(validateDataContract(exercise, 'exercise').join('\n'), /args length must equal parameters length/)
})

test('rejects unknown required paths, edit IDs, branch IDs, and case IDs', () => {
  const exercise = createExercise()
  exercise.dataContract.requiredPaths[0].path = 'input.old'
  exercise.dataContract.requiredPaths[0].editIds = ['missing-edit']
  exercise.tests[0].expectedBranchId = 'missing-branch'
  exercise.dataContract.knownVulnerableBehaviors[0].caseIds = ['missing-case']

  const errors = validateDataContract(exercise, 'exercise').join('\n')
  assert.match(errors, /requiredPaths\[0\]\.path/)
  assert.match(errors, /requiredPaths\[0\]\.editIds/)
  assert.match(errors, /tests\[0\]\.expectedBranchId/)
  assert.match(errors, /knownVulnerableBehaviors\[0\]\.caseIds/)
})

test('rejects a full case output that contradicts its expected branch', () => {
  const exercise = createExercise()
  exercise.tests[1].expected.ok = true

  assert.match(
    validateDataContract(exercise, 'exercise').join('\n'),
    /tests\[1\]\.expected conflicts with branch rejected/,
  )
})

test('resolves equalsInputPath against positional parameters', () => {
  const exercise = createExercise()
  exercise.dataContract.parameters = [
    {
      name: 'request',
      type: 'object',
      source: 'HTTP request',
      fields: [
        {
          path: 'request.origin',
          type: 'string',
          required: true,
          example: 'https://learn.example',
          description: 'Browser origin',
        },
      ],
    },
  ]
  const args = [{ origin: 'https://learn.example' }]

  assert.equal(resolveInputPath(exercise.dataContract, args, 'request.origin'), 'https://learn.example')
  assert.equal(assertionMatches({
    assertion: {
      'result.headers.Access-Control-Allow-Origin': {
        equalsInputPath: 'request.origin',
      },
    },
    output: { headers: { 'Access-Control-Allow-Origin': 'https://learn.example' } },
    dataContract: exercise.dataContract,
    args,
  }), true)
})

test('buildContractViewModel returns highlighted UI-neutral data without mutation', () => {
  const contract = createExercise().dataContract
  const before = structuredClone(contract)
  const model = buildContractViewModel(contract)

  assert.equal(model.schemaVersion, 1)
  assert.equal(model.signature, 'validateProfileRequest(input)')
  assert.deepEqual(model.availableFields[1], {
    path: 'input.age',
    type: 'string | number',
    source: 'JSON request body',
    required: true,
    example: '18',
    description: 'อายุจาก request ที่ยังไม่น่าเชื่อถือ',
    usedByEdits: ['profile-validity'],
    highlighted: true,
    highlightReason: 'ใช้ตรวจอายุร่วมกับชื่อ',
  })
  assert.deepEqual(contract, before)
})

test('accepts a primitive parameter represented by its root path', () => {
  const exercise = createExercise()
  exercise.dataContract.parameters = [{
    name: 'now',
    type: 'number',
    source: 'Server clock',
    fields: [{
      path: 'now',
      type: 'number',
      required: true,
      example: 1700,
      description: 'เวลาปัจจุบันจาก Server',
    }],
  }]
  exercise.dataContract.examples[0].args = [1700]
  exercise.tests.forEach((testCase) => {
    testCase.args = [1700]
  })
  exercise.dataContract.requiredPaths = []
  exercise.editableRegions[0].requiredPaths = []

  assert.deepEqual(validateDataContract(exercise, 'exercise'), [])
})

test('supports an exact result assertion for primitive return values', () => {
  const exercise = createExercise()
  exercise.dataContract.branches[0].expected = { result: true }
  exercise.dataContract.branches[1].expected = { result: false }
  exercise.dataContract.returns = {
    type: 'boolean',
    displayShape: 'true | false',
    fields: [{ path: 'result', type: 'boolean' }],
  }
  exercise.tests[0].expected = true
  exercise.tests[1].expected = false
  exercise.dataContract.examples[0].output = true

  assert.deepEqual(validateDataContract(exercise, 'exercise'), [])
  assert.equal(assertionMatches({ assertion: { result: false }, output: false }), true)
})

test('allows primitive observed output when the mission returns a primitive', () => {
  const exercise = createExercise()
  exercise.dataContract.knownVulnerableBehaviors[0].observedOutput = false

  assert.deepEqual(validateDataContract(exercise, 'exercise'), [])
})

test('accepts declared fields for array item paths', () => {
  const exercise = createExercise()
  exercise.dataContract.parameters = [{
    name: 'documents',
    type: 'array',
    source: 'Server records',
    fields: [{
      path: 'documents[].ownerId',
      type: 'string',
      required: true,
      example: 'u1',
      description: 'เจ้าของ Document แต่ละรายการ',
    }],
  }]
  exercise.dataContract.examples[0].args = [[{ ownerId: 'u1' }]]
  exercise.tests.forEach((testCase) => {
    testCase.args = [[{ ownerId: 'u1' }]]
  })
  exercise.dataContract.requiredPaths = [{
    path: 'documents[].ownerId',
    editIds: ['profile-validity'],
    reason: 'ตรวจ ownership',
  }]
  exercise.editableRegions[0].requiredPaths = ['documents[].ownerId']

  assert.deepEqual(validateDataContract(exercise, 'exercise'), [])
})
