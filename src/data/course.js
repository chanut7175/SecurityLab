import { islands } from './islands/index.js'
import { secureConfigurationGlossary } from './secure-configuration-glossary.js'

export const labs = islands

export const finalProject = {
  id: 'final-project',
  title: 'Secure Docs: Final Boss',
  biome: 'boss',
  worldName: 'Boss Fortress',
  skills: ['Session', 'Authentication', 'Authorization', 'Safe failure'],
  subtitle: 'รวม AuthN + AuthZ + Session + Safe Failure ในด่านเดียว',
  concept: 'Defense in depth',
  story: 'คุณได้รับ request จาก Team Document Portal ต้องตัดสินให้ถูกว่า view, edit หรือ delete ทำได้หรือไม่',
  objective: 'สร้าง secureDocumentAction(request) ที่ตรวจ session ก่อน จากนั้นบังคับ role + ownership + action และ deny ทุกกรณีที่ไม่รู้จัก',
  functionName: 'secureDocumentAction',
  starterCode: `function secureDocumentAction(request) {
  // TODO 1: destructure ข้อมูลจาก request
  // TODO 2: ตรวจ authenticated และ expiresAt
  // TODO 3: คืน 401 เมื่อ session ไม่ active
  // TODO 4: ตรวจ user, document และ action allowlist
  // TODO 5: สร้าง isAdmin และ isOwner
  // TODO 6: บังคับกฎ view, edit และ delete
  // TODO 7: ปิดท้ายด้วย deny by default

  return { allowed: false, status: 403, reason: 'FORBIDDEN' }
}`,
  solution: `function secureDocumentAction(request) {
  const { session, now, user, document, action } = request

  const sessionActive = session?.authenticated === true &&
    Number.isFinite(session.expiresAt) &&
    now < session.expiresAt

  if (!sessionActive) {
    return { allowed: false, status: 401, reason: 'AUTH_REQUIRED' }
  }

  if (!user || !document || !['view', 'edit', 'delete'].includes(action)) {
    return { allowed: false, status: 403, reason: 'FORBIDDEN' }
  }

  const isAdmin = user.role === 'admin'
  const isOwner = user.id === document.ownerId

  if (action === 'view' && (document.visibility === 'team' || isOwner || isAdmin)) {
    return { allowed: true, status: 200, reason: 'ALLOWED' }
  }
  if (action === 'edit' && (isOwner || isAdmin)) {
    return { allowed: true, status: 200, reason: 'ALLOWED' }
  }
  if (action === 'delete' && isAdmin) {
    return { allowed: true, status: 200, reason: 'ALLOWED' }
  }

  return { allowed: false, status: 403, reason: 'FORBIDDEN' }
}`,
  explanation: 'คำตอบตรวจจากขอบนอกเข้าหาด้านใน: session → request shape → role/ownership/action → deny by default ทำให้ไม่มีทางลัดที่เคสแปลกจะได้รับอนุญาต',
  syntax: [
    ['destructuring', 'แยก field จาก request ให้อ่าน policy ง่าย'],
    ['session?.authenticated', 'ป้องกัน session ที่ขาดหาย'],
    ['deny by default', 'บรรทัดสุดท้ายปฏิเสธทุกเคสที่ไม่เข้ากฎ'],
  ],
  hints: [
    'เริ่มจากคืน 401 เมื่อ session ไม่ active',
    'เช็ก allowlist ของ action ก่อนเข้ากฎสิทธิ์',
    'แยก isAdmin และ isOwner เป็นตัวแปรก่อน',
  ],
  requirements: [
    ['01', 'Authenticate', 'ตรวจ session และ expiry ทุกครั้ง'],
    ['02', 'Authorize', 'ตรวจ action, role และ owner ฝั่ง server'],
    ['03', 'Fail closed', 'Unknown/missing input ต้องได้ DENY'],
    ['04', 'Safe response', 'ไม่ส่งชื่อ private document ใน error'],
    ['05', 'Audit ready', 'ผลลัพธ์มี reason code ที่นำไป log ได้'],
  ],
  tests: [
    { label: 'Session หมดอายุคืน 401', args: [{ session: { authenticated: true, expiresAt: 1000 }, now: 1000, user: { id: 'u1', role: 'admin' }, document: { ownerId: 'u1', visibility: 'private' }, action: 'delete' }], expected: { allowed: false, status: 401, reason: 'AUTH_REQUIRED' } },
    { label: 'สมาชิกดูเอกสารของทีมได้', args: [{ session: { authenticated: true, expiresAt: 9000 }, now: 1000, user: { id: 'u2', role: 'member' }, document: { ownerId: 'u1', visibility: 'team' }, action: 'view' }], expected: { allowed: true, status: 200, reason: 'ALLOWED' } },
    { label: 'เจ้าของแก้เอกสารส่วนตัวได้', args: [{ session: { authenticated: true, expiresAt: 9000 }, now: 1000, user: { id: 'u1', role: 'member' }, document: { ownerId: 'u1', visibility: 'private' }, action: 'edit' }], expected: { allowed: true, status: 200, reason: 'ALLOWED' } },
    { label: 'สมาชิกคนอื่นแก้ไขไม่ได้', args: [{ session: { authenticated: true, expiresAt: 9000 }, now: 1000, user: { id: 'u2', role: 'member' }, document: { ownerId: 'u1', visibility: 'private' }, action: 'edit' }], expected: { allowed: false, status: 403, reason: 'FORBIDDEN' } },
    { label: 'เฉพาะผู้ดูแลเท่านั้นที่ลบได้', args: [{ session: { authenticated: true, expiresAt: 9000 }, now: 1000, user: { id: 'u1', role: 'member' }, document: { ownerId: 'u1', visibility: 'private' }, action: 'delete' }], expected: { allowed: false, status: 403, reason: 'FORBIDDEN' } },
    { label: 'ผู้ดูแลลบได้', args: [{ session: { authenticated: true, expiresAt: 9000 }, now: 1000, user: { id: 'a1', role: 'admin' }, document: { ownerId: 'u1', visibility: 'private' }, action: 'delete' }], expected: { allowed: true, status: 200, reason: 'ALLOWED' } },
    { label: 'การกระทำที่ไม่รู้จักถูกปฏิเสธโดยค่าเริ่มต้น', args: [{ session: { authenticated: true, expiresAt: 9000 }, now: 1000, user: { id: 'a1', role: 'admin' }, document: { ownerId: 'u1', visibility: 'private' }, action: 'publish' }], expected: { allowed: false, status: 403, reason: 'FORBIDDEN' } },
  ],
}

