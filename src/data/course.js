import { islands } from './islands/index.js'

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

export const glossary = [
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
