import { createPolicyConcept } from '../../policy-concept.js'

const contexts = ['Customer Session', 'Admin Session', 'Mobile Web', 'Partner Portal', 'Support Console']
const preview = 'session-console'

export const cookieFlagsConcept = createPolicyConcept({
  id: 'cookie-flags', chapterId: 'session-integrity', title: 'Secure Cookie Flags', functionBase: 'checkCookieFlags', previewFamily: preview,
  secureExpression: "input.httpOnly === true && input.secure === true && (input.sameSite === 'Lax' || input.sameSite === 'Strict')",
  allowInput: { httpOnly: true, secure: true, sameSite: 'Lax' },
  denyInput: { httpOnly: false, secure: false, sameSite: 'None' },
  terms: ['HttpOnly', 'Secure', 'SameSite'], threat: 'Session cookie theft and cross-site sending', protectedAsset: 'Session ID จำลอง',
  decision: 'ตั้ง HttpOnly, Secure และ SameSite ที่เหมาะสม', boundary: 'Backend response cookie policy', contexts,
})

export const sessionRotationConcept = createPolicyConcept({
  id: 'session-rotation', chapterId: 'session-integrity', title: 'Session ID Rotation', functionBase: 'checkSessionRotation', previewFamily: preview,
  secureExpression: 'input.authenticated === true && input.rotated === true && input.oldSessionId !== input.newSessionId',
  allowInput: { authenticated: true, rotated: true, oldSessionId: 'mock-old', newSessionId: 'mock-new' },
  denyInput: { authenticated: true, rotated: false, oldSessionId: 'mock-fixed', newSessionId: 'mock-fixed' },
  terms: ['Session Fixation', 'Session Rotation'], threat: 'Session fixation', protectedAsset: 'Authenticated session จำลอง',
  decision: 'เปลี่ยน Session ID หลัง Login หรือยกระดับสิทธิ์', boundary: 'Backend session store', contexts,
  redact: ['oldSessionId', 'newSessionId'],
})

export const sessionExpirationConcept = createPolicyConcept({
  id: 'session-expiration', chapterId: 'session-integrity', title: 'Idle & Absolute Expiration', functionBase: 'checkSessionExpiry', previewFamily: preview,
  secureExpression: 'input.now < input.idleExpiresAt && input.now < input.absoluteExpiresAt && input.revoked === false',
  allowInput: { now: 1000, idleExpiresAt: 2000, absoluteExpiresAt: 5000, revoked: false },
  denyInput: { now: 6000, idleExpiresAt: 7000, absoluteExpiresAt: 5000, revoked: false },
  terms: ['Idle Timeout', 'Absolute Timeout'], threat: 'Long-lived stolen session', protectedAsset: 'Session lifetime จำลอง',
  decision: 'ยอมรับ session เมื่อยังไม่พ้นทั้ง idle และ absolute timeout', boundary: 'Backend session validation', contexts,
})

export const csrfConcept = createPolicyConcept({
  id: 'csrf', chapterId: 'session-integrity', title: 'Cross-Site Request Forgery (CSRF)', functionBase: 'checkCsrfRequest', previewFamily: preview,
  secureExpression: "input.token === input.sessionToken && input.origin === 'https://training.example.test' && input.method === 'POST'",
  allowInput: { token: 'mock-csrf-1', sessionToken: 'mock-csrf-1', origin: 'https://training.example.test', method: 'POST' },
  denyInput: { token: 'missing', sessionToken: 'mock-csrf-1', origin: 'https://evil.example.test', method: 'POST' },
  requestSource: { trustedSite: 'https://training.example.test', evilSite: 'https://evil.example.test' },
  terms: ['CSRF Token', 'Origin Check'], threat: 'Cross-site forged state change', protectedAsset: 'คำสั่งเปลี่ยนข้อมูลจำลอง',
  decision: 'ตรวจ token และ Origin สำหรับคำขอเปลี่ยนสถานะ', boundary: 'Backend request validation', contexts,
  redact: ['token', 'sessionToken'],
})

export const sessionRevocationConcept = createPolicyConcept({
  id: 'session-revocation', chapterId: 'session-integrity', title: 'Server-Side Session Revocation', functionBase: 'checkSessionRevocation', previewFamily: preview,
  secureExpression: 'input.revoked === false && input.sessionVersion === input.accountVersion',
  allowInput: { revoked: false, sessionVersion: 3, accountVersion: 3 },
  denyInput: { revoked: true, sessionVersion: 2, accountVersion: 3 },
  terms: ['Revocation', 'Session Version'], threat: 'Continued use after logout or compromise', protectedAsset: 'สถานะ Login จำลอง',
  decision: 'ตรวจสถานะ revoke และ version จาก Server ทุกครั้ง', boundary: 'Backend session store', contexts,
})

export const sessionIntegrityConcepts = Object.freeze([
  cookieFlagsConcept, sessionRotationConcept, sessionExpirationConcept, csrfConcept, sessionRevocationConcept,
])