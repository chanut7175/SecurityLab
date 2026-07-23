import test from 'node:test'
import assert from 'node:assert/strict'

import { authenticationIsland } from '../src/data/islands/authentication.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

function solutionFor(exercise) {
  return new Function(`${exercise.solution}; return ${exercise.functionName};`)()
}

test('defines the approved Authentication curriculum', () => {
  assert.equal(authenticationIsland.id, 'authentication')
  assert.deepEqual(authenticationIsland.exercises.map((exercise) => exercise.functionName), [
    'verifyLoginPassword',
    'loginResponse',
    'checkLoginLimit',
    'completeMfaLogin',
    'consumeResetToken',
  ])
  assert.ok(authenticationIsland.commonMistakes.some((mistake) => mistake.title.includes('Plaintext')))
  assert.ok(authenticationIsland.commonMistakes.some((mistake) => mistake.title.includes('MD5')))
})

test('ships secure official solutions for Authentication Labs', () => {
  const [verify, response, limit, mfa, reset] = authenticationIsland.exercises.map(solutionFor)
  assert.equal(verify({ algorithm: 'scrypt', digest: 'abc123' }, 'wrong'), false)

  assert.equal(verify({ algorithm: 'scrypt', digest: 'abc123' }, 'abc123'), true)
  assert.equal(verify({ algorithm: 'md5', digest: 'abc123' }, 'abc123'), false)
  assert.deepEqual(response({ status: 'user-not-found' }), {
    ok: false,
    status: 401,
    message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  })
  assert.deepEqual(response({ status: 'password-wrong' }), response({ status: 'user-not-found' }))
  assert.deepEqual(limit({ failedAttempts: 5, maxAttempts: 5, windowStartedAt: 1000, windowMs: 300000 }, 2000), {
    allowed: false,
    retryAfterMs: 299000,
  })
  assert.deepEqual(limit({ failedAttempts: 5, maxAttempts: 5, windowStartedAt: 1000, windowMs: 300000 }, 301000), {
    allowed: true,
    retryAfterMs: 0,
  })
  assert.deepEqual(mfa({ passwordVerified: true, mfaRequired: true, mfaVerified: false }), {
    authenticated: false,
    sessionState: 'pending_mfa',
  })
  assert.deepEqual(mfa({ passwordVerified: true, mfaRequired: true, mfaVerified: true }), {
    authenticated: true,
    sessionState: 'active',
  })
  assert.deepEqual(reset({ purpose: 'password-reset', used: false, expiresAt: 5000 }, 4000), {
    ok: true,
    token: { purpose: 'password-reset', used: true, expiresAt: 5000 },
  })
  assert.deepEqual(reset({ purpose: 'password-reset', used: false, expiresAt: 5000 }, 5000), {
    ok: false,
    token: { purpose: 'password-reset', used: false, expiresAt: 5000 },
  })
})

test('keeps every Authentication mission focused on a beginner Security decision', () => {
  authenticationIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})

test('Mission 1 introduces digest vocabulary after a behavior-oriented password goal', () => {
  const mission = authenticationIsland.exercises[0]
  const explain = Object.fromEntries(mission.syntax)

  assert.equal(mission.title, 'ตรวจสอบรหัสผ่านอย่างปลอดภัย')
  assert.equal(mission.concept, 'Password verification')
  assert.doesNotMatch(mission.objective, /digest|===/i)
  assert.match(mission.objective, /algorithm.*อนุญาต/i)
  assert.match(mission.objective, /ค่ารหัสผ่านที่คำนวณ.*ค่าที่เก็บ/i)
  assert.match(explain['Password Digest'], /ค่ารหัสผ่าน.*เปรียบเทียบ/i)
  assert.match(explain['Stored Digest'], /เก็บ.*Server/i)
  assert.match(explain['Submitted Digest'], /คำนวณ.*รหัสผ่าน.*Login/i)
  assert.equal(explain['==='], undefined)
  assert.match(mission.starterCode, /TODO\(password-digest-match\):.*stored digest.*submitted digest/i)
})

