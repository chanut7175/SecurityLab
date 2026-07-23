import test from 'node:test'
import assert from 'node:assert/strict'

import { secureConfigurationIsland } from '../src/data/islands/secure-configuration.js'
import { assertBeginnerLabContract } from './helpers/beginner-lab-contract.js'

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
