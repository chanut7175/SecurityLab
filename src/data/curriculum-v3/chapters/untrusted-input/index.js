import { createPolicyConcept } from '../../policy-concept.js'
import { inputValidationScenarios } from './input-validation-regression-scenarios.js'

const contexts = ['Profile API', 'Checkout Form', 'Support Ticket', 'Partner Portal', 'Developer Console']

export const inputValidationConcept = createPolicyConcept({
  id: 'input-validation', chapterId: 'untrusted-input', title: 'Input Validation',
  functionBase: 'validateInput', previewFamily: 'form-database',
  scenarios: inputValidationScenarios,
  secureExpression: "typeof input.name === 'string' && input.name.trim().length >= 2 && Number.isInteger(input.age) && input.age >= 13",
  allowInput: { name: 'Mock Learner', age: 20 }, denyInput: { name: 'X', age: '20' },
  requirements: [
    'name ต้องเป็นข้อความหลังตัดช่องว่าง และยาวอย่างน้อย 2 ตัวอักษร',
    'age ต้องเป็นจำนวนเต็ม และมีค่าตั้งแต่ 13 ขึ้นไป',
  ],
  terms: ['Allowlist', 'Type Validation'], threat: 'Malformed input and validation bypass',
  protectedAsset: 'ข้อมูลโปรไฟล์จำลอง', decision: 'ยอมรับเฉพาะชนิดข้อมูลและช่วงค่าที่ประกาศ', boundary: 'Backend', contexts,
})

export const sqlInjectionConcept = createPolicyConcept({
  id: 'sql-injection', chapterId: 'untrusted-input', title: 'SQL Injection',
  functionBase: 'buildSafeQuery', previewFamily: 'request-query',
  secureExpression: "input.usesPlaceholders === true && Array.isArray(input.values) && input.values.length === 1 && input.query === 'SELECT * FROM users WHERE email = ?'",
  allowInput: { query: 'SELECT * FROM users WHERE email = ?', values: ['learner@example.test'], usesPlaceholders: true },
  denyInput: { query: "SELECT * FROM users WHERE email = '' OR 1=1 --", values: [], usesPlaceholders: false },
  query: { text: 'SELECT * FROM users WHERE email = ?', values: ['learner@example.test'] },
  terms: ['Prepared Statement', 'Parameterization'], threat: 'SQL Injection', protectedAsset: 'แถวข้อมูลผู้ใช้จำลอง',
  decision: 'แยกคำสั่ง SQL ออกจากค่าของผู้ใช้ด้วย placeholder', boundary: 'Backend / Mock Database', contexts,
})

export const xssConcept = createPolicyConcept({
  id: 'xss', chapterId: 'untrusted-input', title: 'Cross-Site Scripting (XSS)',
  functionBase: 'renderSafeText', previewFamily: 'rendered-content',
  secureExpression: "input.sink === 'textContent' && input.sanitized === true",
  allowInput: { value: '<b>hello</b>', sink: 'textContent', sanitized: true },
  denyInput: { value: '<img src=x onerror=alert(1)>', sink: 'innerHTML', sanitized: false },
  renderedText: '<img src=x onerror=alert(1)>', terms: ['Output Encoding', 'Safe Sink'], threat: 'Cross-Site Scripting',
  protectedAsset: 'Browser session จำลอง', decision: 'แสดงข้อมูลผู้ใช้เป็นข้อความผ่าน safe sink', boundary: 'Browser rendering boundary', contexts,
})

export const pathTraversalConcept = createPolicyConcept({
  id: 'path-traversal', chapterId: 'untrusted-input', title: 'Path Traversal',
  functionBase: 'resolveSafePath', previewFamily: 'request-query',
  secureExpression: "input.root === '/mock/uploads' && input.normalizedPath.startsWith('/mock/uploads/') && !input.normalizedPath.includes('..')",
  allowInput: { root: '/mock/uploads', normalizedPath: '/mock/uploads/avatar.png' },
  denyInput: { root: '/mock/uploads', normalizedPath: '/mock/uploads/../../secrets.txt' },
  terms: ['Canonical Path', 'Containment'], threat: 'Path Traversal', protectedAsset: 'ไฟล์จำลองนอก upload root',
  decision: 'อนุญาตเฉพาะ canonical path ที่อยู่ภายใน root', boundary: 'Backend file service mock', contexts,
})

export const safeFileUploadConcept = createPolicyConcept({
  id: 'safe-file-upload', chapterId: 'untrusted-input', title: 'Safe File Upload',
  functionBase: 'validateUpload', previewFamily: 'form-database',
  secureExpression: "input.mime === 'image/png' && input.signature === 'PNG' && input.size <= 1000000",
  allowInput: { name: 'avatar.png', mime: 'image/png', signature: 'PNG', size: 240000 },
  denyInput: { name: 'avatar.png.exe', mime: 'image/png', signature: 'MZ', size: 240000 },
  terms: ['File Signature', 'Size Limit'], threat: 'Malicious file upload', protectedAsset: 'พื้นที่จัดเก็บไฟล์จำลอง',
  decision: 'ตรวจ MIME, signature และขนาดก่อนรับไฟล์', boundary: 'Backend upload service mock', contexts,
})

export const untrustedInputConcepts = Object.freeze([
  inputValidationConcept, sqlInjectionConcept, xssConcept, pathTraversalConcept, safeFileUploadConcept,
])