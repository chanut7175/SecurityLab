import { guideStep, labExercise, quizQuestion } from './helpers.js'

const steps = (...items) => items.map(([title, instruction, syntax], index) => guideStep(
  `${index + 1}. ${title}`,
  instruction,
  syntax,
  'Session policy ต้องอาศัยทั้ง Server state และพฤติกรรมของ Browser',
  `ตรวจผลของ ${title} ด้วยกรณีผ่านและไม่ผ่าน`,
))

const lab = (config) => labExercise({ ...config, guideSteps: steps(...config.steps) })

export const sessionSecurityIsland = {
  id: 'session-security', number: 4, icon: '🍪', title: 'Session, Cookie & CSRF', biome: 'session',
  worldName: 'Session, Cookie & CSRF', subtitle: 'ดูแลสถานะหลัง Login ให้ปลอดภัยทั้ง Server และ Browser',
  description: 'ฝึก Cookie flags, Session Rotation, Expiration, CSRF Token และ Logout Revocation',
  overview: 'ผู้เรียนเห็นว่า Server ออกและยกเลิก session อย่างไร ขณะที่ Browser เก็บและแนบ cookie อัตโนมัติอย่างไร',
  color: '#18b6a4', softColor: '#daf8f4', skills: ['Cookie', 'Session', 'CSRF'],
  theory: {
    summary: 'Session ID เป็น bearer credential ต้องป้องกันขณะเก็บ ส่ง หมุน หมดอายุ และยกเลิก',
    sections: [
      { id: 'lifecycle', title: 'Session Lifecycle', body: ['สร้างหลังยืนยันตัวตน หมุนเมื่อ privilege เปลี่ยน ตรวจทุก request และยกเลิกตอน logout', 'Session state สำคัญต้องอยู่ฝั่ง Server'] },
      { id: 'cookie', title: 'Cookie Flags', body: ['HttpOnly ลดการอ่านด้วย JavaScript, Secure ส่งผ่าน HTTPS และ SameSite ควบคุม cross-site sending', 'Flags ช่วยกันคนละความเสี่ยงและไม่แทนกัน'] },
      { id: 'rotation', title: 'Session Fixation & Rotation', body: ['เปลี่ยน Session ID หลัง login หรือ privilege change', 'อย่านำ anonymous ID เดิมไปใช้เป็น authenticated ID'] },
      { id: 'expiration', title: 'Idle & Absolute Expiration', body: ['Idle timeout จำกัดช่วงที่ไม่ใช้งาน', 'Absolute timeout บังคับยืนยันใหม่แม้ใช้งานต่อเนื่อง'] },
      { id: 'csrf', title: 'CSRF & Automatic Cookie Sending', body: ['Browser อาจแนบ cookie กับ cross-site request อัตโนมัติ', 'State-changing request ต้องใช้ SameSite ที่เหมาะสมและ CSRF token ตามสถาปัตยกรรม'] },
      { id: 'logout', title: 'Logout & Revocation', body: ['ล้าง UI อย่างเดียวไม่พอ', 'Server ต้องทำให้ Session ID เดิมใช้ต่อไม่ได้'] },
    ],
  },
  commonMistakes: [
    { id: 'js-cookie', title: 'ให้ JavaScript อ่าน Session Cookie', explanation: 'หากเกิด XSS token ถูกขโมยได้ง่ายขึ้น ควรใช้ HttpOnly เมื่อสถาปัตยกรรมรองรับ' },
    { id: 'no-rotation', title: 'ไม่เปลี่ยน Session ID หลัง Login', explanation: 'Session fixation อาจยึด ID ก่อนเหยื่อยืนยันตัวตน' },
    { id: 'idle-only', title: 'มีแต่ Idle Timeout', explanation: 'Session ที่ใช้งานต่อเนื่องอาจอยู่ตลอด ต้องมี absolute limit ด้วย' },
    { id: 'get-mutation', title: 'ใช้ GET เปลี่ยนข้อมูล', explanation: 'เพิ่มความเสี่ยง CSRF และขัด semantics ของ HTTP' },
    { id: 'client-logout', title: 'Logout แค่ล้าง Frontend', explanation: 'Session ฝั่ง Server ยังใช้เรียก API ได้' },
  ],
  quiz: [
    quizQuestion('session-quiz-1', 'HttpOnly ช่วยเรื่องใด?', { text: 'ลดการอ่าน Cookie ผ่าน JavaScript', feedback: 'ถูกต้อง ช่วยลดการขโมย cookie ผ่าน XSS บางรูปแบบ' }, [{ text: 'เข้ารหัสฐานข้อมูล', feedback: 'ไม่เกี่ยวกับ cookie flag' }, { text: 'ป้องกัน SQL Injection', feedback: 'คนละชั้น' }, { text: 'ทำให้ Cookie ไม่ถูกส่งเลย', feedback: 'Browser ยังส่ง cookie กับ request ตาม policy' }], 'HttpOnly ไม่ได้ป้องกัน Browser ส่ง cookie'),
    quizQuestion('session-quiz-2', 'ควรหมุน Session ID เมื่อไร?', { text: 'หลัง Login และเมื่อ Privilege เปลี่ยน', feedback: 'ถูกต้อง ลด session fixation' }, [{ text: 'เฉพาะตอนเปลี่ยนสีหน้าเว็บ', feedback: 'ไม่ใช่ security transition' }, { text: 'ไม่ต้องเปลี่ยนเลย', feedback: 'ID ก่อน login อาจถูกยึดไว้' }, { text: 'ทุกครั้งที่กด Scroll', feedback: 'ไม่เกี่ยวกับ identity' }], 'หมุน ID เมื่อระดับความเชื่อถือเปลี่ยน'),
    quizQuestion('session-quiz-3', 'เหตุใดต้องมี Absolute Timeout?', { text: 'บังคับยืนยันใหม่แม้ Session ใช้งานต่อเนื่อง', feedback: 'ถูกต้อง จำกัดอายุสูงสุด' }, [{ text: 'ทำให้ CSS เร็วขึ้น', feedback: 'ไม่เกี่ยวกับ session' }, { text: 'แทน Password Hash', feedback: 'คนละ control' }, { text: 'เพื่อเก็บ Session ถาวร', feedback: 'ตรงข้ามกับ timeout' }], 'ใช้ idle และ absolute timeout ร่วมกัน'),
    quizQuestion('session-quiz-4', 'CSRF เกิดได้เพราะอะไร?', { text: 'Browser อาจแนบ Cookie อัตโนมัติกับ Request', feedback: 'ถูกต้อง Server อาจเห็น request เหมือนมาจากผู้ใช้ที่ login' }, [{ text: 'SQL ไม่มี index', feedback: 'ไม่เกี่ยวกับ browser credential' }, { text: 'Font โหลดช้า', feedback: 'ไม่เกี่ยวกับ request identity' }, { text: 'Password ถูก hash', feedback: 'Password hash ไม่ทำให้เกิด CSRF' }], 'State-changing cookie-authenticated requests ต้องตรวจ anti-CSRF control'),
    quizQuestion('session-quiz-5', 'Logout ที่สมบูรณ์ต้องทำอะไร?', { text: 'ยกเลิก Session ฝั่ง Server และล้าง Client State', feedback: 'ถูกต้อง ID เดิมต้องใช้ต่อไม่ได้' }, [{ text: 'ซ่อนปุ่ม Logout', feedback: 'ไม่ยกเลิก session' }, { text: 'ล้างเฉพาะชื่อผู้ใช้ใน UI', feedback: 'API token เดิมอาจยังใช้ได้' }, { text: 'เปลี่ยน URL', feedback: 'ไม่เปลี่ยน server state' }], 'Server-side revocation เป็น security boundary'),
  ],
  exercises: [
    lab({
      id: 'session-1-cookie', title: 'ตั้ง Cookie Flags', difficulty: 1, example: true, layer: 'server', concept: 'Secure cookie attributes', story: 'Server ต้องออก Session Cookie ที่ Browser จัดการอย่างปลอดภัย', objective: 'คืน HttpOnly, SameSite Lax, Path / และเปิด Secure ใน Production', functionName: 'createSessionCookie',
      starterCode: `function createSessionCookie(isProduction) {
  return {
    httpOnly: false, // TODO: ป้องกัน JavaScript อ่าน Session Cookie
    secure: isProduction === true,
    sameSite: 'Lax',
    path: '/'
  }
}`,
      solution: `function createSessionCookie(isProduction) {
  return {
    httpOnly: true,
    secure: isProduction === true,
    sameSite: 'Lax',
    path: '/'
  }
}`,
      explanation: 'Server ส่ง attributes ผ่าน Set-Cookie แล้ว Browser เป็นผู้บังคับใช้ การใช้ Lax เป็น baseline ที่สมดุลสำหรับตัวอย่างนี้', syntax: [['httpOnly: true', 'ปิด JavaScript read']], hints: ['HttpOnly ต้อง true เสมอ', 'Local HTTP simulation ใช้ secure false'],
      learningContract: {
        securityDecision: 'เปิด HttpOnly ให้ Session Cookie', editablePoints: 1, starterCompleteness: 'guided', introducedSyntax: ['httpOnly: true'],
        insecureBehavior: 'Starter ออก Session Cookie ที่ JavaScript อ่านได้',
        secureBehavior: 'Browser ไม่เปิด Session Cookie ให้ JavaScript อ่าน',
      },
      tests: [{ label: 'Production เปิด Secure Cookie', args: [true], expected: { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' } }, { label: 'เครื่องเรียนรู้ยังคง HttpOnly', args: [false], expected: { httpOnly: true, secure: false, sameSite: 'Lax', path: '/' } }],
      beforeYouCode: { input: 'isProduction boolean', output: 'cookie options', example: 'Production → Secure true' }, steps: [['เปิด HttpOnly', 'ไม่ให้ JavaScript อ่าน', 'httpOnly: true'], ['ผูก HTTPS', 'Secure ตาม environment', 'secure: isProduction === true'], ['กำหนด SameSite', 'ใช้ Lax baseline', "sameSite: 'Lax'"], ['จำกัด Path', 'Cookie ใช้ใต้ root', "path: '/'"], ['คืน Options', 'ส่งให้ Set-Cookie layer', 'return {}']],
      simulation: { kind: 'cookie', browser: { jar: 'session cookie' }, request: { method: 'POST', url: '/api/login' }, server: { header: 'Set-Cookie' }, response: { status: 200 }, preview: { args: [true], expected: { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' } } },
    }),
    lab({
      id: 'session-2-rotation', title: 'หมุน Session ID เมื่อ Trust เปลี่ยน', difficulty: 1, layer: 'server', concept: 'Session rotation', story: 'Server ต้องตัดสินว่า event ใดต้องออก Session ID ใหม่', objective: 'คืน true สำหรับ login, privilege_change และ password_change', functionName: 'shouldRotateSession',
      starterCode: `function shouldRotateSession(event) {
  const securityEvents = ['login', 'privilege_change', 'password_change']
  return true // TODO: ตรวจ event ด้วย securityEvents.includes()
}`,
      solution: `function shouldRotateSession(event) {
  const securityEvents = ['login', 'privilege_change', 'password_change']
  return securityEvents.includes(event)
}`,
      explanation: 'การหมุน ID ตัดความเชื่อมโยงกับ identifier ที่อาจรู้ก่อนระดับสิทธิ์เปลี่ยน', syntax: [['Array.includes()', 'ตรวจ event allowlist']], hints: ['ใช้ allowlist ของ security transitions'],
      learningContract: {
        securityDecision: 'หมุน Session ID เฉพาะ security event', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['Array.includes()'],
        insecureBehavior: 'Starter หมุน Session ID ทุก event โดยไม่มี policy',
        secureBehavior: 'Session ID หมุนเมื่อ trust หรือ privilege เปลี่ยน',
      },
      tests: [{ label: 'หมุนหลัง Login', args: ['login'], expected: true }, { label: 'หมุนเมื่อ Privilege เปลี่ยน', args: ['privilege_change'], expected: true }, { label: 'หมุนเมื่อ Password เปลี่ยน', args: ['password_change'], expected: true }, { label: 'ไม่หมุนจาก Page View', args: ['page_view'], expected: false }],
      beforeYouCode: { input: 'ชื่อ event', output: 'boolean', example: 'login → true' }, steps: [['ระบุ Events', 'เลือก security transitions', "['login', ...]"], ['ใช้ Allowlist', 'ไม่เดาจากข้อความบางส่วน', 'includes(event)'], ['รวม Login', 'ยืนยัน identity ใหม่', "'login'"], ['รวม Privilege', 'สิทธิ์เปลี่ยนต้องหมุน', "'privilege_change'"], ['ปฏิเสธ Event อื่น', 'includes คืน false', 'return']],
      simulation: { kind: 'rotation', browser: { cookie: 'anonymous-id' }, request: { method: 'POST', url: '/api/login' }, server: { event: 'login' }, response: { cookie: 'new-session-id' }, preview: { args: ['login'], expected: true } },
    }),
    lab({
      id: 'session-3-expiry', title: 'ตรวจสองเส้นตายของ Session', difficulty: 2, layer: 'server', concept: 'Idle and absolute expiration', story: 'Session ต้องยัง authenticated ไม่ถูก revoke และไม่ผ่าน timeout ทั้งสองแบบ', objective: 'คืน true เฉพาะ Session ที่ผ่านทุกกฎ', functionName: 'isSessionActive',
      starterCode: `function isSessionActive(session, now) {
  if (session.authenticated !== true || session.revoked === true) {
    return false
  }
  const idleIsValid = Number.isFinite(session.idleExpiresAt) && now < session.idleExpiresAt
  const absoluteIsValid = Number.isFinite(session.absoluteExpiresAt) && now < session.absoluteExpiresAt
  const timeIsValid = true // TODO: บังคับทั้ง idle และ absolute timeout
  return timeIsValid
}`,
      solution: `function isSessionActive(session, now) {
  if (session.authenticated !== true || session.revoked === true) {
    return false
  }
  const idleIsValid = Number.isFinite(session.idleExpiresAt) && now < session.idleExpiresAt
  const absoluteIsValid = Number.isFinite(session.absoluteExpiresAt) && now < session.absoluteExpiresAt
  const timeIsValid = idleIsValid && absoluteIsValid
  return timeIsValid
}`,
      explanation: 'ขอบเขตเท่ากับ expiresAt ถือว่าหมดอายุ และ revoked ต้องชนะเงื่อนไขเวลาเสมอ', syntax: [['&&', 'บังคับให้ timeout ทั้งสองยังไม่หมด']], hints: ['ตรวจ revoked ด้วย', 'ต้องผ่านทั้ง idle และ absolute'],
      learningContract: {
        securityDecision: 'ตรวจทั้ง idle และ absolute expiration', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['&&'],
        insecureBehavior: 'Starter ถือว่า Session ยัง active แม้ timeout ใด timeout หนึ่งหมด',
        secureBehavior: 'Session active เมื่อผ่านทั้ง idle และ absolute deadline',
      },
      tests: [{ label: 'Session ใช้ได้ก่อนสอง Timeout', args: [{ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 4000], expected: true }, { label: 'หมดอายุที่ Idle Boundary', args: [{ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 5000], expected: false }, { label: 'Session ถูก Revoke ใช้ไม่ได้', args: [{ authenticated: true, revoked: true, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 4000], expected: false }, { label: 'หมดอายุที่ Absolute Timeout', args: [{ authenticated: true, revoked: false, idleExpiresAt: 10000, absoluteExpiresAt: 9000 }, 9000], expected: false }],
      beforeYouCode: { input: 'session และ now', output: 'boolean', example: 'ก่อน timeout ทั้งสอง → true' }, steps: [['ตรวจ Authenticated', 'ต้องเป็น true', 'authenticated === true'], ['ตรวจ Revoked', 'ต้องเป็น false', 'revoked === false'], ['ตรวจ Idle Timestamp', 'เป็นตัวเลขและยังไม่ถึง', 'now < idleExpiresAt'], ['ตรวจ Absolute Timestamp', 'เป็นตัวเลขและยังไม่ถึง', 'now < absoluteExpiresAt'], ['รวมทุกกฎ', 'ใช้ && ทั้งหมด', 'return a && b']],
      simulation: { kind: 'session-expiry', browser: { cookie: 'session-id' }, request: { method: 'GET', url: '/api/documents/d1' }, server: { now: 5000 }, response: { status: 401 }, preview: { args: [{ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 5000], expected: false } },
    }),
    lab({
      id: 'session-4-csrf', title: 'ตรวจ CSRF Token ก่อนเปลี่ยนข้อมูล', difficulty: 2, layer: 'server', concept: 'CSRF validation', story: 'Browser แนบ Session Cookie อัตโนมัติ แต่ state-changing request ต้องพิสูจน์ว่ามาจากหน้าเว็บที่ถูกต้อง', objective: 'Safe method ผ่าน และ cookie-authenticated unsafe method ต้องมี token สองฝั่งตรงกัน', functionName: 'validateCsrfRequest',
      starterCode: `function validateCsrfRequest(request) {
  const method = String(request.method).toUpperCase()
  const safeMethods = ['GET', 'HEAD', 'OPTIONS']
  if (safeMethods.includes(method)) {
    return true
  }
  if (request.cookieAuthenticated !== true) {
    return true
  }
  if (typeof request.headerToken !== 'string' || request.headerToken.length === 0) {
    return false
  }

  const tokenMatches = true // TODO: เปรียบเทียบ header token กับ session token
  return tokenMatches
}`,
      solution: `function validateCsrfRequest(request) {
  const method = String(request.method).toUpperCase()
  const safeMethods = ['GET', 'HEAD', 'OPTIONS']
  if (safeMethods.includes(method)) {
    return true
  }
  if (request.cookieAuthenticated !== true) {
    return true
  }
  if (typeof request.headerToken !== 'string' || request.headerToken.length === 0) {
    return false
  }

  const tokenMatches = request.headerToken === request.sessionToken
  return tokenMatches
}`,
      explanation: 'Token header ที่ attacker site อ่านไม่ได้ต้องตรงกับ server-side session token ในแบบจำลอง', syntax: [['===', 'เทียบ token โดยไม่แปลง type']], hints: ['GET/HEAD/OPTIONS ไม่เปลี่ยนข้อมูล', 'token ว่างห้ามผ่าน'],
      learningContract: {
        securityDecision: 'เปรียบเทียบ CSRF Token', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['==='],
        insecureBehavior: 'Starter ยอมรับ unsafe cookie request แม้ CSRF Token ไม่ตรง',
        secureBehavior: 'Unsafe cookie request ผ่านเมื่อ token ไม่ว่างและตรงกัน',
      },
      tests: [{ label: 'GET ผ่านโดยไม่ต้องใช้ Token', args: [{ method: 'GET', cookieAuthenticated: true }], expected: true }, { label: 'POST ผ่านเมื่อ Token ตรง', args: [{ method: 'POST', cookieAuthenticated: true, headerToken: 'abc', sessionToken: 'abc' }], expected: true }, { label: 'POST ถูกปฏิเสธเมื่อ Token ผิด', args: [{ method: 'POST', cookieAuthenticated: true, headerToken: 'wrong', sessionToken: 'abc' }], expected: false }, { label: 'Token ว่างถูกปฏิเสธ', args: [{ method: 'DELETE', cookieAuthenticated: true, headerToken: '', sessionToken: '' }], expected: false }],
      beforeYouCode: { input: 'request model', output: 'boolean', example: 'POST + cookie + token ผิด → false' }, steps: [['จัดรูป Method', 'แปลงเป็นตัวใหญ่', 'toUpperCase()'], ['ผ่าน Safe Methods', 'GET HEAD OPTIONS ผ่าน', 'includes(method)'], ['ตรวจ Auth Mode', 'ไม่มี cookie auth ไม่อยู่ใน flow นี้', 'cookieAuthenticated'], ['ตรวจ Token ไม่ว่าง', 'header ต้องเป็น string', 'length > 0'], ['เทียบ Token', 'header ต้องตรง session', 'headerToken === sessionToken']],
      simulation: { kind: 'csrf', browser: { cookie: 'auto-sent', pageOrigin: 'evil.example' }, request: { method: 'POST', url: '/api/profile' }, server: { control: 'CSRF token' }, response: { status: 403 }, preview: { args: [{ method: 'POST', cookieAuthenticated: true, headerToken: 'wrong', sessionToken: 'abc' }], expected: false } },
    }),
    lab({
      id: 'session-5-revoke', title: 'ยกเลิก Session ตอน Logout', difficulty: 2, layer: 'server', concept: 'Server-side revocation', story: 'Logout ต้องทำให้ Session เดิมใช้ API ต่อไม่ได้', objective: 'คืน state ที่ unauthenticated, revoked และล้าง identity/expiry', functionName: 'revokeSession',
      starterCode: `function revokeSession() {
  return {
    authenticated: false,
    revoked: false, // TODO: ทำ Session ฝั่ง Server ให้ใช้ต่อไม่ได้
    sessionId: null,
    user: null,
    idleExpiresAt: 0,
    absoluteExpiresAt: 0
  }
}`,
      solution: `function revokeSession() {
  return {
    authenticated: false,
    revoked: true,
    sessionId: null,
    user: null,
    idleExpiresAt: 0,
    absoluteExpiresAt: 0
  }
}`,
      explanation: 'แบบจำลองคืน canonical revoked state ระบบจริงต้องลบหรือ mark session record ฝั่ง Server และ expire cookie', syntax: [['revoked: true', 'ทำเครื่องหมายว่า Session ID เดิมใช้ต่อไม่ได้']], hints: ['อย่าเก็บ sessionId เดิม', 'revoked ต้อง true'],
      learningContract: {
        securityDecision: 'revoke Session ฝั่ง Server ตอน Logout', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['revoked: true'],
        insecureBehavior: 'Starter ล้าง UI state แต่ Server Session ยังไม่ถูก revoke',
        secureBehavior: 'Session ID เดิมใช้เรียก API ต่อไม่ได้หลัง Logout',
      },
      tests: [{ label: 'Logout ล้าง Session ที่กำลังใช้งาน', args: [{ authenticated: true, sessionId: 's1', user: { id: 'u1' }, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }], expected: { authenticated: false, revoked: true, sessionId: null, user: null, idleExpiresAt: 0, absoluteExpiresAt: 0 } }, { label: 'คืนรูปแบบ Revoke เดียวกันเสมอ', args: [{}], expected: { authenticated: false, revoked: true, sessionId: null, user: null, idleExpiresAt: 0, absoluteExpiresAt: 0 } }],
      beforeYouCode: { input: 'current session', output: 'canonical revoked state', example: 'active → revoked' }, steps: [['ปิด Authenticated', 'ตั้ง false', 'authenticated: false'], ['ตั้ง Revoked', 'mark ใช้ต่อไม่ได้', 'revoked: true'], ['ล้าง ID', 'sessionId เป็น null', 'sessionId: null'], ['ล้าง User', 'ไม่เก็บ identity ใน state', 'user: null'], ['ล้าง Expiry', 'ตั้ง timeout เป็นศูนย์', 'idleExpiresAt: 0']],
      simulation: { kind: 'logout', browser: { action: 'Logout' }, request: { method: 'POST', url: '/api/logout' }, server: { control: 'revoke session' }, response: { clearCookie: true }, preview: { args: [{ authenticated: true, sessionId: 's1', user: { id: 'u1' }, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }], expected: { authenticated: false, revoked: true, sessionId: null, user: null, idleExpiresAt: 0, absoluteExpiresAt: 0 } } },
    }),
  ],
}
