import { createPolicyConcept } from '../../policy-concept.js'

const contexts = ['Public API', 'Account Service', 'Admin Console', 'Partner Gateway', 'Static Web App']
const preview = 'delivery-console'

export const secretConfigurationConcept = createPolicyConcept({
  id: 'secret-configuration', chapterId: 'secure-delivery', title: 'Secret Configuration', functionBase: 'checkSecretConfig', previewFamily: preview,
  secureExpression: 'input.fromEnvironment === true && input.hardcoded === false && input.configured === true',
  allowInput: { fromEnvironment: true, hardcoded: false, configured: true },
  denyInput: { fromEnvironment: false, hardcoded: true, configured: true },
  terms: ['Secret Management', 'Fail Fast'], threat: 'Source-code secret exposure', protectedAsset: 'ค่าลับจำลอง',
  decision: 'อ่าน secret จาก configuration ภายนอกและหยุดเมื่อไม่มีค่า', boundary: 'Backend configuration boundary', contexts,
  redact: ['secret'],
})

export const sensitiveDataExposureConcept = createPolicyConcept({
  id: 'sensitive-data-exposure', chapterId: 'secure-delivery', title: 'Sensitive Data Exposure', functionBase: 'checkPublicProjection', previewFamily: preview,
  secureExpression: 'input.sensitiveIncluded === false && Array.isArray(input.fields) && input.fields.every((field) => input.publicFields.includes(field))',
  allowInput: { fields: ['id', 'displayName'], publicFields: ['id', 'displayName'], sensitiveIncluded: false },
  denyInput: { fields: ['id', 'passwordHash'], publicFields: ['id', 'displayName'], sensitiveIncluded: true },
  terms: ['Data Minimization', 'Response Projection'], threat: 'Sensitive field disclosure', protectedAsset: 'ข้อมูลสำคัญใน record จำลอง',
  decision: 'ส่งกลับเฉพาะ public-field allowlist', boundary: 'Backend API response boundary', contexts,
})

export const httpsHstsConcept = createPolicyConcept({
  id: 'https-hsts', chapterId: 'secure-delivery', title: 'HTTPS & HSTS', functionBase: 'checkTransportPolicy', previewFamily: preview,
  secureExpression: "input.protocol === 'https:' && input.hsts.startsWith('max-age=') && input.includeSubDomains === true",
  allowInput: { protocol: 'https:', hsts: 'max-age=31536000', includeSubDomains: true },
  denyInput: { protocol: 'http:', hsts: '', includeSubDomains: false },
  responseHeaders: { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' },
  terms: ['TLS', 'HSTS'], threat: 'Network interception and downgrade', protectedAsset: 'ข้อมูลระหว่างรับส่งจำลอง',
  decision: 'ให้บริการผ่าน HTTPS และส่ง HSTS policy', boundary: 'Delivery / reverse proxy boundary', contexts,
})

export const securityHeadersCspConcept = createPolicyConcept({
  id: 'security-headers-csp', chapterId: 'secure-delivery', title: 'Security Headers & CSP', functionBase: 'checkCspPolicy', previewFamily: preview,
  secureExpression: "input.nonceRequired === true && input.unsafeInline === false && input.objectSrc === 'none'",
  allowInput: { nonceRequired: true, unsafeInline: false, objectSrc: 'none' },
  denyInput: { nonceRequired: false, unsafeInline: true, objectSrc: 'any' },
  responseHeaders: { 'Content-Security-Policy': "default-src 'self'; object-src 'none'; script-src 'nonce-mock'" },
  terms: ['CSP', 'Nonce'], threat: 'Untrusted script execution', protectedAsset: 'Browser execution policy จำลอง',
  decision: 'ใช้ nonce-based CSP และไม่เปิด unsafe-inline', boundary: 'HTTP response header boundary', contexts,
})

export const corsAllowlistConcept = createPolicyConcept({
  id: 'cors-allowlist', chapterId: 'secure-delivery', title: 'CORS Exact-Origin Allowlist', functionBase: 'checkCorsOrigin', previewFamily: preview,
  secureExpression: 'input.exactMatch === true && Array.isArray(input.allowedOrigins) && input.allowedOrigins.includes(input.origin)',
  allowInput: { origin: 'https://app.example.test', allowedOrigins: ['https://app.example.test'], exactMatch: true },
  denyInput: { origin: 'https://app.example.test.evil.test', allowedOrigins: ['https://app.example.test'], exactMatch: false },
  responseHeaders: { 'Access-Control-Allow-Origin': 'https://app.example.test', Vary: 'Origin' },
  terms: ['CORS', 'Origin Allowlist'], threat: 'Cross-origin data access', protectedAsset: 'API response จำลอง',
  decision: 'อนุญาตเฉพาะ Origin ที่ตรง allowlist แบบ exact match', boundary: 'Backend CORS policy', contexts,
})

export const secureDeliveryConcepts = Object.freeze([
  secretConfigurationConcept, sensitiveDataExposureConcept, httpsHstsConcept, securityHeadersCspConcept, corsAllowlistConcept,
])