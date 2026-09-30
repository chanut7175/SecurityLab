import { createPolicyConcept } from '../../policy-concept.js'
import { rateLimitingConcept } from './rate-limiting.js'

const contexts = ['Customer Account', 'Admin Portal', 'Mobile App', 'Partner Login', 'Developer Console']

export const passwordHashingConcept = createPolicyConcept({
  id: 'password-hashing', chapterId: 'authentication', title: 'Password Hashing',
  functionBase: 'storePasswordSafely', previewFamily: 'form-database',
  secureExpression: "input.algorithm === 'argon2id' && input.storedHash.startsWith('mock$argon2id$') && input.storedHash !== input.password",
  allowInput: { password: 'MockOnly!234', storedHash: 'mock$argon2id$abc123', algorithm: 'argon2id' },
  denyInput: { password: 'MockOnly!234', storedHash: 'MockOnly!234', algorithm: 'plaintext' },
  terms: ['Argon2id', 'Salted Hash'], threat: 'Credential database exposure', protectedAsset: 'รหัสผ่านบัญชีจำลอง',
  decision: 'จัดเก็บเฉพาะ salted password hash ที่ไม่เท่ากับ plaintext', boundary: 'Backend credential service mock', contexts,
  redact: ['password', 'storedHash'],
})

export const passwordPolicyConcept = createPolicyConcept({
  id: 'password-policy', chapterId: 'authentication', title: 'Strong Password Policy',
  functionBase: 'checkPasswordPolicy', previewFamily: 'form-database',
  secureExpression: "typeof input.password === 'string' && input.password.length >= 12 && /[A-Z]/.test(input.password) && /[0-9]/.test(input.password)",
  allowInput: { password: 'MockSecure1234' }, denyInput: { password: 'password' },
  terms: ['Password Policy', 'Passphrase'], threat: 'Weak password guessing', protectedAsset: 'บัญชีผู้ใช้จำลอง',
  decision: 'บังคับความยาวและความหลากหลายขั้นต่ำก่อนสมัคร', boundary: 'Backend registration service', contexts,
  redact: ['password'],
})

export const genericLoginFailureConcept = createPolicyConcept({
  id: 'generic-login-failure', chapterId: 'authentication', title: 'Generic Login Failure',
  functionBase: 'checkLoginFailureResponse', previewFamily: 'session-console',
  secureExpression: "input.message === 'INVALID_CREDENTIALS' && input.status === 401 && input.revealsAccount === false",
  allowInput: { message: 'INVALID_CREDENTIALS', status: 401, revealsAccount: false },
  denyInput: { message: 'EMAIL_NOT_FOUND', status: 404, revealsAccount: true },
  terms: ['Account Enumeration', 'Generic Error'], threat: 'Account enumeration', protectedAsset: 'รายชื่อบัญชีจำลอง',
  decision: 'ตอบข้อผิดพลาด Login แบบเดียวกันไม่ว่าบัญชีมีอยู่หรือไม่', boundary: 'Backend authentication service', contexts,
})

export const mfaResetLifecycleConcept = createPolicyConcept({
  id: 'mfa-reset-lifecycle', chapterId: 'authentication', title: 'MFA & Reset Lifecycle',
  functionBase: 'authorizeReset', previewFamily: 'session-console',
  secureExpression: 'input.factorVerified === true && input.oneTimeToken === true && input.expired === false && input.used === false',
  allowInput: { factorVerified: true, oneTimeToken: true, expired: false, used: false },
  denyInput: { factorVerified: false, oneTimeToken: true, expired: false, used: false },
  terms: ['MFA', 'One-Time Token'], threat: 'Account recovery takeover', protectedAsset: 'วงจรกู้คืนบัญชีจำลอง',
  decision: 'อนุญาต Reset เมื่อยืนยัน factor และ token ยังใช้ได้เพียงครั้งเดียว', boundary: 'Backend recovery service', contexts,
  redact: ['token'],
})

export const authenticationConcepts = Object.freeze([
  passwordHashingConcept,
  passwordPolicyConcept,
  genericLoginFailureConcept,
  rateLimitingConcept,
  mfaResetLifecycleConcept,
])