import { guideStep, labExercise, quizQuestion } from './helpers.js'

const steps = (...items) => items.map(([title, instruction, syntax], index) => guideStep(
  `${index + 1}. ${title}`,
  instruction,
  syntax,
  'Secure configuration ลดข้อมูลที่รั่วและจำกัดพฤติกรรมที่ระบบยอมรับ',
  `ตรวจว่า ${title} ใช้ค่าแบบ allowlist หรือ safe default`,
))

const lab = (config) => labExercise({ ...config, guideSteps: steps(...config.steps) })

export const secureConfigurationIsland = {
  id: 'secure-configuration', number: 5, icon: '⚙️', title: 'Secure Configuration', biome: 'operations',
  worldName: 'Secure Configuration', subtitle: 'ตั้งค่าระบบให้เปิดเผยเท่าที่จำเป็น',
  description: 'ฝึก Secrets, Safe Error, Audit Log, Security Headers, CSP และ CORS',
  overview: 'ผู้เรียนแยก configuration ออกจาก source ซ่อนรายละเอียดภายใน ทำ log ที่ไม่เก็บความลับ และกำหนด browser policy โดยไม่เข้าใจ CORS ผิดเป็นระบบสิทธิ์',
  color: '#2f86ff', softColor: '#e2efff', skills: ['Secrets', 'CSP', 'CORS'],
  theory: {
    summary: 'ใช้ safe defaults, allowlist และเปิดเผยข้อมูลเท่าที่ผู้ใช้ต้องใช้จริง',
    sections: [
      { id: 'secrets', title: 'Secrets', body: ['ห้ามฝัง password, signing key หรือ API key ใน source และ client bundle', 'อ่านจาก secret manager หรือ environment ที่ deployment ควบคุม'] },
      { id: 'errors', title: 'Safe Error Responses', body: ['ผู้ใช้ต้องได้ status, public code และข้อความที่ช่วยแก้การใช้งาน', 'Stack, SQL, path, token และรายละเอียดภายในอยู่ในระบบ log เท่านั้น'] },
      { id: 'logging', title: 'Security Logging', body: ['บันทึก actor, action, resource, outcome และเวลา', 'ลบรหัสผ่าน token authorization และ cookie ก่อนเขียน log'] },
      { id: 'headers', title: 'Security Headers', body: ['nosniff, frame policy และ referrer policy ลด unsafe browser behavior', 'ตั้งค่าที่ Server response และตรวจตาม application context'] },
      { id: 'csp', title: 'Content Security Policy', body: ['CSP จำกัดแหล่ง content และ script ที่หน้าอนุญาต', 'Nonce ต้องสร้างใหม่อย่างปลอดภัยต่อ response ในระบบจริง'] },
      { id: 'cors', title: 'Cross-Origin Resource Sharing', body: ['Server ส่ง policy แต่ Browser เป็นผู้บังคับการอ่าน cross-origin response', 'ตรวจ origin แบบ exact allowlist และส่ง Vary: Origin'] },
      { id: 'cors-authn', title: 'CORS ≠ Authentication', body: ['CORS ไม่พิสูจน์ว่า requester คือใคร', 'Client ที่ไม่ใช่ Browser ไม่ถูก CORS บล็อก'] },
      { id: 'cors-authz', title: 'CORS ≠ Authorization', body: ['Endpoint ยังต้องตรวจ session, token, ownership และ permission ทุก request', 'Allowed origin ไม่ได้มีสิทธิ์เข้าถึงข้อมูลทุกชิ้น'] },
    ],
  },
  commonMistakes: [
    { id: 'hardcoded-secret', title: 'ฝัง Secret ใน Source', explanation: 'Secret ติด history และอาจเข้า frontend bundle แม้ลบภายหลัง' },
    { id: 'stack-response', title: 'ส่ง Stack Trace ให้ผู้ใช้', explanation: 'เปิดเผย path, library และรายละเอียดภายในที่ช่วยโจมตี' },
    { id: 'secret-log', title: 'Log Password หรือ Token', explanation: 'ระบบ log มีผู้เข้าถึงและ retention กว้างกว่าข้อมูลต้นทาง' },
    { id: 'wildcard-csp', title: 'CSP กว้างจนไม่มีผล', explanation: 'Policy ที่อนุญาตทุกแหล่งหรือ unsafe-inline ไม่ลดความเสี่ยงตามตั้งใจ' },
    { id: 'cors-auth', title: 'ใช้ CORS แทน Authentication', explanation: 'ผู้โจมตีเรียก API จาก non-browser client ได้เสมอ' },
  ],
  quiz: [
    quizQuestion('config-quiz-1', 'Secret ควรถูกส่งเข้าแอปอย่างไร?', { text: 'ผ่าน secret manager หรือ environment ที่ deployment ควบคุม', feedback: 'ถูกต้อง แยก secret ออกจาก source และ bundle' }, [{ text: 'เขียนใน React component', feedback: 'จะเข้า client bundle' }, { text: 'commit ไว้แล้วค่อยลบ', feedback: 'ยังอยู่ใน Git history' }, { text: 'ใส่ใน HTML comment', feedback: 'ผู้ใช้เปิดดูได้' }], 'Frontend ไม่มี secret ที่ซ่อนจากผู้ใช้ได้จริง'),
    quizQuestion('config-quiz-2', 'Response สำหรับ internal error ควรมีอะไร?', { text: 'Public code และข้อความกลางที่ไม่เผยรายละเอียดภายใน', feedback: 'ถูกต้อง ผู้ใช้ได้ข้อมูลที่จำเป็นโดยไม่รั่วระบบ' }, [{ text: 'Stack trace เต็ม', feedback: 'รั่ว path และ implementation' }, { text: 'SQL query พร้อม password', feedback: 'รั่วข้อมูลร้ายแรง' }, { text: 'Environment variables', feedback: 'อาจมี secrets' }], 'รายละเอียดภายในไปอยู่ใน protected log'),
    quizQuestion('config-quiz-3', 'ข้อมูลใดควรถูก Redact จาก Audit Log?', { text: 'Password, Token, Authorization และ Cookie', feedback: 'ถูกต้อง เป็น credential หรือข้อมูลลับ' }, [{ text: 'Outcome allowed/denied', feedback: 'จำเป็นต่อ audit' }, { text: 'Action name', feedback: 'จำเป็นต่อการสืบค้นเหตุการณ์' }, { text: 'Timestamp', feedback: 'จำเป็นต่อลำดับเหตุการณ์' }], 'Log security event โดยไม่สร้างคลัง secrets ใหม่'),
    quizQuestion('config-quiz-4', 'CSP ทำหน้าที่อะไร?', { text: 'จำกัดแหล่ง Content และ Script ที่ Browser อนุญาต', feedback: 'ถูกต้อง CSP เป็น browser content policy' }, [{ text: 'Hash Password', feedback: 'เป็น authentication storage control' }, { text: 'ตรวจ Ownership', feedback: 'เป็น authorization' }, { text: 'แทน SQL Parameter', feedback: 'ไม่เกี่ยวกับ database query' }], 'CSP เป็น defense-in-depth สำหรับ browser content'),
    quizQuestion('config-quiz-5', 'ข้อใดอธิบาย CORS ถูกต้อง?', { text: 'Browser บังคับการอ่าน Cross-Origin Response ตาม Policy จาก Server', feedback: 'ถูกต้อง และ non-browser client ไม่ถูกข้อจำกัดนี้' }, [{ text: 'CORS ยืนยันตัวตนผู้ใช้', feedback: 'CORS ไม่ใช่ Authentication' }, { text: 'CORS ตรวจ Ownership', feedback: 'CORS ไม่ใช่ Authorization' }, { text: 'CORS ป้องกันการยิง API ทุกแบบ', feedback: 'ผู้โจมตีใช้ client อื่นยิงได้' }], 'API ต้องมี AuthN/AuthZ แม้ตั้ง CORS แล้ว'),
  ],
  exercises: [
    lab({
      id: 'config-1-secret', title: 'อ่าน Secret จาก Configuration', difficulty: 1, example: true, layer: 'server', concept: 'Secret configuration', story: 'Server อ่าน Secret จาก Deployment Configuration และอนุญาตเฉพาะชื่อ Secret ที่ระบบกำหนด', objective: 'อนุญาตให้อ่านเฉพาะ Secret ที่ระบบกำหนดไว้และมีค่าใช้งานได้', functionName: 'readConfiguredSecret',
      starterCode: `function readConfiguredSecret(config, name) {
  const allowedNames = ['SESSION_SECRET', 'CSRF_SECRET', 'API_SIGNING_KEY']
  const nameIsAllowed = true // TODO: ตรวจชื่อด้วย allowedNames.includes()
  if (!nameIsAllowed) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  const value = config[name]
  if (typeof value !== 'string' || value.length === 0) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  return { ok: true, value }
}`,
      solution: `function readConfiguredSecret(config, name) {
  const allowedNames = ['SESSION_SECRET', 'CSRF_SECRET', 'API_SIGNING_KEY']
  const nameIsAllowed = allowedNames.includes(name)
  if (!nameIsAllowed) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  const value = config[name]
  if (typeof value !== 'string' || value.length === 0) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  return { ok: true, value }
}`,
      explanation: 'ไม่มี default secret ฝังใน code หาก deployment ไม่ส่งค่าต้อง fail อย่างชัดเจน', syntax: [['Array.includes()', 'จำกัดชื่อ configuration'], ['object[key]', 'อ่าน configuration ด้วยชื่อที่ผ่าน allowlist']], hints: ['Allowlist ชื่อก่อนอ่าน', 'ค่าว่างถือว่าหาย'],
      learningContract: {
        securityDecision: 'อ่าน Secret เฉพาะชื่อใน allowlist', editablePoints: 1, starterCompleteness: 'guided', introducedSyntax: ['Array.includes()', 'object[key]'],
        insecureBehavior: 'Starter อ่าน configuration name ทุกค่าที่ผู้ใช้ระบุ',
        secureBehavior: 'Server อ่านเฉพาะ secret name ใน allowlist และไม่มี fallback',
      },
      tests: [{ label: 'อ่าน Session Secret ที่ตั้งค่าแล้ว', args: [{ SESSION_SECRET: 'mock-secret' }, 'SESSION_SECRET'], expected: { ok: true, value: 'mock-secret' } }, { label: 'ปฏิเสธชื่อ Configuration นอก Allowlist', args: [{ HARDCODED_PASSWORD: 'bad' }, 'HARDCODED_PASSWORD'], expected: { ok: false, error: 'CONFIG_MISSING' } }, { label: 'ปฏิเสธ Secret ว่าง', args: [{ CSRF_SECRET: '' }, 'CSRF_SECRET'], expected: { ok: false, error: 'CONFIG_MISSING' } }],
      beforeYouCode: { input: 'config object และชื่อ secret', output: '{ ok, value } หรือ CONFIG_MISSING', example: 'SESSION_SECRET มีค่า → ok true' }, steps: [['กำหนด Allowlist', 'ระบุสามชื่อที่ระบบใช้', "['SESSION_SECRET', ...]"], ['อ่านค่า', 'อ่านด้วย optional access', 'config?.[name]'], ['ตรวจชื่อ', 'ต้องอยู่ใน allowlist', 'allowed.includes(name)'], ['ตรวจค่า', 'ต้องเป็น string ไม่ว่าง', 'value.length > 0'], ['Fail Closed', 'ไม่มี fallback secret', "error: 'CONFIG_MISSING'"]],
      simulation: { kind: 'secret-config', browser: { visible: false }, request: { method: 'STARTUP', url: 'server boot' }, server: { config: 'injected' }, response: { publicSecret: false }, preview: { args: [{ SESSION_SECRET: 'mock-secret' }, 'SESSION_SECRET'], expected: { ok: true, value: 'mock-secret' } } },
    }),
    lab({
      id: 'config-2-error', title: 'Safe Error Response', difficulty: 1, layer: 'server', concept: 'Safe error response', story: 'API ต้องตอบผู้ใช้โดยไม่เปิดเผยข้อมูลภายใน เช่น Stack Trace, Internal Error Code, SQL, Path หรือ Secret', objective: 'ส่งเฉพาะข้อมูล Error ที่ปลอดภัยสำหรับผู้ใช้', functionName: 'publicErrorResponse',
      starterCode: `function publicErrorResponse(error) {
  const known = {
    VALIDATION_FAILED: { status: 400, code: 'VALIDATION_FAILED', message: 'ข้อมูลไม่ถูกต้อง' },
    NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'ไม่พบข้อมูล' },
    AUTH_REQUIRED: { status: 401, code: 'AUTH_REQUIRED', message: 'กรุณาเข้าสู่ระบบ' }
  }
  if (error && known[error.code]) {
    return known[error.code]
  }

  const internalError = error || { code: 'UNKNOWN', message: 'Unknown internal error' }
  return { status: 500, code: internalError.code, message: internalError.message } // TODO: คืน Generic Public Error
}`,
      solution: `function publicErrorResponse(error) {
  const known = {
    VALIDATION_FAILED: { status: 400, code: 'VALIDATION_FAILED', message: 'ข้อมูลไม่ถูกต้อง' },
    NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'ไม่พบข้อมูล' },
    AUTH_REQUIRED: { status: 401, code: 'AUTH_REQUIRED', message: 'กรุณาเข้าสู่ระบบ' }
  }
  if (error && known[error.code]) {
    return known[error.code]
  }

  const internalError = error || { code: 'UNKNOWN', message: 'Unknown internal error' }
  return { status: 500, code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด กรุณาลองใหม่' }
}`,
      explanation: 'Public mapping ไม่อ่าน error.message หรือ stack จึงไม่ส่งข้อมูลภายในโดยบังเอิญ', syntax: [['if', 'คืน known public error ก่อน แล้วใช้ generic fallback']], hints: ['อย่าส่ง error.message ตรงๆ', 'Unknown code ใช้ 500 กลาง'],
      learningContract: {
        securityDecision: 'ซ่อน Internal Error จาก public response', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['if'],
        insecureBehavior: 'Starter ส่ง internal code และ message ออกสู่ public response',
        secureBehavior: 'Unknown error ใช้ INTERNAL_ERROR และข้อความกลาง',
      },
      tests: [{ label: 'Validation Error ได้ Public Message', args: [{ code: 'VALIDATION_FAILED', message: 'SQL failed' }], expected: { status: 400, code: 'VALIDATION_FAILED', message: 'ข้อมูลไม่ถูกต้อง' } }, { label: 'Unknown Error ถูกซ่อนรายละเอียด', args: [{ code: 'DB_DOWN', message: 'password=secret', stack: 'C:/internal/app.js' }], expected: { status: 500, code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด กรุณาลองใหม่' } }, { label: 'Error ว่างใช้ Generic Response', args: [null], expected: { status: 500, code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด กรุณาลองใหม่' } }],
      beforeYouCode: { input: 'internal error', output: 'public response', example: 'DB_DOWN → INTERNAL_ERROR' }, steps: [['สร้าง Mapping', 'เก็บ public code ที่เปิดเผยได้', 'const known = {}'], ['กำหนด Status', 'ผูก code กับ HTTP status', 'status: 400'], ['อ่าน Code', 'ใช้ optional access', 'error?.code'], ['ใช้ Fallback', 'Unknown เป็น 500 กลาง', '??'], ['ไม่อ่าน Message', 'ห้ามส่ง internal detail', 'ไม่ใช้ error.message']],
      simulation: { kind: 'safe-error', browser: { screen: 'Error banner' }, request: { method: 'GET', url: '/api/documents/d1' }, server: { internal: 'DB_DOWN' }, response: { code: 'INTERNAL_ERROR' }, preview: { args: [{ code: 'DB_DOWN', message: 'password=secret', stack: 'C:/internal/app.js' }], expected: { status: 500, code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด กรุณาลองใหม่' } } },
    }),
    lab({
      id: 'config-3-audit', title: 'ทำ Audit Log โดยไม่เก็บ Credential', difficulty: 2, layer: 'server', concept: 'Safe-field log allowlist', story: 'Audit Log ต้องมีข้อมูลเพียงพอสำหรับตรวจสอบเหตุการณ์ย้อนหลัง แต่ต้องไม่บันทึก Password, Token หรือ Credential', objective: 'สร้าง Audit Log ในรูปแบบมาตรฐาน โดยใช้ตัวตนที่ Server ยืนยันและเก็บเฉพาะรายละเอียดที่ปลอดภัย', functionName: 'createAuditEvent',
      starterCode: `function createAuditEvent(event) {
  const safeDetails = {}
  if (typeof event.details.email === 'string') {
    safeDetails.email = event.details.email
  }
  if (typeof event.details.path === 'string') {
    safeDetails.path = event.details.path
  }
  const detailsToLog = event.details // TODO: ใช้ object ที่เลือกเฉพาะ safe fields

  return {
    time: event.time,
    actor: event.actor,
    action: event.action,
    resource: event.resource,
    outcome: event.outcome,
    details: detailsToLog
  }
}`,
      solution: `function createAuditEvent(event) {
  const safeDetails = {}
  if (typeof event.details.email === 'string') {
    safeDetails.email = event.details.email
  }
  if (typeof event.details.path === 'string') {
    safeDetails.path = event.details.path
  }
  const detailsToLog = safeDetails

  return {
    time: event.time,
    actor: event.actor,
    action: event.action,
    resource: event.resource,
    outcome: event.outcome,
    details: detailsToLog
  }
}`,
      explanation: 'กำหนด schema log แบบ allowlist แล้วคัดลอกเฉพาะข้อมูลที่จำเป็น จึงไม่พา arbitrary details หรือ credential เข้า log', syntax: [['typeof', 'ตรวจว่า safe field เป็นข้อความ'], ['object.property', 'อ่านและเขียน field ที่ระบุชัดเจน']], hints: ['เลือกเฉพาะ email และ path', 'เก็บ actor/action/outcome ไว้'],
      learningContract: {
        securityDecision: 'เลือกเฉพาะ safe fields สำหรับ Audit Log', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['typeof', 'object.property'],
        insecureBehavior: 'Starter copy arbitrary details รวม credential ลง Audit Log',
        secureBehavior: 'Audit Log เก็บเฉพาะ email และ path ที่กำหนดไว้',
      },
      tests: [{ label: 'เก็บ Email แต่ไม่เก็บ Password หรือ Token', args: [{ time: 1000, actor: 'u1', action: 'login', resource: 'account', outcome: 'denied', details: { email: 'nut@example.com', password: 'secret', nested: { token: 'abc' } } }], expected: { time: 1000, actor: 'u1', action: 'login', resource: 'account', outcome: 'denied', details: { email: 'nut@example.com' } } }, { label: 'เก็บ Path แต่ไม่เก็บ Authorization', args: [{ time: 2, actor: 'u2', action: 'view', resource: 'doc', outcome: 'allowed', details: { authorization: 'Bearer abc', path: '/docs/1' } }], expected: { time: 2, actor: 'u2', action: 'view', resource: 'doc', outcome: 'allowed', details: { path: '/docs/1' } } }],
      beforeYouCode: { input: 'security event', output: 'canonical event ที่มี safe details เท่านั้น', example: 'email ถูกเก็บ แต่ password ถูกตัดออก' }, steps: [['สร้าง Safe Object', 'เริ่มจาก object ว่าง', 'const safeDetails = {}'], ['ตรวจ Email', 'เก็บเมื่อเป็น string', "typeof email === 'string'"], ['ตรวจ Path', 'เก็บเมื่อเป็น string', "typeof path === 'string'"], ['ไม่ Copy ทั้ง Object', 'อย่าใช้ arbitrary details', 'safeDetails'], ['คืน Canonical Event', 'เลือก top-level fields', '{ time, actor, action, ... }']],
      simulation: { kind: 'audit-log', browser: { action: 'Login' }, request: { method: 'POST', url: '/api/login' }, server: { log: 'security event' }, response: { public: 'generic failure' }, preview: { args: [{ time: 1000, actor: 'u1', action: 'login', resource: 'account', outcome: 'denied', details: { email: 'nut@example.com', password: 'secret' } }], expected: { time: 1000, actor: 'u1', action: 'login', resource: 'account', outcome: 'denied', details: { email: 'nut@example.com' } } } },
    }),
    lab({
      id: 'config-4-headers', title: 'ตั้ง Security Headers และ CSP', difficulty: 2, layer: 'server', concept: 'Browser security policy', story: 'Server ส่ง Security Headers เพื่อกำหนดกฎที่ Browser ต้องใช้กับ Script, Object Content, Framing และข้อมูล Referrer', objective: 'ส่งนโยบายที่ช่วยให้ Browser อนุญาตเฉพาะเนื้อหาจากแหล่งที่เชื่อถือได้และปิดพฤติกรรมที่ไม่จำเป็น', functionName: 'securityHeaders',
      starterCode: `function securityHeaders(nonce) {
  const token = String(nonce)
  const objectSource = "'self'" // TODO: ปิด object source ด้วย 'none'
  const policy = "default-src 'self'; script-src 'self' 'nonce-" + token + "'; object-src " + objectSource + "; base-uri 'self'"
  return {
    'Content-Security-Policy': policy,
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY'
  }
}`,
      solution: `function securityHeaders(nonce) {
  const token = String(nonce)
  const objectSource = "'none'"
  const policy = "default-src 'self'; script-src 'self' 'nonce-" + token + "'; object-src " + objectSource + "; base-uri 'self'"
  return {
    'Content-Security-Policy': policy,
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY'
  }
}`,
      explanation: 'CSP เป็นหนึ่งใน response headers แต่มีหน้าที่เฉพาะด้าน content policy ส่วน headers อื่นลดความเสี่ยงคนละแบบ', syntax: [["object-src 'none'", 'ปิดการโหลด object content']], hints: ['Policy ไม่ใช้ wildcard', 'ใส่ nosniff และ frame denial'],
      learningContract: {
        securityDecision: 'ปิด object content ใน CSP', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ["object-src 'none'"],
        insecureBehavior: 'Starter อนุญาต object content จาก origin เดียวกัน',
        secureBehavior: 'CSP ปิด object content ด้วย object-src none',
      },
      tests: [{ label: 'สร้าง Header Set พร้อม Nonce', args: ['abc123'], expected: { 'Content-Security-Policy': "default-src 'self'; script-src 'self' 'nonce-abc123'; object-src 'none'; base-uri 'self'", 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' } }, { label: 'Nonce ถูกแปลงเป็นข้อความ', args: [42], expected: { 'Content-Security-Policy': "default-src 'self'; script-src 'self' 'nonce-42'; object-src 'none'; base-uri 'self'", 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' } }],
      beforeYouCode: { input: 'safe nonce token จำลอง', output: 'response headers', example: 'abc123 → nonce-abc123 ใน CSP' }, steps: [['จัดรูป Nonce', 'แปลงเป็น string', 'String(nonce ?? "")'], ['สร้าง CSP', 'จำกัด default และ script', "default-src 'self'"], ['ปิด Object', 'ใช้ object-src none', "object-src 'none'"], ['เพิ่ม Headers', 'nosniff, frame, referrer', 'X-Content-Type-Options'], ['คืน Policy Set', 'ส่ง object ให้ response layer', 'return {}']],
      simulation: { kind: 'security-headers', browser: { page: 'Secure Quest' }, request: { method: 'GET', url: '/' }, server: { middleware: 'headers' }, response: { headers: true }, preview: { args: ['abc123'], expected: { 'Content-Security-Policy': "default-src 'self'; script-src 'self' 'nonce-abc123'; object-src 'none'; base-uri 'self'", 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' } } },
    }),
    lab({
      id: 'config-5-cors', title: 'ใช้ CORS Origin Allowlist', difficulty: 2, layer: 'server', concept: 'CORS policy', story: 'หน้าเรียนและ Training API อยู่คนละ Origin โดย Server ต้องอนุญาตเฉพาะหน้าเรียนที่กำหนดให้ Browser อ่าน Response ได้', objective: 'อนุญาตให้ Browser อ่าน Response เฉพาะเมื่อ Request มาจากหน้าเรียนที่ระบบกำหนด', functionName: 'corsPolicy',
      starterCode: `function corsPolicy(origin, allowedOrigins) {
  const originIsAllowed = true // TODO: ตรวจ exact origin ด้วย allowedOrigins.includes()
  if (originIsAllowed) {
    return {
      allowed: true,
      headers: { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
    }
  }

  return { allowed: false, headers: {} }
}`,
      solution: `function corsPolicy(origin, allowedOrigins) {
  const originIsAllowed = allowedOrigins.includes(origin)
  if (originIsAllowed) {
    return {
      allowed: true,
      headers: { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
    }
  }

  return { allowed: false, headers: {} }
}`,
      explanation: 'Policy นี้ควบคุม Browser read access เท่านั้น API ยังต้องตรวจ Authentication และ Authorization ตามปกติ', syntax: [['Array.includes()', 'Exact origin allowlist']], hints: ['อย่าสะท้อน origin ทุกค่า', 'Denied response ไม่ส่ง allow-origin'],
      learningContract: {
        securityDecision: 'อนุญาต CORS เฉพาะ exact origin', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['Array.includes()'],
        insecureBehavior: 'Starter สะท้อน Access-Control-Allow-Origin ให้ทุก origin',
        secureBehavior: 'Browser อ่าน response ได้เฉพาะ exact origin ใน allowlist',
      },
      tests: [{ label: 'อนุญาต Origin ที่อยู่ใน Allowlist', args: ['https://learn.example', ['https://learn.example']], expected: { allowed: true, headers: { 'Access-Control-Allow-Origin': 'https://learn.example', Vary: 'Origin' } } }, { label: 'ปฏิเสธ Origin อื่น', args: ['https://evil.example', ['https://learn.example']], expected: { allowed: false, headers: {} } }, { label: 'ปฏิเสธ Domain ที่แค่ขึ้นต้นคล้ายกัน', args: ['https://learn.example.evil.test', ['https://learn.example']], expected: { allowed: false, headers: {} } }],
      beforeYouCode: { input: 'request origin และ allowlist', output: '{ allowed, headers }', example: 'evil origin → ไม่มี CORS header' }, steps: [['รับ Origin', 'ใช้ค่าเต็มจาก request', 'origin'], ['ตรวจ Exact Match', 'ใช้ includes กับ allowlist', 'allowedOrigins.includes(origin)'], ['สร้าง Allowed Headers', 'สะท้อนเฉพาะค่าที่ผ่าน', 'Access-Control-Allow-Origin'], ['เพิ่ม Vary', 'ป้องกัน cache ปน origin', "Vary: 'Origin'"], ['ปฏิเสธ', 'ไม่ส่ง CORS header', 'headers: {}']],
      simulation: { kind: 'cors', browser: { pageOrigin: 'https://evil.example' }, request: { method: 'GET', url: 'http://127.0.0.1:5174/api/documents/d1' }, server: { allowedOrigins: ['https://learn.example'] }, response: { browserReadable: false }, preview: { args: ['https://evil.example', ['https://learn.example']], expected: { allowed: false, headers: {} } } },
    }),
  ],
}