const legacyGlossary = [
  ['Authentication (AuthN)', 'การพิสูจน์ว่าผู้ใช้เป็นใคร เช่น password, passkey หรือ MFA'],
  ['Authorization (AuthZ)', 'การตัดสินว่า identity นั้นทำ action ใดกับ resource ใดได้'],
  ['Session', 'สถานะชั่วคราวที่เชื่อมผู้ใช้ที่ Login แล้วกับ request ต่างๆ'],
  ['Validation', 'การตรวจ type, format, range และ business rule ของข้อมูล'],
  ['Encoding', 'การแปลงอักขระให้แสดงผลได้ปลอดภัยตาม context เช่น HTML'],
  ['Allowlist', 'การอนุญาตเฉพาะค่า field หรือ action ที่รู้จัก'],
  ['Deny by default', 'ถ้าไม่มี policy บอกให้อนุญาตอย่างชัดเจน ให้ปฏิเสธ'],
  ['RBAC', 'การกำหนดสิทธิ์ตาม Role เช่น Member, Editor, Admin'],
  ['ABAC', 'การตัดสินจาก Attribute ของ user, resource, action และ environment'],
  ['CSRF', 'การหลอก browser ที่มี session ให้ส่งคำขอเปลี่ยนข้อมูล'],
  ['XSS', 'การที่ข้อมูลที่ไม่น่าเชื่อถือถูกตีความและรันเป็น script ใน browser'],
  ['Threat Model', 'การระบุ asset, trust boundary, threat และ control ก่อนหรือระหว่างออกแบบ'],
]

