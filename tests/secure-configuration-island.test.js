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

  assert.deepEqual(secret({ SESSION_SECRET: 'mock-secret' }, 'SESSION_SECRET'), { ok: true, value: 'mock-secret' })
  assert.deepEqual(secret({ HARDCODED_PASSWORD: 'bad' }, 'HARDCODED_PASSWORD'), { ok: false, error: 'CONFIG_MISSING' })
  assert.deepEqual(errorResponse({ code: 'DB_DOWN', message: 'password=secret', stack: 'C:/internal/app.js' }), {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'เกิดข้อผิดพลาด กรุณาลองใหม่',
  })
  assert.deepEqual(audit({
    time: 1000,
    actor: 'u1',
    action: 'login',
    resource: 'account',
    outcome: 'denied',
    details: { email: 'nut@example.com', password: 'secret', nested: { token: 'abc' } },
  }), {
    time: 1000,
    actor: 'u1',
    action: 'login',
    resource: 'account',
    outcome: 'denied',
    details: { email: 'nut@example.com' },
  })
  assert.deepEqual(audit({
    time: 2,
    actor: 'u2',
    action: 'view',
    resource: 'doc',
    outcome: 'allowed',
    details: { authorization: 'Bearer abc', path: '/docs/1' },
  }), {
    time: 2,
    actor: 'u2',
    action: 'view',
    resource: 'doc',
    outcome: 'allowed',
    details: { path: '/docs/1' },
  })
  assert.deepEqual(headers('abc123'), {
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'nonce-abc123'; object-src 'none'; base-uri 'self'",
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  })
  assert.deepEqual(cors('https://learn.example', ['https://learn.example']), {
    allowed: true,
    headers: { 'Access-Control-Allow-Origin': 'https://learn.example', Vary: 'Origin' },
  })
  assert.deepEqual(cors('https://evil.example', ['https://learn.example']), { allowed: false, headers: {} })
})

test('keeps every Secure Configuration mission focused on a beginner Security decision', () => {
  secureConfigurationIsland.exercises.forEach((exercise, exerciseIndex) => {
    assertBeginnerLabContract(exercise, exerciseIndex)
  })
})
