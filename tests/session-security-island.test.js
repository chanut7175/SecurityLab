import test from 'node:test'
import assert from 'node:assert/strict'

import { glossary } from '../src/data/course.js'
import { sessionSecurityIsland } from '../src/data/islands/session-security.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

const solutionFor = (exercise) => new Function(`${exercise.solution}; return ${exercise.functionName};`)()

test('defines the approved Session, Cookie & CSRF curriculum', () => {
  assert.equal(sessionSecurityIsland.id, 'session-security')
  assert.deepEqual(sessionSecurityIsland.exercises.map((exercise) => exercise.functionName), [
    'createSessionCookie',
    'shouldRotateSession',
    'isSessionActive',
    'validateCsrfRequest',
    'revokeSession',
  ])
  assert.ok(sessionSecurityIsland.theory.sections.some((section) => section.title.includes('CSRF')))
})

test('ships secure Session, Cookie & CSRF solutions', () => {
  const [cookie, rotate, active, csrf, revoke] = sessionSecurityIsland.exercises.map(solutionFor)

  assert.deepEqual(cookie(true), { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' })
  assert.deepEqual(cookie(false), { httpOnly: true, secure: false, sameSite: 'Lax', path: '/' })
  assert.deepEqual(rotate({ event: 'login' }, 'old', 'new'), { rotated: true, sessionId: 'new' })
  assert.deepEqual(rotate({ event: 'page-view' }, 'old', 'new'), { rotated: false, sessionId: 'old' })
  assert.equal(active({ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 4000), true)
  assert.equal(active({ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 5000), false)
  assert.equal(csrf({ method: 'GET', cookieAuthenticated: true }, {}), true)
  assert.equal(csrf({ method: 'POST', cookieAuthenticated: true, headerToken: 'abc' }, { csrfToken: 'abc' }), true)
  assert.equal(csrf({ method: 'POST', cookieAuthenticated: true, headerToken: 'wrong' }, { csrfToken: 'abc' }), false)
  assert.deepEqual(revoke({ sessionId: 's1', user: { id: 'u1' } }), {
    revoked: true,
    sessionId: null,
    user: null,
  })
})

test('keeps every Session mission focused on a beginner Security decision', () => {
  sessionSecurityIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})

test('uses behavior-oriented goals and explains new Lab 4 security terms', () => {
  const [cookie, rotation, expiry, csrf, revoke] = sessionSecurityIsland.exercises

  assert.match(cookie.objective, /ปกป้อง Session Cookie/)
  assert.doesNotMatch(cookie.objective, /httpOnly|sameSite|secure|path/i)
  assert.match(rotation.objective, /Session ID ใหม่/)
  assert.match(expiry.objective, /เวลาจำกัดทั้งสองแบบ/)
  assert.match(csrf.objective, /พิสูจน์.*แอป/)
  assert.match(revoke.objective, /Session เดิม.*เรียก API ต่อไม่ได้/)

  const explainLabels = (mission) => mission.syntax.map(([label]) => label)
  const assertExplains = (mission, terms) => {
    const labels = explainLabels(mission)
    terms.forEach((term) => assert.ok(labels.includes(term), `${mission.id}: Explain Box is missing ${term}`))
  }

  assertExplains(cookie, ['HttpOnly', 'Secure', 'SameSite', 'Path'])
  assertExplains(rotation, ['Session Rotation', 'Trust Level'])
  assertExplains(expiry, ['Idle Timeout', 'Absolute Timeout'])
  assertExplains(csrf, ['CSRF Token', 'Request Header', 'Session Token'])
  assertExplains(revoke, ['Session Revocation'])
})

test('keeps only real learner decisions as Lab 4 TODOs', () => {
  const expectedEditablePoints = [1, 1, 2, 3, 3]

  sessionSecurityIsland.exercises.forEach((mission, index) => {
    const todoCount = mission.starterCode.match(/TODO\(/g)?.length ?? 0
    assert.equal(todoCount, expectedEditablePoints[index], `${mission.id}: unexpected TODO count`)
    assert.equal(mission.editableRegions.length, expectedEditablePoints[index], `${mission.id}: unexpected editable region count`)
    assert.equal(mission.learningContract.editablePoints, expectedEditablePoints[index], `${mission.id}: unexpected learning contract count`)
  })

  const rotation = sessionSecurityIsland.exercises[1]
  assert.match(rotation.starterCode, /const event = request\.event\s*$/m)
  assert.doesNotMatch(rotation.starterCode, /session-event-source/)
  assert.deepEqual(rotation.editableRegions.map((region) => region.id), ['session-rotation-policy'])
})

test('links every Lab 4 mission to its approved Related Terms', () => {
  const expectedTerms = [
    ['Cookie', 'Session Cookie', 'HttpOnly', 'Secure', 'SameSite', 'Path'],
    ['Session', 'Session ID', 'Session Rotation', 'Trust Level'],
    ['Idle Timeout', 'Absolute Timeout'],
    ['CSRF', 'CSRF Token', 'Session Cookie', 'Request Header', 'Session Token'],
    ['Session', 'Session Revocation', 'Logout'],
  ]

  assert.deepEqual(
    sessionSecurityIsland.exercises.map((mission) => mission.relatedTerms),
    expectedTerms,
  )
})

test('provides structured central Glossary entries for every Lab 4 Related Term', () => {
  const glossaryByTerm = new Map(glossary.map((entry) => [entry.term, entry]))
  const requiredTerms = new Set(sessionSecurityIsland.exercises.flatMap((mission) => mission.relatedTerms))

  for (const term of requiredTerms) {
    const entry = glossaryByTerm.get(term)
    assert.ok(entry, `Glossary is missing ${term}`)
    assert.equal(typeof entry.explanation, 'string', `${term}: explanation`)
    assert.equal(typeof entry.example, 'string', `${term}: example`)
    assert.ok(Array.isArray(entry.relatedLabs), `${term}: relatedLabs`)
    assert.ok(Array.isArray(entry.relatedTerms), `${term}: relatedTerms`)
    assert.match(entry.difficulty, /^(Beginner|Intermediate|Advanced)$/, `${term}: difficulty tag`)
    assert.match(entry.firstAppears, /^Lab \d+ · Mission \d+$/, `${term}: firstAppears`)
  }
})