export const totalLabExercises = labs.reduce((total, lab) => total + lab.exercises.length, 0)

const legacyGlossaryMetadata = {
  'Authentication (AuthN)': {
    example: 'ผู้ใช้ Login ด้วย Password แล้ว Server ยืนยันว่าเป็นบัญชี u1',
    relatedLabs: ['auth-1-password'],
    relatedTerms: ['Authorization (AuthZ)', 'Session'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 2 · Mission 1',
  },
  'Authorization (AuthZ)': {
    example: 'ผู้ใช้ u1 อ่านเอกสารได้เมื่อเป็นเจ้าของหรือได้รับสิทธิ์',
    relatedLabs: ['access-1-ownership', 'config-5-cors'],
    relatedTerms: ['Authentication (AuthN)', 'Deny by default'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 3 · Mission 1',
  },
  Session: {
    example: 'หลัง Login Server ผูก Session ID กับผู้ใช้ แล้วตรวจ Session ในทุก Request',
    relatedLabs: ['session-2-rotation', 'session-5-revoke'],
    relatedTerms: ['Session ID', 'Session Cookie', 'Session Revocation'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 2',
  },
  Validation: {
    example: 'Server ยอมรับอายุเฉพาะจำนวนเต็มระหว่าง 13–120',
    relatedLabs: ['input-1-validation'],
    relatedTerms: ['Allowlist', 'Encoding'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 1 · Mission 1',
  },
  Encoding: {
    example: 'แสดง <script> เป็นตัวอักษรบนหน้าเว็บแทนการตีความเป็น HTML',
    relatedLabs: ['input-3-xss'],
    relatedTerms: ['XSS', 'Validation'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 1 · Mission 3',
  },
  Allowlist: {
    example: 'Server ยอมรับค่า sort เฉพาะ newest, oldest และ popular',
    relatedLabs: ['input-2-allowlist', 'config-1-secret'],
    relatedTerms: ['Validation', 'Deny by default'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 1 · Mission 2',
  },
  'Deny by default': {
    example: 'Action ที่ไม่อยู่ใน policy จะถูกปฏิเสธ แม้ผู้ใช้จะเป็น Admin',
    relatedLabs: ['access-1-ownership'],
    relatedTerms: ['Authorization (AuthZ)', 'Allowlist'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 3 · Mission 1',
  },
  RBAC: {
    example: 'Role admin ลบเอกสารได้ แต่ role member ลบไม่ได้',
    relatedLabs: ['access-3-permission'],
    relatedTerms: ['Authorization (AuthZ)', 'ABAC'],
    difficulty: 'Intermediate',
    firstAppears: 'Lab 3 · Mission 3',
  },
  ABAC: {
    example: 'อนุญาตจาก tenantId, ownership, action และสถานะของ resource ร่วมกัน',
    relatedLabs: ['access-4-tenant'],
    relatedTerms: ['Authorization (AuthZ)', 'RBAC'],
    difficulty: 'Intermediate',
    firstAppears: 'Lab 3 · Mission 4',
  },
  CSRF: {
    example: 'เว็บอื่นพยายามให้ Browser ที่ Login อยู่ส่ง POST พร้อม Session Cookie โดยอัตโนมัติ',
    relatedLabs: ['session-4-csrf'],
    relatedTerms: ['CSRF Token', 'Session Cookie', 'Request Header'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 4',
  },
  XSS: {
    example: 'Comment จากผู้ใช้ถูกเขียนลง innerHTML แล้ว Browser ตีความเป็น HTML',
    relatedLabs: ['input-3-xss'],
    relatedTerms: ['Encoding', 'Validation'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 1 · Mission 3',
  },
  'Threat Model': {
    example: 'ระบุว่า Session ID เป็น asset และ Browser กับ Server เป็นคนละ trust boundary',
    relatedLabs: ['input-1-validation'],
    relatedTerms: ['Validation', 'Authentication (AuthN)'],
    difficulty: 'Intermediate',
    firstAppears: 'Lab 1 · Mission 1',
  },
}

function structuredGlossaryEntry([term, explanation]) {
  return { term, explanation, ...legacyGlossaryMetadata[term] }
}

const sessionGlossary = [
  {
    term: 'Cookie',
    explanation: 'ข้อมูลขนาดเล็กที่ Browser เก็บและอาจแนบกลับไปยัง Server ตามกฎของ Cookie',
    example: 'Server ส่ง Set-Cookie แล้ว Browser แนบ Cookie กับ Request ถัดไป',
    relatedLabs: ['session-1-cookie'],
    relatedTerms: ['Session Cookie', 'Path', 'SameSite'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 1',
  },
  {
    term: 'Session Cookie',
    explanation: 'Cookie ที่เก็บ Session ID เพื่อเชื่อม Request ของ Browser กับ Session ฝั่ง Server',
    example: 'Browser ส่ง Session Cookie ไปยัง /api/profile หลังผู้ใช้ Login',
    relatedLabs: ['session-1-cookie', 'session-4-csrf'],
    relatedTerms: ['Cookie', 'Session', 'Session ID'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 1',
  },
  {
    term: 'HttpOnly',
    explanation: 'Cookie attribute ที่สั่ง Browser ไม่ให้ JavaScript อ่าน Cookie นี้',
    example: 'document.cookie จะไม่เปิดเผย Session Cookie ที่ตั้ง HttpOnly',
    relatedLabs: ['session-1-cookie'],
    relatedTerms: ['Session Cookie', 'Secure', 'SameSite'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 1',
  },
  {
    term: 'Secure',
    explanation: 'Cookie attribute ที่สั่ง Browser ให้ส่ง Cookie เฉพาะการเชื่อมต่อ HTTPS',
    example: 'Session Cookie ถูกส่งผ่าน https://app.example แต่ไม่ส่งผ่าน HTTP',
    relatedLabs: ['session-1-cookie'],
    relatedTerms: ['Session Cookie', 'HttpOnly'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 1',
  },
  {
    term: 'SameSite',
    explanation: 'Cookie attribute ที่ควบคุมว่า Browser จะส่ง Cookie กับคำขอข้ามเว็บไซต์เมื่อใด',
    example: 'SameSite=Lax จำกัดการส่ง Cookie ใน cross-site request บางประเภท',
    relatedLabs: ['session-1-cookie', 'session-4-csrf'],
    relatedTerms: ['Session Cookie', 'CSRF'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 1',
  },
  {
    term: 'Path',
    explanation: 'Cookie attribute ที่จำกัด URL path ที่ Browser จะส่ง Cookie ไปด้วย',
    example: 'Path=/ ทำให้ Cookie ใช้ได้กับทุก path ภายในเว็บไซต์',
    relatedLabs: ['session-1-cookie'],
    relatedTerms: ['Cookie', 'Session Cookie'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 1',
  },
  {
    term: 'Session ID',
    explanation: 'ค่าระบุ Session ที่ Server ใช้ค้นหาสถานะของผู้ใช้ และต้องถือเป็น credential',
    example: 'Browser ส่ง Session ID ผ่าน Cookie แล้ว Server ใช้หา Session ของ u1',
    relatedLabs: ['session-2-rotation', 'session-5-revoke'],
    relatedTerms: ['Session', 'Session Rotation', 'Session Revocation'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 2',
  },
  {
    term: 'Session Rotation',
    explanation: 'การสร้าง Session ID ใหม่หลังเหตุการณ์ที่เปลี่ยนระดับความเชื่อถือหรือสิทธิ์',
    example: 'หลัง Login Server เปลี่ยน session-old เป็น session-new',
    relatedLabs: ['session-2-rotation'],
    relatedTerms: ['Session ID', 'Trust Level'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 2',
  },
  {
    term: 'Trust Level',
    explanation: 'ระดับความมั่นใจหรือสิทธิ์ของ Session ณ ช่วงเวลาหนึ่ง',
    example: 'ก่อน Login เป็น anonymous แต่หลัง Login เป็น authenticated',
    relatedLabs: ['session-2-rotation'],
    relatedTerms: ['Session Rotation', 'Authentication (AuthN)'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 2',
  },
  {
    term: 'Idle Timeout',
    explanation: 'เวลาที่ Session อยู่ได้โดยไม่มี activity ก่อนที่ Server จะปิด Session',
    example: 'ไม่มี Request จนถึง idleExpiresAt แล้ว Session ใช้ไม่ได้',
    relatedLabs: ['session-3-expiry'],
    relatedTerms: ['Absolute Timeout', 'Session'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 3',
  },
  {
    term: 'Absolute Timeout',
    explanation: 'อายุสูงสุดของ Session แม้ผู้ใช้จะยังใช้งานต่อเนื่อง',
    example: 'ถึง absoluteExpiresAt แล้วต้อง Login ใหม่ แม้เพิ่งส่ง Request',
    relatedLabs: ['session-3-expiry'],
    relatedTerms: ['Idle Timeout', 'Session'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 3',
  },
  {
    term: 'CSRF Token',
    explanation: 'ค่าที่แอปแนบกับคำขอเปลี่ยนข้อมูล และ Server ตรวจเทียบกับค่าที่ผูกกับ Session',
    example: 'POST แนบ headerToken abc และ Server เทียบกับ session token abc',
    relatedLabs: ['session-4-csrf'],
    relatedTerms: ['CSRF', 'Request Header', 'Session Token'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 4',
  },
  {
    term: 'Request Header',
    explanation: 'ข้อมูลกำกับ HTTP Request ที่ Client ตั้งค่าเพื่อส่งรายละเอียดเพิ่มเติมให้ Server',
    example: 'แอปส่ง CSRF Token ผ่าน custom Request Header',
    relatedLabs: ['session-4-csrf'],
    relatedTerms: ['CSRF Token', 'Session Token'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 4',
  },
  {
    term: 'Session Token',
    explanation: 'ค่า CSRF ที่ Server เก็บไว้กับ Session เพื่อใช้เป็นคำตอบที่เชื่อถือได้ในการเปรียบเทียบ',
    example: 'session.csrfToken ต้องตรงกับ Token ใน Request Header',
    relatedLabs: ['session-4-csrf'],
    relatedTerms: ['CSRF Token', 'Request Header', 'Session'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 4',
  },
  {
    term: 'Session Revocation',
    explanation: 'การทำให้ Session ฝั่ง Server ใช้ต่อไม่ได้ก่อนหมดอายุตามปกติ',
    example: 'หลัง Logout Server mark Session ว่า revoked และปฏิเสธ Session ID เดิม',
    relatedLabs: ['session-5-revoke'],
    relatedTerms: ['Session', 'Session ID', 'Logout'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 5',
  },
  {
    term: 'Logout',
    explanation: 'การจบสถานะ Login โดยล้าง Client state และยกเลิก Session ฝั่ง Server',
    example: 'Server revoke Session แล้วสั่ง Browser ล้าง Session Cookie',
    relatedLabs: ['session-5-revoke'],
    relatedTerms: ['Session Revocation', 'Session Cookie'],
    difficulty: 'Beginner',
    firstAppears: 'Lab 4 · Mission 5',
  },
]

export const glossary = [
  ...legacyGlossary.map(structuredGlossaryEntry),
  ...sessionGlossary,
  ...secureConfigurationGlossary,
]
