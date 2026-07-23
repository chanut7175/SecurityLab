import test from 'node:test'
import assert from 'node:assert/strict'
import { buildGoalCompanionTasks } from '../src/goal-companion-tasks.js'

function challenge(overrides = {}) {
  return {
    progressionLevel: 'supported',
    starterCode: `function chooseSort(request) {
  const allowed = ['newest', 'oldest']
  const isAllowed = true // TODO(sort-allowed): ตรวจ allowlist
  const result = 'oldest' // TODO(sort-fallback): คืนค่า fallback
  return { isAllowed, result }
}`,
    editableRegions: [
      {
        id: 'sort-fallback',
        securityRole: 'คืนค่า newest เมื่อ input ไม่ผ่าน',
        requiredPaths: ['request.query.sort'],
      },
      {
        id: 'sort-allowed',
        securityRole: 'รับเฉพาะค่าที่อยู่ใน allowlist',
        requiredPaths: ['request.query.sort', 'allowed'],
      },
    ],
    ...overrides,
  }
}

test('maps marker order to stable edit IDs instead of editable-region array order', () => {
  const tasks = buildGoalCompanionTasks(challenge())

  assert.deepEqual(tasks.map((task) => task.id), ['sort-allowed', 'sort-fallback'])
  assert.deepEqual(tasks.map((task) => task.number), [1, 2])
  assert.equal(tasks[0].unsafeCode, 'const isAllowed = true')
  assert.deepEqual(tasks[0].requiredPaths, ['request.query.sort', 'allowed'])
})

test('applies display-only overrides without replacing Contract-owned fields', () => {
  const tasks = buildGoalCompanionTasks(challenge({
    coach: {
      edits: {
        'sort-allowed': {
          unsafeCode: 'const isAllowed = true',
          prompt: 'ถ้า true ตลอด จะมีค่าใดผ่านเข้ามาได้บ้าง?',
        },
      },
    },
  }))

  assert.equal(tasks[0].unsafeCode, 'const isAllowed = true')
  assert.equal(tasks[0].prompt, 'ถ้า true ตลอด จะมีค่าใดผ่านเข้ามาได้บ้าง?')
  assert.equal(tasks[0].securityRole, 'รับเฉพาะค่าที่อยู่ใน allowlist')
  assert.deepEqual(tasks[0].requiredPaths, ['request.query.sort', 'allowed'])
})

test('uses progressively less revealing fallback prompts', () => {
  const guided = buildGoalCompanionTasks(challenge({ progressionLevel: 'guided' }))[0]
  const supported = buildGoalCompanionTasks(challenge({ progressionLevel: 'supported' }))[0]
  const applied = buildGoalCompanionTasks(challenge({ progressionLevel: 'applied' }))[0]
  const combined = buildGoalCompanionTasks(challenge({ progressionLevel: 'combined' }))[0]
  const independent = buildGoalCompanionTasks(challenge({ progressionLevel: 'independent' }))[0]

  assert.match(guided.prompt, /request\.query\.sort/)
  assert.match(supported.prompt, /ข้อมูลที่ประกาศ/)
  assert.doesNotMatch(applied.prompt, /request\.query\.sort|includes/)
  assert.doesNotMatch(combined.prompt, /request\.query\.sort|includes/)
  assert.doesNotMatch(independent.prompt, /request\.query\.sort|includes/)
  assert.deepEqual(
    [guided, supported, applied, combined, independent].map((task) => task.guidanceLevel),
    ['guided', 'supported', 'applied', 'combined', 'independent'],
  )
})

test('omits invalid markers and falls back to Independent for unknown progression', () => {
  const noRegions = buildGoalCompanionTasks(challenge({ editableRegions: [] }))
  const duplicate = buildGoalCompanionTasks(challenge({
    starterCode: `const first = true // TODO(sort-allowed): first
const second = false // TODO(sort-allowed): duplicate`,
  }))
  const unknown = buildGoalCompanionTasks(challenge({
    starterCode: 'const value = true // TODO(not-declared): unknown',
  }))
  const unknownProgression = buildGoalCompanionTasks(challenge({
    progressionLevel: 'expert',
  }))

  assert.deepEqual(noRegions, [])
  assert.deepEqual(duplicate, [])
  assert.deepEqual(unknown, [])
  assert.ok(unknownProgression.every((task) => task.guidanceLevel === 'independent'))
})

test('does not invent a code snippet when a marker has no Starter expression', () => {
  const tasks = buildGoalCompanionTasks(challenge({
    starterCode: '// TODO(sort-allowed): add decision',
    editableRegions: [{
      id: 'sort-allowed',
      securityRole: 'รับเฉพาะค่าที่อยู่ใน allowlist',
      requiredPaths: ['request.query.sort'],
    }],
  }))

  assert.equal(tasks[0].unsafeCode, '')
})