test('Mission 2 teaches one public authentication failure with two explicit examples', () => {
  const mission = authenticationIsland.exercises[1]
  const explain = Object.fromEntries(mission.syntax)
  const examples = mission.dataContract.examples
  const byStatus = new Map(examples.map((example) => [
    example.args[0].status,
    example.output,
  ]))

  assert.equal(mission.concept, 'Generic authentication failure')
  assert.match(explain['Generic Authentication Failure'], /Server.*สาเหตุจริง/i)
  assert.match(explain['Generic Authentication Failure'], /Client.*ข้อความ.*เดียวกัน/i)
  assert.match(explain['Generic Authentication Failure'], /account enumeration/i)
  assert.deepEqual(byStatus.get('user-not-found'), byStatus.get('password-wrong'))
  assert.equal(byStatus.get('user-not-found').message, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง')
})

test('Mission 3 uses Server-configured limits and describes the actual rate-limit result', () => {
  const mission = authenticationIsland.exercises[2]
  const explain = Object.fromEntries(mission.syntax)

  assert.equal(mission.concept, 'Login rate limiting')
  assert.match(mission.story, /Server.*กำหนด.*ขีดจำกัด/i)
  assert.match(mission.story, /ห้าครั้ง.*ห้านาที/)
  assert.match(mission.objective, /บล็อก.*ขีดจำกัด.*window.*ยังทำงาน/i)
  assert.match(mission.objective, /เวลารอ/)
  assert.doesNotMatch(mission.objective, /เปิดรอบใหม่/)
  assert.match(explain['Login Window'], /ช่วงเวลา.*นับ.*Login.*ล้มเหลว/i)
  assert.equal(explain['Number()'], undefined)
  assert.ok(explain['>='])
  assert.ok(explain['&&'])
  assert.match(
    mission.starterCode,
    /TODO\(attempt-count-source\):.*failed login attempts.*Server authentication state/i,
  )
})

test('Mission 4 scopes the existing state logic to the MFA gate after Password verification', () => {
  const mission = authenticationIsland.exercises[3]
  const explain = Object.fromEntries(mission.syntax)
  const passwordField = mission.dataContract.parameters
    .flatMap((parameter) => parameter.fields)
    .find((field) => field.path === 'account.passwordVerified')

  assert.equal(mission.title, 'รอ MFA ก่อนเปิดใช้งาน Session')
  assert.equal(mission.concept, 'Authentication state machine')
  assert.match(mission.story, /หลัง.*Password.*ผ่าน/i)
  assert.match(mission.story, /MFA.*ก่อน.*Session.*active/i)
  assert.match(mission.objective, /Session.*active.*Password.*ผ่าน.*MFA/i)
  assert.match(explain['MFA Gate'], /บังคับ MFA.*pending_mfa.*MFA.*สำเร็จ/i)
  assert.ok(explain['&&'])
  assert.ok(explain['||'])
  assert.equal(explain['account.mfaVerified'], undefined)
  assert.match(passwordField.description, /ก่อนเข้า MFA gate/i)
})

test('Mission 5 emphasizes token lifecycle and documents the updated token record', () => {
  const mission = authenticationIsland.exercises[4]
  const explain = Object.fromEntries(mission.syntax)
  const returnFields = new Map(
    mission.dataContract.returns.fields.map((field) => [field.path, field.type]),
  )

  assert.equal(mission.concept, 'Reset token lifecycle')
  assert.match(mission.objective, /purpose.*ถูกต้อง/i)
  assert.match(mission.objective, /ยังไม่ถูกใช้/)
  assert.match(mission.objective, /ยังไม่หมดอายุ/)
  assert.match(mission.objective, /ทำเครื่องหมาย.*ใช้แล้ว/)
  assert.equal(
    mission.dataContract.returns.displayShape,
    '{ ok, token: { purpose, used, expiresAt } }',
  )
  assert.equal(returnFields.get('result.token'), 'updated reset-token record')
  assert.equal(returnFields.get('result.token.purpose'), 'string')
  assert.equal(returnFields.get('result.token.used'), 'boolean')
  assert.equal(returnFields.get('result.token.expiresAt'), 'number')
  assert.match(explain['Consume Token'], /ใช้แล้ว.*ใช้ซ้ำไม่ได้/)
  for (const key of ['token.used', 'token.expiresAt', '<', '&&']) {
    assert.ok(explain[key], `${key} explanation`)
  }
})

test('Authentication wording review preserves progression, logic identity, and Theory backlog', () => {
  const exercises = authenticationIsland.exercises

  assert.deepEqual(
    exercises.map((exercise) => exercise.difficulty),
    [1, 1, 2, 2, 3],
  )
  assert.deepEqual(
    exercises.map((exercise) => exercise.progressionLevel),
    ['guided', 'supported', 'applied', 'combined', 'independent'],
  )
  assert.deepEqual(
    exercises.map((exercise) => exercise.learningContract.editablePoints),
    [1, 2, 2, 3, 4],
  )
  assert.deepEqual(
    exercises.map((exercise) => exercise.functionName),
    ['verifyLoginPassword', 'loginResponse', 'checkLoginLimit', 'completeMfaLogin', 'consumeResetToken'],
  )

  const theory = JSON.stringify(authenticationIsland.theory)
  assert.doesNotMatch(theory, /Stored Digest|Submitted Digest|Login Window|MFA Gate|Consume Token/)
})
