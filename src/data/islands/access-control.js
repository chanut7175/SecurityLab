import { guideStep, labExercise, quizQuestion } from './helpers.js'

const makeSteps = (...items) => items.map(([title, instruction, syntax], index) => guideStep(
  `${index + 1}. ${title}`,
  instruction,
  syntax,
  'Access control ต้องตัดสินจาก identity และ resource ที่ Server เชื่อถือ',
  `ยืนยันว่า ${title} ใช้ deny-by-default`,
))

function makeLab(config) {
  return labExercise({
    ...config,
    beforeYouCode: config.beforeYouCode,
    guideSteps: makeSteps(...config.steps),
  })
}

export const accessControlIsland = {
  id: 'access-control', number: 3, icon: '🗝️', title: 'Authorization & Access Control', biome: 'access',
  worldName: 'Authorization & Access Control', subtitle: 'Login แล้วก็ยังต้องตรวจสิทธิ์ทุก Request',
  description: 'ฝึก Ownership, IDOR/BOLA, Permission, Tenant Isolation และ Mass Assignment',
  overview: 'ผู้เรียนใช้ identity จาก Server และข้อมูล resource จริงเพื่อตัดสินทุก action โดยปฏิเสธกรณีที่ policy ไม่ได้อนุญาตอย่างชัดเจน',
  color: '#ffb23f', softColor: '#fff1d6', skills: ['Broken Access Control', 'IDOR', 'Deny by Default'],
  theory: {
    summary: 'Authentication บอกว่าเป็นใคร ส่วน access control ต้องตรวจว่า identity นี้ทำ action นี้กับ resource นี้ได้หรือไม่',
    sections: [
      { id: 'broken-access', title: 'Broken Access Control', body: ['เกิดเมื่อผู้ใช้ทำสิ่งที่ policy ไม่อนุญาต', 'ต้อง enforce ที่ Server ทุก request ไม่ใช่เพียงซ่อน UI'] },
      { id: 'idor-bola', title: 'IDOR & BOLA', body: ['การเปลี่ยน ID ใน URL หรือ JSON ต้องไม่ทำให้เข้าถึง object คนอื่น', 'ค้น resource แล้วตรวจ ownership หรือ permission ก่อนส่งข้อมูล'] },
      { id: 'roles', title: 'Role, Permission & Privilege Escalation', body: ['Role มาจาก session หรือแหล่งข้อมูลที่ Server เชื่อถือ', 'Unknown role และ action ต้องถูกปฏิเสธ'] },
      { id: 'tenant', title: 'Tenant Isolation', body: ['ทุก query ของระบบหลายบริษัทต้องผูก tenant จาก server identity', 'อย่าเชื่อ tenantId จาก request body'] },
      { id: 'mass-assignment', title: 'Mass Assignment & Deny by Default', body: ['กำหนด writable fields ตามสิทธิ์', 'ห้าม spread request body ลง model โดยตรง'] },
    ],
  },
  commonMistakes: [
    { id: 'request-role', title: 'เชื่อ Role จาก Request', explanation: 'ผู้ใช้ส่ง role: admin เองได้ ต้องใช้ role จาก session หรือฐานข้อมูล' },
    { id: 'url-user', title: 'ใช้ User ID จาก URL ตรงๆ', explanation: 'ID เป็นเพียงตัวชี้ resource ไม่ใช่หลักฐานสิทธิ์' },
    { id: 'no-owner', title: 'ไม่มี Ownership Check', explanation: 'ผู้ใช้ที่ login แล้วอาจอ่านหรือแก้ object ของคนอื่น' },
    { id: 'hidden-button', title: 'Frontend ซ่อนปุ่ม = ปลอดภัย', explanation: 'ผู้ใช้เรียก endpoint โดยตรงได้' },
    { id: 'spread-body', title: 'Spread Request Body ลง Model', explanation: 'Field อย่าง role หรือ tenantId อาจถูกแก้โดยไม่ได้รับอนุญาต' },
  ],
  quiz: [
    quizQuestion('access-quiz-1', 'ข้อใดคือ Broken Access Control?', { text: 'สมาชิกอ่านเอกสารส่วนตัวของคนอื่นได้ด้วยการเปลี่ยน ID', feedback: 'ถูกต้อง ระบบไม่ enforce ownership' }, [{ text: 'หน้าเว็บโหลดช้า', feedback: 'เป็น performance issue' }, { text: 'Password ยาว', feedback: 'ไม่ใช่ access-control failure' }, { text: 'รูปภาพแตก', feedback: 'ไม่เกี่ยวกับสิทธิ์' }], 'IDOR เป็นรูปแบบหนึ่งของ Broken Access Control'),
    quizQuestion('access-quiz-2', 'Server ควรใช้ Role จากที่ใด?', { text: 'Session หรือข้อมูลผู้ใช้ที่ Server เชื่อถือ', feedback: 'ถูกต้อง ผู้ใช้แก้ source นี้เองไม่ได้โดยตรง' }, [{ text: 'Request body', feedback: 'ผู้ใช้กำหนดเองได้' }, { text: 'Hidden input', feedback: 'แก้ใน Browser ได้' }, { text: 'ชื่อปุ่ม', feedback: 'UI ไม่ใช่ identity source' }], 'อย่าเชื่อ authorization attributes จาก request'),
    quizQuestion('access-quiz-3', 'การป้องกัน IDOR ที่ตรงจุดคืออะไร?', { text: 'ค้น Resource แล้วตรวจ Ownership/Permission ก่อนส่ง', feedback: 'ถูกต้อง ตรวจทั้ง object และ actor' }, [{ text: 'ซ่อน ID ด้วย CSS', feedback: 'request ยังแก้ได้' }, { text: 'เปลี่ยน ID เป็นเลขยาว', feedback: 'เดายากไม่แทน authorization' }, { text: 'เปิด CORS', feedback: 'CORS ไม่ใช่ authorization' }], 'Object ID ไม่ใช่ capability'),
    quizQuestion('access-quiz-4', 'Tenant ID สำหรับ query ควรมาจากไหน?', { text: 'Identity ที่ Server ยืนยันแล้ว', feedback: 'ถูกต้อง ป้องกันการสลับบริษัทผ่าน request' }, [{ text: 'Query string อย่างเดียว', feedback: 'ผู้ใช้แก้ได้' }, { text: 'สีของหน้าเว็บ', feedback: 'ไม่ใช่ security state' }, { text: 'LocalStorage role', feedback: 'ผู้ใช้แก้ได้' }], 'Tenant isolation ต้องผูกกับ server-side identity'),
    quizQuestion('access-quiz-5', 'วิธีใดลด Mass Assignment?', { text: 'สร้าง object ใหม่จาก writable-field allowlist', feedback: 'ถูกต้อง รับเฉพาะ field ที่ policy อนุญาต' }, [{ text: 'Spread request body ทั้งหมด', feedback: 'รับ field พิเศษติดมาด้วย' }, { text: 'ซ่อนช่อง Role', feedback: 'ยิง JSON ตรงได้' }, { text: 'เปลี่ยนชื่อ role เป็น r', feedback: 'ชื่อที่เดายากไม่ใช่ control' }], 'Field-level authorization ต้องชัดเจน'),
  ],
  exercises: [
    makeLab({
      id: 'access-1-ownership', title: 'ตรวจเจ้าของ Document', difficulty: 1, example: true, layer: 'server', concept: 'Ownership check', story: 'Public Document อ่านได้ทุกคน ส่วน Private Document อ่านได้เฉพาะเจ้าของ', objective: 'อนุญาตให้อ่าน Document เมื่อเป็น public หรือผู้ใช้ปัจจุบันเป็นเจ้าของ', functionName: 'canReadDocument',
      starterCode: `function canReadDocument(user, document) {
  if (!document) {
    return false
  }
  if (document.visibility === 'public') {
    return true
  }
  if (!user) {
    return false
  }

  const isOwner = true // TODO: เปรียบเทียบ user.id กับ document.ownerId
  return isOwner
}`,
      solution: `function canReadDocument(user, document) {
  if (!document) {
    return false
  }
  if (document.visibility === 'public') {
    return true
  }
  if (!user) {
    return false
  }

  const isOwner = user.id === document.ownerId
  return isOwner
}`,
      explanation: 'Policy เริ่มจากปฏิเสธเมื่อไม่มี resource แล้วเปิดเฉพาะ public หรือ owner', syntax: [['===', 'เทียบ owner อย่างเข้มงวด']], hints: ['Resource หายต้อง false', 'Public ไม่ต้อง login'],
      learningContract: {
        securityDecision: 'ตรวจ ownership ก่อนอ่าน private document', editablePoints: 1, starterCompleteness: 'guided', introducedSyntax: ['==='],
        insecureBehavior: 'Starter ให้ผู้ใช้ทุกคนอ่าน private document',
        secureBehavior: 'Private document อ่านได้เมื่อ user เป็น owner',
      },
      tests: [{ label: 'เจ้าของอ่านเอกสารส่วนตัวได้', args: [{ id: 'u1' }, { ownerId: 'u1', visibility: 'private' }], expected: true }, { label: 'ผู้ใช้อื่นอ่านเอกสารส่วนตัวไม่ได้', args: [{ id: 'u2' }, { ownerId: 'u1', visibility: 'private' }], expected: false }, { label: 'Guest อ่านเอกสารสาธารณะได้', args: [null, { ownerId: 'u1', visibility: 'public' }], expected: true }, { label: 'ไม่มี Resource ถูกปฏิเสธ', args: [{ id: 'u1' }, null], expected: false }],
      beforeYouCode: { input: 'server user และ document', output: 'boolean', example: 'owner ตรง → true' }, steps: [['ปฏิเสธ Resource หาย', 'คืน false ก่อน', 'if (!document)'], ['เปิด Public', 'public อ่านได้', "visibility === 'public'"], ['ตรวจ Identity', 'private ต้องมี user id', 'Boolean(user?.id)'], ['เทียบ Owner', 'identity ต้องตรง ownerId', 'user.id === document.ownerId'], ['คืน Policy', 'กรณีอื่นเป็น false', 'return']],
      simulation: { kind: 'ownership', browser: { page: 'Document' }, request: { method: 'GET', url: '/api/documents/d1' }, server: { actor: 'u2' }, response: { denied: 403 }, preview: { args: [{ id: 'u2' }, { ownerId: 'u1', visibility: 'private' }], expected: false } },
    }),
    makeLab({
      id: 'access-2-idor', title: 'หยุด IDOR ก่อนส่งข้อมูล', difficulty: 2, layer: 'server', concept: 'IDOR/BOLA', story: 'ผู้ใช้เปลี่ยน Document ID ใน URL เพื่อพยายามอ่านข้อมูลของคนอื่น แต่ Server ต้องใช้ identity ที่เชื่อถือได้ตรวจสิทธิ์', objective: 'ค้นหา Document ที่ร้องขอ คืน 404 เมื่อไม่พบ คืน 403 เมื่อไม่มีสิทธิ์ และส่ง Document เฉพาะเมื่อเป็น public หรือผู้ใช้ปัจจุบันเป็นเจ้าของ', functionName: 'getAuthorizedDocument',
      starterCode: `function getAuthorizedDocument(user, requestedId, documents) {
  const document = documents.find((item) => item.id === requestedId)
  if (!document) {
    return { status: 404, document: null }
  }

  const isPublic = document.visibility === 'public'
  const isOwner = Boolean(user) && user.id === document.ownerId
  const isAllowed = true // TODO: อนุญาตเฉพาะ public หรือ owner
  if (!isAllowed) {
    return { status: 403, document: null }
  }

  return { status: 200, document }
}`,
      solution: `function getAuthorizedDocument(user, requestedId, documents) {
  const document = documents.find((item) => item.id === requestedId)
  if (!document) {
    return { status: 404, document: null }
  }

  const isPublic = document.visibility === 'public'
  const isOwner = Boolean(user) && user.id === document.ownerId
  const isAllowed = isPublic || isOwner
  if (!isAllowed) {
    return { status: 403, document: null }
  }

  return { status: 200, document }
}`,
      explanation: 'API ไม่ส่ง object ก่อน authorize และ response ที่ถูกปฏิเสธมี document null', syntax: [['Array.find()', 'ค้น object ด้วย ID'], ['||', 'อนุญาตเมื่อผ่านอย่างน้อยหนึ่ง policy']], hints: ['หา resource ก่อน', 'ห้ามใส่ document ใน 403'],
      learningContract: {
        securityDecision: 'ตรวจสิทธิ์ก่อนคืน document เพื่อหยุด IDOR', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['Array.find()', '||'],
        insecureBehavior: 'Starter คืน document หลังหา ID โดยไม่ enforce policy',
        secureBehavior: 'API คืน document หลัง public หรือ ownership check ผ่าน',
      },
      tests: [{ label: 'เจ้าของได้รับ Document', args: [{ id: 'u1' }, 'd1', [{ id: 'd1', ownerId: 'u1', visibility: 'private' }]], expected: { status: 200, document: { id: 'd1', ownerId: 'u1', visibility: 'private' } } }, { label: 'ผู้ใช้อื่นถูกปฏิเสธโดยไม่รั่ว Document', args: [{ id: 'u2' }, 'd1', [{ id: 'd1', ownerId: 'u1', visibility: 'private' }]], expected: { status: 403, document: null } }, { label: 'ID ที่ไม่พบได้ 404', args: [{ id: 'u1' }, 'missing', []], expected: { status: 404, document: null } }],
      beforeYouCode: { input: 'user, requestedId และ mock documents', output: '{ status, document }', example: 'คนละ owner → 403 ไม่มี document' }, steps: [['ค้น Resource', 'ใช้ requestedId เป็นตัวชี้เท่านั้น', 'documents.find(...)'], ['คืน 404', 'ไม่มี object ไม่ต้อง authorize', 'status: 404'], ['คำนวณ Policy', 'public หรือ owner', 'public || owner'], ['คืน 200', 'ส่ง object เมื่อผ่าน', '{ status: 200, document }'], ['คืน 403', 'ไม่ส่งข้อมูลเมื่อไม่ผ่าน', '{ status: 403, document: null }']],
      simulation: { kind: 'idor', browser: { urlEditor: '/documents/d1' }, request: { method: 'GET', url: '/api/documents/d1' }, server: { policy: 'ownership' }, response: { status: 403 }, preview: { args: [{ id: 'u2' }, 'd1', [{ id: 'd1', ownerId: 'u1', visibility: 'private' }]], expected: { status: 403, document: null } } },
    }),
    makeLab({
      id: 'access-3-permission', title: 'ใช้ Permission จาก Server Role', difficulty: 2, layer: 'server', concept: 'Permission policy', story: 'API มี Action view, edit และ delete โดย Role ต้องมาจาก Server identity ที่เชื่อถือได้ ไม่ใช่ค่าที่ Client ส่งมา', objective: 'อนุญาต Action ที่กำหนดใน Permission Map และปฏิเสธ Role หรือ Action ที่ไม่รู้จัก', functionName: 'hasPermission',
      starterCode: `function hasPermission(serverUser, action) {
  const policy = {
    member: ['view'],
    editor: ['view', 'edit'],
    admin: ['view', 'edit', 'delete']
  }
  const allowedActions = policy[serverUser.role]
  if (!allowedActions) {
    return false
  }

  return true // TODO: ตรวจ action ใน allowedActions
}`,
      solution: `function hasPermission(serverUser, action) {
  const policy = {
    member: ['view'],
    editor: ['view', 'edit'],
    admin: ['view', 'edit', 'delete']
  }
  const allowedActions = policy[serverUser.role]
  if (!allowedActions) {
    return false
  }

  return allowedActions.includes(action)
}`,
      explanation: 'Unknown role/action ไม่มี entry จึง false ตาม deny-by-default', syntax: [['object[key]', 'อ่าน policy ตาม role'], ['Array.includes()', 'ตรวจ action ในรายการที่อนุญาต']], hints: ['อย่าใช้ role จาก request body', 'unknown ต้อง false'],
      learningContract: {
        securityDecision: 'ตรวจ action จาก permission allowlist', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['object[key]', 'Array.includes()'],
        insecureBehavior: 'Starter อนุญาตทุก action ของ role ที่รู้จัก',
        secureBehavior: 'Action ผ่านเมื่ออยู่ใน permission allowlist',
      },
      tests: [{ label: 'Editor แก้ไขได้', args: [{ role: 'editor' }, 'edit'], expected: true }, { label: 'Member ลบไม่ได้', args: [{ role: 'member' }, 'delete'], expected: false }, { label: 'Role ปลอมถูกปฏิเสธ', args: [{ role: 'root-from-request' }, 'delete'], expected: false }, { label: 'Action ไม่รู้จักถูกปฏิเสธ', args: [{ role: 'admin' }, 'shutdown'], expected: false }],
      beforeYouCode: { input: 'serverUser และ action', output: 'boolean', example: 'editor + edit → true' }, steps: [['กำหนด Policy', 'รวม role กับ action', 'const policy = {}'], ['อ่าน Server Role', 'ใช้ serverUser role', 'serverUser?.role'], ['หา Actions', 'อ่าน array ของ role', 'policy[role]'], ['ตรวจ Action', 'ใช้ includes', '?.includes(action)'], ['บังคับ Boolean', 'ผ่านเฉพาะ true', '=== true']],
      simulation: { kind: 'permission', browser: { button: 'Delete' }, request: { method: 'DELETE', url: '/api/documents/d1' }, server: { role: 'member' }, response: { status: 403 }, preview: { args: [{ role: 'member' }, 'delete'], expected: false } },
    }),
    makeLab({
      id: 'access-4-tenant', title: 'กรองข้อมูลตาม Tenant', difficulty: 2, layer: 'server', concept: 'Tenant isolation', story: 'Dashboard เดียวให้บริการหลายบริษัท แต่แต่ละคนต้องเห็นเฉพาะข้อมูลของ Tenant ตนเอง', objective: 'คืนเฉพาะ records ที่ tenantId ตรงกับ Tenant identity ที่ Server ยืนยันแล้ว', functionName: 'filterTenantRecords',
      starterCode: `function filterTenantRecords(serverUser, records) {
  if (!serverUser.tenantId) {
    return []
  }

  return records.filter((record) => true) // TODO: เทียบกับ tenantId จาก serverUser
}`,
      solution: `function filterTenantRecords(serverUser, records) {
  if (!serverUser.tenantId) {
    return []
  }

  return records.filter((record) => record.tenantId === serverUser.tenantId)
}`,
      explanation: 'Tenant context มาจาก server identity ไม่ใช่ query string ที่ผู้ใช้เปลี่ยนได้', syntax: [['Array.filter()', 'เลือกเฉพาะ record ที่ผ่าน'], ['=>', 'เขียน callback สำหรับตรวจแต่ละ record'], ['===', 'เทียบ tenant โดยไม่แปลง type']], hints: ['ไม่มี tenant ให้คืน array ว่าง', 'อย่ารับ tenant แยกจาก request'],
      learningContract: {
        securityDecision: 'ใช้ tenant จาก Server identity', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['Array.filter()', '=>', '==='],
        insecureBehavior: 'Starter คืน record ของทุก tenant',
        secureBehavior: 'ผลลัพธ์มีเฉพาะ tenant จาก Server identity',
      },
      tests: [{ label: 'คืนเฉพาะข้อมูล Tenant เดียวกัน', args: [{ tenantId: 't1' }, [{ id: 1, tenantId: 't1' }, { id: 2, tenantId: 't2' }]], expected: [{ id: 1, tenantId: 't1' }] }, { label: 'ไม่มี Tenant Identity ไม่เห็นข้อมูล', args: [{}, [{ id: 1, tenantId: 't1' }]], expected: [] }, { label: 'รายการว่างยังคงว่าง', args: [{ tenantId: 't1' }, []], expected: [] }],
      beforeYouCode: { input: 'serverUser และ records', output: 'records ของ tenant เดียวกัน', example: 't1 เห็นเฉพาะ t1' }, steps: [['ตรวจ Tenant', 'identity ต้องมี tenantId', 'if (!tenantId)'], ['Deny by Default', 'ไม่มี tenant คืน []', 'return []'], ['กรอง Records', 'ใช้ filter', 'records.filter(...)'], ['เทียบ Tenant', 'record ต้องตรง identity', 'record.tenantId === serverUser.tenantId'], ['คืนผล', 'ไม่มีข้อมูลข้ามบริษัท', 'return']],
      simulation: { kind: 'tenant', browser: { page: 'Company dashboard' }, request: { method: 'GET', url: '/api/reports' }, server: { tenantId: 't1' }, response: { count: 1 }, preview: { args: [{ tenantId: 't1' }, [{ id: 1, tenantId: 't1' }, { id: 2, tenantId: 't2' }]], expected: [{ id: 1, tenantId: 't1' }] } },
    }),
    makeLab({
      id: 'access-5-mass-assignment', title: 'จำกัด Field ที่แก้ได้', difficulty: 3, layer: 'server', concept: 'Mass assignment prevention', story: 'Profile PATCH อาจแอบส่ง role: admin มาพร้อมข้อมูล Profile ที่อนุญาต', objective: 'Member แก้ได้เฉพาะ displayName และ bio ส่วน Role เปลี่ยนได้เฉพาะเมื่อ Server identity ที่ยืนยันแล้วเป็น admin', functionName: 'pickWritableUserFields',
      starterCode: `function pickWritableUserFields(serverUser, input) {
  const result = {
    displayName: String(input.displayName),
    bio: String(input.bio)
  }
  const allowedRoles = ['member', 'editor', 'admin']
  const canChangeRole = true // TODO: ใช้ role จาก serverUser ตรวจ Admin

  if (canChangeRole && allowedRoles.includes(input.role)) {
    result.role = input.role
  }

  return result
}`,
      solution: `function pickWritableUserFields(serverUser, input) {
  const result = {
    displayName: String(input.displayName),
    bio: String(input.bio)
  }
  const allowedRoles = ['member', 'editor', 'admin']
  const canChangeRole = serverUser.role === 'admin'

  if (canChangeRole && allowedRoles.includes(input.role)) {
    result.role = input.role
  }

  return result
}`,
      explanation: 'สร้าง object ใหม่จาก field policy แทน spread input และตรวจสิทธิ์ราย field', syntax: [['===', 'ตรวจ Server role โดยไม่แปลง type'], ['Array.includes()', 'จำกัดค่า role']], hints: ['เริ่มจากสอง field ปกติ', 'เพิ่ม role เฉพาะ serverUser admin'],
      learningContract: {
        securityDecision: 'อนุญาตแก้ role เฉพาะ Admin', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['===', 'Array.includes()'],
        insecureBehavior: 'Starter ให้ Member ส่ง role มาแก้ตนเอง',
        secureBehavior: 'Role field ถูกเขียนเมื่อ trusted Server user เป็น Admin',
      },
      tests: [{ label: 'Member ไม่สามารถเพิ่ม Role ให้ตนเอง', args: [{ role: 'member' }, { displayName: 'Nut', bio: 'Hi', role: 'admin' }], expected: { displayName: 'Nut', bio: 'Hi' } }, { label: 'Admin กำหนด Role ที่รองรับได้', args: [{ role: 'admin' }, { displayName: 'Nut', bio: 'Hi', role: 'editor' }], expected: { displayName: 'Nut', bio: 'Hi', role: 'editor' } }, { label: 'Admin ก็ใช้ Role นอก Allowlist ไม่ได้', args: [{ role: 'admin' }, { displayName: 'Nut', bio: '', role: 'root' }], expected: { displayName: 'Nut', bio: '' } }],
      beforeYouCode: { input: 'serverUser และ PATCH body', output: 'object ของ field ที่เขียนได้', example: 'member ส่ง role admin → role ถูกตัดออก' }, steps: [['สร้าง Object ใหม่', 'เลือก displayName และ bio', '{ displayName, bio }'], ['แปลง Type', 'ใช้ String กับ field ปกติ', 'String(...)'], ['กำหนด Role Allowlist', 'รองรับสาม role', "['member', 'editor', 'admin']"], ['ตรวจ Admin', 'ใช้ serverUser role', "serverUser?.role === 'admin'"], ['เพิ่ม Role แบบมีเงื่อนไข', 'เพิ่มเมื่อสิทธิ์และค่าผ่าน', 'result.role = input.role']],
      simulation: { kind: 'mass-assignment', browser: { form: 'Profile' }, request: { method: 'PATCH', url: '/api/users/me', body: { role: 'admin' } }, server: { role: 'member' }, response: { writable: ['displayName', 'bio'] }, preview: { args: [{ role: 'member' }, { displayName: 'Nut', bio: 'Hi', role: 'admin' }], expected: { displayName: 'Nut', bio: 'Hi' } } },
    }),
  ],
}
