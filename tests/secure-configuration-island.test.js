import test from 'node:test'
import assert from 'node:assert/strict'

import { secureConfigurationIsland } from '../src/data/islands/secure-configuration.js'
import { glossary } from '../src/data/course.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

const todoIds = (code) => [...code.matchAll(/TODO\(([^)]+)\)/g)].map((match) => match[1])

const solutionFor = (exercise) => new Function(`${exercise.solution}; return ${exercise.functionName};`)()

test('defines Secure Configuration and separates CSP from CORS', () => {
  assert.equal(secureConfigurationIsland.worldName, 'Secure Configuration')
  assert.deepEqual(secureConfigurationIsland.exercises.map((exercise) => exercise.functionName), [
    'readConfiguredSecret',
    'publicErrorResponse',
    'createAuditEvent',
    'securityHeaders',
    'corsPolicy',
  ])
  assert.ok(secureConfigurationIsland.theory.sections.some((section) => section.title === 'Content Security Policy'))
  assert.ok(secureConfigurationIsland.theory.sections.some((section) => section.title === 'Cross-Origin Resource Sharing'))
  assert.ok(secureConfigurationIsland.theory.sections.some((section) => section.title === 'CORS ≠ Authentication'))
  assert.ok(secureConfigurationIsland.theory.sections.some((section) => section.title === 'CORS ≠ Authorization'))
})

test('ships secure configuration solutions without secret or error leakage', () => {
  const [secret, errorResponse, audit, headers, cors] = secureConfigurationIsland.exercises.map(solutionFor)

  assert.deepEqual(secret({ SESSION_SECRET: 'mock-secret' }, { query: { name: 'SESSION_SECRET' } }), { ok: true, value: 'mock-secret' })
  assert.deepEqual(secret({ HARDCODED_PASSWORD: 'bad' }, { query: { name: 'HARDCODED_PASSWORD' } }), { ok: false, error: 'CONFIG_MISSING' })
  assert.deepEqual(errorResponse({ code: 'DB_DOWN', message: 'password=secret', stack: 'C:/internal/app.js' }), {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'เกิดข้อผิดพลาด กรุณาลองใหม่',
  })
  assert.deepEqual(audit({ userId: 'u1' }, {
    time: 1000,
    action: 'login',
    resource: 'account',
    outcome: 'denied',
    path: '/login',
    body: { actor: 'attacker', email: 'nut@example.com', password: 'secret', token: 'abc' },
  }), {
    time: 1000,
    actor: 'u1',
    action: 'login',
    resource: 'account',
    outcome: 'denied',
    details: { email: 'nut@example.com', path: '/login' },
  })
  assert.deepEqual(audit({ userId: 'u2' }, {
    time: 2,
    action: 'view',
    resource: 'doc',
    outcome: 'allowed',
    path: '/docs/1',
    body: { actor: 'u9', email: 'reader@example.com', token: 'Bearer abc' },
  }), {
    time: 2,
    actor: 'u2',
    action: 'view',
    resource: 'doc',
    outcome: 'allowed',
    details: { email: 'reader@example.com', path: '/docs/1' },
  })
  assert.deepEqual(headers({ cspNonce: 'abc123' }), {
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'nonce-abc123'; object-src 'none'; base-uri 'self'",
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  })
  assert.deepEqual(cors({ headers: { origin: 'https://learn.example' } }, ['https://learn.example']), {
    allowed: true,
    headers: { 'Access-Control-Allow-Origin': 'https://learn.example', Vary: 'Origin' },
  })
  assert.deepEqual(cors({ headers: { origin: 'https://evil.example' } }, ['https://learn.example']), { allowed: false, headers: {} })
})

test('keeps every Secure Configuration mission focused on a beginner Security decision', () => {
  secureConfigurationIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})

test('keeps Lab 5 progression on security decisions instead of Contract key discovery', () => {
  const missions = secureConfigurationIsland.exercises

  assert.deepEqual(missions.map((mission) => mission.id), [
    'config-1-secret',
    'config-2-error',
    'config-3-audit',
    'config-4-headers',
    'config-5-cors',
  ])
  assert.deepEqual(missions.map((mission) => todoIds(mission.starterCode).length), [1, 2, 2, 2, 3])

  assert.match(missions[3].starterCode, /const nonce = String\(request\.cspNonce\)/)
  assert.doesNotMatch(missions[3].starterCode, /csp-nonce-source|request\.nonceValue/)
  assert.deepEqual(todoIds(missions[3].starterCode), ['csp-object-source', 'csp-header-value'])

  assert.match(missions[4].starterCode, /const origin = request\.headers\.origin/)
  assert.doesNotMatch(missions[4].starterCode, /cors-origin-source|originName/)
  assert.deepEqual(todoIds(missions[4].starterCode), [
    'cors-origin-allowlist',
    'cors-allow-origin',
    'cors-vary-origin',
  ])
})

test('documents Lab 5 safe and denied behavior without hidden requirements', () => {
  const [secret, errorResponse, audit, headers, cors] = secureConfigurationIsland.exercises

  assert.deepEqual(secret.dataContract.examples.map((example) => example.output), [
    { ok: true, value: 'mock-secret' },
    { ok: false, error: 'CONFIG_MISSING' },
  ])
  assert.match(secret.story, /Deployment Configuration/)
  assert.doesNotMatch(secret.story, /fallback/i)

  assert.equal(errorResponse.tests.length, 1)
  assert.deepEqual(errorResponse.tests[0].expected, {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'เกิดข้อผิดพลาด กรุณาลองใหม่',
  })
  assert.deepEqual(
    audit.dataContract.returns.fields.map((field) => field.path),
    ['result.time', 'result.actor', 'result.action', 'result.resource', 'result.outcome', 'result.details.email', 'result.details.path'],
  )

  assert.match(headers.objective, /Browser/)
  assert.ok(headers.syntax.some(([label, explanation]) => label === 'Security flow' && /Server.*Browser/.test(explanation)))
  assert.match(cors.objective, /Browser/)
  assert.ok(cors.syntax.some(([label, explanation]) => label === 'CORS flow' && /Browser.*Server.*Browser/.test(explanation)))
  assert.deepEqual(cors.dataContract.examples.map((example) => example.output), [
    { allowed: true, headers: { 'Access-Control-Allow-Origin': 'https://learn.example', Vary: 'Origin' } },
    { allowed: false, headers: {} },
    { allowed: false, headers: {} },
  ])
  assert.ok(cors.tests.some((testCase) => testCase.args[0].headers.origin === 'https://learn.example.attacker.com'))
})

test('connects every Lab 5 term to a structured central Glossary entry', () => {
  const glossaryByTerm = new Map(glossary.map((entry) => [entry.term, entry]))
  const lab5Terms = new Set(secureConfigurationIsland.exercises.flatMap((mission) => mission.relatedTerms))

  assert.ok(lab5Terms.size > 0)
  lab5Terms.forEach((term) => {
    const entry = glossaryByTerm.get(term)
    assert.ok(entry, term)
    assert.equal(typeof entry.difficulty, 'string', `${term}: difficulty`)
    assert.equal(typeof entry.explanation, 'string', `${term}: explanation`)
    assert.equal('level' in entry, false, `${term}: no level alias`)
    assert.equal('description' in entry, false, `${term}: no description alias`)
    assert.ok(entry.relatedLabs.some((exerciseId) => exerciseId.startsWith('config-')), `${term}: Lab 5 relation`)
  })

  glossary.forEach((entry) => {
    entry.relatedTerms.forEach((term) => assert.ok(glossaryByTerm.has(term), `${entry.term} -> ${term}`))
  })
})
