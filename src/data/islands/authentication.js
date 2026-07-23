import { guideStep, labExercise, quizQuestion } from './helpers.js'

const makeSteps = (...items) => items.map(([title, instruction, syntax], index) => guideStep(
  `${index + 1}. ${title}`,
  instruction,
  syntax,
  'แต่ละขั้นแยกหน้าที่เพื่อให้ตรวจสอบ security policy ได้ง่าย',
  `ตรวจว่า ${title} เสร็จแล้วก่อนทำขั้นถัดไป`,
))

const genericFailure = { ok: false, status: 401, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }

export const authenticationIsland = {
  id: 'authentication',
  number: 2,
  icon: '🔐',
  title: 'Authentication',
  biome: 'identity',
  worldName: 'Authentication',
  subtitle: 'ยืนยันตัวตนโดยไม่เปิดเผยข้อมูลเกินจำเป็น',
  description: 'เรียนรู้ Password Hash, Generic Error, Login Rate Limit, MFA และ Reset Token',
  overview: 'ผู้เรียนสร้าง flow ยืนยันตัวตนที่ไม่เก็บรหัสผ่านตรงๆ ไม่ช่วยผู้โจมตีไล่บัญชี และไม่ออก session ก่อนผ่านทุกปัจจัย',
  color: '#ff5d8f',
  softColor: '#ffe8f0',
  skills: ['Password Hash', 'Rate Limit', 'MFA'],
  theory: {
    summary: 'Authentication ตอบว่าใครกำลังใช้งาน ส่วน Authorization ตอบว่าเขาทำอะไรได้',
    sections: [
      { id: 'authn-authz', title: 'Authentication vs Authorization', body: ['Login สำเร็จเป็นเพียงการยืนยัน identity', 'ทุก resource ยังต้องตรวจสิทธิ์แยกต่างหาก'] },
      { id: 'password-hash', title: 'Password Hashing', body: ['เก็บ slow salted password hash เช่น Argon2id, scrypt หรือ bcrypt ตามมาตรฐานระบบ', 'Lab ใช้ digest จำลองและไม่รับรหัสผ่านจริง'] },
      { id: 'enumeration', title: 'Account Enumeration', body: ['ข้อความและ timing ไม่ควรบอกว่าบัญชีใดมีอยู่', 'ใช้ข้อความล้มเหลวแบบกลางและบันทึกรายละเอียดไว้ภายใน'] },
      { id: 'brute-force', title: 'Brute Force & Rate Limiting', body: ['จำกัดตาม account, IP และสัญญาณความเสี่ยงโดยไม่ล็อกถาวรง่ายๆ', 'แจ้งเวลารอกลับอย่างปลอดภัย'] },
      { id: 'mfa-reset', title: 'MFA & Password Reset', body: ['ออก session หลังผ่านปัจจัยที่กำหนด', 'Reset token ต้องมี purpose, expiry และใช้ได้ครั้งเดียว'] },
    ],
  },
  commonMistakes: [
    { id: 'plaintext', title: 'เก็บ Password แบบ Plaintext', explanation: 'เมื่อข้อมูลรั่ว ผู้โจมตีได้รหัสผ่านทันทีและอาจนำไปใช้กับระบบอื่น' },
    { id: 'md5', title: 'Hash Password ด้วย MD5', explanation: 'MD5 เร็วและไม่เหมาะกับการต้านการเดารหัสผ่าน' },
    { id: 'enumeration', title: 'บอกว่า User ไม่มีอยู่จริง', explanation: 'ช่วยสร้างรายชื่อบัญชีสำหรับโจมตีต่อ' },
    { id: 'unlimited', title: 'Unlimited Login', explanation: 'เปิดทางให้เดารหัสผ่านจำนวนมากโดยไม่มีต้นทุน' },
    { id: 'reset-forever', title: 'Reset Token ไม่มีวันหมดอายุ', explanation: 'ลิงก์ที่รั่วจะใช้ยึดบัญชีได้ตลอดและใช้ซ้ำได้' },
  ],
  quiz: [
    quizQuestion('auth-quiz-1', 'Password ควรถูกเก็บอย่างไร?',
      { text: 'เก็บด้วย password hashing algorithm ที่ช้าและมี salt', feedback: 'ถูกต้อง ช่วยเพิ่มต้นทุนการเดาเมื่อฐานข้อมูลรั่ว' },
      [{ text: 'เก็บ Plaintext', feedback: 'ผู้ที่อ่านฐานข้อมูลจะเห็นรหัสทันที' }, { text: 'Hash ด้วย MD5', feedback: 'MD5 เร็วเกินไปและไม่ใช่ password hash' }, { text: 'เข้ารหัส Base64', feedback: 'Base64 ถอดกลับได้และไม่ใช่ encryption' }],
      'ใช้ algorithm ที่ออกแบบมาสำหรับ password เช่น Argon2id, scrypt หรือ bcrypt'),
    quizQuestion('auth-quiz-2', 'Login ล้มเหลวควรตอบแบบใด?',
      { text: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง', feedback: 'ถูกต้อง ไม่บอกว่าบัญชีมีอยู่หรือไม่' },
      [{ text: 'ไม่มีอีเมลนี้', feedback: 'เปิดเผยรายชื่อบัญชี' }, { text: 'รหัสของคุณผิด 2 ตัว', feedback: 'เปิดเผยข้อมูลช่วยเดา' }, { text: 'ส่ง hash กลับมา', feedback: 'ห้ามเปิดเผย password hash' }],
      'Generic response ลด account enumeration'),
    quizQuestion('auth-quiz-3', 'Rate limit Login ที่ดีควรทำอะไร?',
      { text: 'จำกัดชั่วคราวและพิจารณาหลายสัญญาณ', feedback: 'ถูกต้อง ลด brute force โดยไม่เปิด denial of service ง่ายเกินไป' },
      [{ text: 'ล็อกบัญชีถาวรหลังผิดครั้งเดียว', feedback: 'ผู้โจมตีล็อกบัญชีคนอื่นได้' }, { text: 'ไม่จำกัดเลย', feedback: 'เดารหัสได้ไม่จำกัด' }, { text: 'ทำเฉพาะใน Frontend', feedback: 'ยิง API ตรงได้' }],
      'Server ต้อง enforce rate limit และใช้ระยะเวลาที่สมเหตุผล'),
    quizQuestion('auth-quiz-4', 'เมื่อบัญชีกำหนด MFA ควรออก Session เมื่อไร?',
      { text: 'หลัง Password และ MFA ผ่านแล้ว', feedback: 'ถูกต้อง ทุกปัจจัยต้องเสร็จก่อน authenticated session' },
      [{ text: 'ทันทีที่กรอกอีเมล', feedback: 'ยังไม่ได้ยืนยันตัวตน' }, { text: 'หลัง Password ผ่านแต่ MFA ยังไม่ผ่าน', feedback: 'เป็นการข้าม MFA' }, { text: 'เมื่อ Frontend ซ่อนหน้า MFA', feedback: 'การซ่อน UI ไม่ใช่ security control' }],
      'สถานะ pending MFA ต้องไม่เทียบเท่า authenticated'),
    quizQuestion('auth-quiz-5', 'Reset token ที่ปลอดภัยต้องมีคุณสมบัติใด?',
      { text: 'หมดอายุ มี purpose และใช้ได้ครั้งเดียว', feedback: 'ถูกต้อง จำกัดเวลาและขอบเขตความเสียหาย' },
      [{ text: 'ใช้ซ้ำได้ตลอด', feedback: 'ลิงก์รั่วจะยึดบัญชีได้ซ้ำ' }, { text: 'เป็น User ID ตรงๆ', feedback: 'เดาได้และไม่มีความลับ' }, { text: 'เก็บใน HTML comment', feedback: 'ผู้ใช้และ extension อ่านได้' }],
      'Reset token ต้องสุ่มเพียงพอ เก็บอย่างปลอดภัย และมี lifecycle ชัดเจน'),
  ],
  exercises: [
    labExercise({
      id: 'auth-1-password', title: 'ตรวจสอบรหัสผ่านอย่างปลอดภัย', difficulty: 1, example: true, layer: 'server', concept: 'Password verification',
      story: 'Server ตรวจค่ารหัสผ่านที่คำนวณแล้วกับค่าที่เก็บไว้ และต้องปฏิเสธ algorithm ที่ไม่อนุญาต', objective: 'ยืนยันรหัสผ่านเฉพาะเมื่อ Account ใช้ algorithm ที่อนุญาต และค่ารหัสผ่านที่คำนวณตรงกับค่าที่เก็บไว้', functionName: 'verifyLoginPassword',
      starterCode: `function verifyLoginPassword(stored, candidateDigest) {
  if (!stored || stored.algorithm !== 'scrypt') {
    return false
  }
  if (typeof stored.digest !== 'string' || stored.digest.length === 0) {
    return false
  }
  if (typeof candidateDigest !== 'string') {
    return false
  }
  return true // TODO: เปรียบเทียบ digest ที่เก็บกับ candidate
}`,
      solution: `function verifyLoginPassword(stored, candidateDigest) {
  if (!stored || stored.algorithm !== 'scrypt') {
    return false
  }
  if (typeof stored.digest !== 'string' || stored.digest.length === 0) {
    return false
  }
  if (typeof candidateDigest !== 'string') {
    return false
  }
  return stored.digest === candidateDigest
}`,
      explanation: 'Lab ใช้ digest จำลองเพื่อฝึก policy เท่านั้น ระบบจริงต้องเรียก verify API ของ password hashing library ที่เชื่อถือได้', syntax: [['===', 'เทียบค่าโดยไม่แปลง type']], hints: ['ตรวจ algorithm ก่อน', 'digest ว่างต้องไม่ผ่าน'],
      learningContract: {
        securityDecision: 'เปรียบเทียบ Password digest หลังผ่าน policy', editablePoints: 1, starterCompleteness: 'guided', introducedSyntax: ['==='],
        insecureBehavior: 'Starter ยอมรับ candidate ทุกค่าเมื่อ metadata ดูถูกต้อง',
        secureBehavior: 'Login ผ่านเมื่อ digest ที่ตรวจแล้วตรงกันเท่านั้น',
      },
      tests: [{ label: 'ยอมรับ Scrypt Digest ที่ตรง', args: [{ algorithm: 'scrypt', digest: 'abc123' }, 'abc123'], expected: true }, { label: 'ปฏิเสธ Scrypt Digest ที่ไม่ตรง', args: [{ algorithm: 'scrypt', digest: 'abc123' }, 'wrong'], expected: false }, { label: 'ปฏิเสธ MD5 แม้ Digest ตรง', args: [{ algorithm: 'md5', digest: 'abc123' }, 'abc123'], expected: false }, { label: 'ปฏิเสธ Digest ว่าง', args: [{ algorithm: 'scrypt', digest: '' }, ''], expected: false }],
      beforeYouCode: { input: 'metadata ที่เก็บและ candidate digest จำลอง', output: 'boolean', example: 'scrypt + digest ตรง → true' },
      guideSteps: makeSteps(['ตรวจ Algorithm', 'ยอมรับเฉพาะ scrypt ในแบบจำลอง', "stored?.algorithm === 'scrypt'"], ['ตรวจ Stored Digest', 'ต้องเป็น string ที่ไม่ว่าง', 'stored.digest.length > 0'], ['ตรวจ Candidate', 'candidate ต้องเป็น string', "typeof candidateDigest === 'string'"], ['เปรียบเทียบ', 'digest ต้องตรงกัน', 'stored.digest === candidateDigest'], ['รวม Policy', 'ทุกเงื่อนไขต้องผ่าน', 'a && b && c']),
      simulation: { kind: 'login-hash', browser: { form: 'Login' }, request: { method: 'POST', url: '/api/login' }, server: { control: 'password verify' }, response: { success: 200, failure: 401 }, preview: { args: [{ algorithm: 'md5', digest: 'abc123' }, 'abc123'], expected: false } },
    }),
    labExercise({
      id: 'auth-2-generic-error', title: 'ซ่อนว่า Account มีอยู่หรือไม่', difficulty: 1, layer: 'server', concept: 'Generic authentication failure',
      story: 'Login API ต้องไม่ช่วยผู้โจมตีสร้างรายชื่ออีเมล', objective: 'คืน response เดียวกันเมื่อ user ไม่มีหรือ password ผิด', functionName: 'loginResponse',
      starterCode: `function loginResponse(userExists, passwordMatches) {
  if (userExists && passwordMatches) {
    return { ok: true, status: 200, message: 'เข้าสู่ระบบสำเร็จ' }
  }

  if (!userExists) {
    return { ok: false, status: 401, message: 'ไม่พบบัญชีผู้ใช้' } // TODO: ใช้ข้อความกลาง
  }
  return { ok: false, status: 401, message: 'รหัสผ่านไม่ถูกต้อง' } // TODO: ใช้ข้อความกลางเดียวกัน
}`,
      solution: `function loginResponse(userExists, passwordMatches) {
  if (userExists && passwordMatches) {
    return { ok: true, status: 200, message: 'เข้าสู่ระบบสำเร็จ' }
  }

  if (!userExists) {
    return { ok: false, status: 401, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }
  }
  return { ok: false, status: 401, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }
}`,
      explanation: 'Public response เหมือนกันทั้งสองกรณี ส่วนเหตุผลละเอียดเก็บใน internal security log ที่ไม่ส่งให้ผู้ใช้', syntax: [['if', 'แยก success และ failure โดยอ่านจากบนลงล่าง']], hints: ['มีเพียง success กับ generic failure', 'อย่าใส่ userExists ใน message'],
      learningContract: {
        securityDecision: 'ใช้ข้อความ Login failure แบบเดียวกัน', editablePoints: 2, starterCompleteness: 'practice', introducedSyntax: ['if'],
        insecureBehavior: 'ข้อความ failure แยกว่าบัญชีหายหรือรหัสผ่านผิด',
        secureBehavior: 'ทุก authentication failure ใช้ข้อความกลางเดียวกัน',
      },
      tests: [{ label: 'เข้าสู่ระบบเมื่อข้อมูลตรงทั้งหมด', args: [true, true], expected: { ok: true, status: 200, message: 'เข้าสู่ระบบสำเร็จ' } }, { label: 'บัญชีไม่อยู่ใช้ข้อความกลาง', args: [false, false], expected: genericFailure }, { label: 'รหัสผิดใช้ข้อความเดียวกัน', args: [true, false], expected: genericFailure }],
      beforeYouCode: { input: 'ผล lookup และ verify', output: 'public HTTP response model', example: 'User หายและ Password ผิด → response เดียวกัน' },
      guideSteps: makeSteps(['กำหนด Success', 'ผ่านเมื่อสองค่าจริง', 'userExists && passwordMatches'], ['คืน 200', 'Success มีข้อความปกติ', 'status: 200'], ['รวม Failure', 'กรณีอื่นเข้าทางเดียว', 'return'], ['ใช้ 401', 'บอกเพียงว่ายืนยันไม่สำเร็จ', 'status: 401'], ['ใช้ข้อความกลาง', 'ไม่เปิดเผย account state', 'อีเมลหรือรหัสผ่านไม่ถูกต้อง']),
      simulation: { kind: 'login-response', browser: { form: 'Login' }, request: { method: 'POST', url: '/api/login' }, server: { control: 'generic error' }, response: { status: 401 }, preview: { args: [false, false], expected: genericFailure } },
    }),
    labExercise({
      id: 'auth-3-rate-limit', title: 'หยุดการเดารหัสชั่วคราว', difficulty: 2, layer: 'server', concept: 'Login rate limiting',
      story: 'Server กำหนดขีดจำกัดการ Login ที่ล้มเหลวภายใน time window โดย Mission นี้ใช้ห้าครั้งภายในห้านาที', objective: 'บล็อก Login เมื่อถึงขีดจำกัดขณะที่ Login window ยังทำงาน และคืนเวลารอที่เหลือ', functionName: 'checkLoginLimit',
      starterCode: `function checkLoginLimit(state, now) {
  const windowMs = 300000
  const elapsed = now - Number(state.windowStartedAt)

  if (elapsed >= windowMs) {
    return { allowed: true, retryAfterMs: 0 }
  }

  const attempts = Number(state.attempts)
  const limitReached = false // TODO: จำกัดตั้งแต่ครั้งที่ห้า

  if (limitReached) {
    return { allowed: false, retryAfterMs: windowMs - elapsed }
  }

  return { allowed: true, retryAfterMs: 0 }
}`,
      solution: `function checkLoginLimit(state, now) {
  const windowMs = 300000
  const elapsed = now - Number(state.windowStartedAt)

  if (elapsed >= windowMs) {
    return { allowed: true, retryAfterMs: 0 }
  }

  const attempts = Number(state.attempts)
  const limitReached = attempts >= 5

  if (limitReached) {
    return { allowed: false, retryAfterMs: windowMs - elapsed }
  }

  return { allowed: true, retryAfterMs: 0 }
}`,
      explanation: 'หน้าต่างเวลาจำลองเพิ่มต้นทุน brute force โดยไม่สร้าง permanent lockout ที่ผู้โจมตีใช้ปิดบัญชีคนอื่น', syntax: [['>=', 'ตรวจว่าจำนวนครั้งถึงขีดจำกัดแล้วหรือยัง']], hints: ['ตรวจว่าหน้าต่างหมดก่อน', 'ครั้งที่ห้าถูกจำกัด'],
      learningContract: {
        securityDecision: 'จำกัด Login เมื่อ attempts ถึงห้าครั้ง', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['>='],
        insecureBehavior: 'Starter อนุญาตให้ลองรหัสผ่านต่อโดยไม่สนจำนวนครั้ง',
        secureBehavior: 'ครั้งที่ห้าในหน้าต่างเวลาถูกจำกัดชั่วคราว',
      },
      tests: [{ label: 'อนุญาตเมื่อยังไม่ถึงห้าครั้ง', args: [{ attempts: 4, windowStartedAt: 1000 }, 2000], expected: { allowed: true, retryAfterMs: 0 } }, { label: 'จำกัดเมื่อครบห้าครั้ง', args: [{ attempts: 5, windowStartedAt: 1000 }, 2000], expected: { allowed: false, retryAfterMs: 299000 } }, { label: 'เปิดให้ลองเมื่อหน้าต่างหมด', args: [{ attempts: 5, windowStartedAt: 1000 }, 301000], expected: { allowed: true, retryAfterMs: 0 } }],
      beforeYouCode: { input: 'attempt state และเวลา now', output: '{ allowed, retryAfterMs }', example: '5 ครั้งในรอบ → รอเวลาที่เหลือ' },
      guideSteps: makeSteps(['กำหนด Window', 'ใช้ห้านาที', 'const windowMs = 300000'], ['คำนวณเวลา', 'ลบเวลาเริ่มจาก now', 'now - windowStartedAt'], ['เปิดรอบใหม่', 'elapsed ครบ window ให้ผ่าน', 'elapsed >= windowMs'], ['ตรวจ Attempts', 'ตั้งแต่ห้าครั้งให้รอ', 'attempts >= 5'], ['คืน Retry', 'คำนวณเวลาที่เหลือ', 'windowMs - elapsed']),
      simulation: { kind: 'rate-limit', browser: { attempts: 5 }, request: { method: 'POST', url: '/api/login' }, server: { windowMs: 300000 }, response: { status: 429 }, preview: { args: [{ attempts: 5, windowStartedAt: 1000 }, 2000], expected: { allowed: false, retryAfterMs: 299000 } } },
    }),
    labExercise({
      id: 'auth-4-mfa', title: 'รอ MFA ก่อนเปิดใช้งาน Session', difficulty: 2, layer: 'server', concept: 'Authentication state machine',
      story: 'Flow นี้ทำงานหลัง Password ผ่านแล้ว บัญชีที่บังคับ MFA ต้องยืนยัน MFA ก่อน Session เป็น active', objective: 'ตั้ง Session เป็น active เฉพาะเมื่อ Password ผ่านแล้วและ MFA ผ่านหรือบัญชีไม่บังคับ MFA', functionName: 'completeMfaLogin',
      starterCode: `function completeMfaLogin(state) {
  if (state.passwordVerified !== true) {
    return { authenticated: false, sessionState: 'anonymous' }
  }

  const mfaStillRequired = false // TODO: ตรวจว่า MFA ถูกบังคับแต่ยังไม่ผ่าน

  if (mfaStillRequired) {
    return { authenticated: false, sessionState: 'pending_mfa' }
  }

  return { authenticated: true, sessionState: 'active' }
}`,
      solution: `function completeMfaLogin(state) {
  if (state.passwordVerified !== true) {
    return { authenticated: false, sessionState: 'anonymous' }
  }

  const mfaStillRequired = state.mfaRequired === true && state.mfaVerified !== true

  if (mfaStillRequired) {
    return { authenticated: false, sessionState: 'pending_mfa' }
  }

  return { authenticated: true, sessionState: 'active' }
}`,
      explanation: 'pending_mfa ไม่ใช่ authenticated session และห้ามเข้าถึง resource ที่ป้องกัน', syntax: [['===', 'ตรวจว่าระบบบังคับ MFA อยู่'], ['&&', 'ทั้งสองเงื่อนไขต้องเป็นจริง'], ['!==', 'ตรวจว่า MFA ยังไม่ผ่าน']], hints: ['Password ต้องผ่านเสมอ', 'ถ้าบังคับ MFA ต้องตรวจ mfaVerified'],
      learningContract: {
        securityDecision: 'ห้ามออก Session ก่อนผ่าน MFA', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['===', '&&', '!=='],
        insecureBehavior: 'Starter ออก active session หลัง Password โดยไม่รอ MFA',
        secureBehavior: 'บัญชีที่บังคับ MFA อยู่ pending จนยืนยันสำเร็จ',
      },
      tests: [{ label: 'รอ MFA เมื่อยังไม่ยืนยัน', args: [{ passwordVerified: true, mfaRequired: true, mfaVerified: false }], expected: { authenticated: false, sessionState: 'pending_mfa' } }, { label: 'เปิด Session หลังผ่าน MFA', args: [{ passwordVerified: true, mfaRequired: true, mfaVerified: true }], expected: { authenticated: true, sessionState: 'active' } }, { label: 'บัญชีไม่บังคับ MFA เข้าได้หลัง Password', args: [{ passwordVerified: true, mfaRequired: false, mfaVerified: false }], expected: { authenticated: true, sessionState: 'active' } }, { label: 'Password ไม่ผ่านยังเป็น Anonymous', args: [{ passwordVerified: false, mfaRequired: true, mfaVerified: true }], expected: { authenticated: false, sessionState: 'anonymous' } }],
      beforeYouCode: { input: 'password และ MFA state', output: 'authenticated และ sessionState', example: 'Password ผ่านแต่ MFA ไม่ผ่าน → pending_mfa' },
      guideSteps: makeSteps(['อ่าน Password State', 'ต้องเท่ากับ true', 'passwordVerified === true'], ['ประเมิน MFA Policy', 'ไม่บังคับหรือผ่านแล้ว', '!required || verified'], ['รวมปัจจัย', 'Password และ MFA ต้องพร้อม', 'passwordOk && mfaOk'], ['เลือก State', 'active, pending_mfa หรือ anonymous', 'condition ? a : b'], ['คืนผล', 'อย่าออก active ก่อนเวลา', '{ authenticated, sessionState }']),
      simulation: { kind: 'mfa', browser: { screen: 'MFA code' }, request: { method: 'POST', url: '/api/mfa/verify' }, server: { state: 'pending_mfa' }, response: { session: 'active after verify' }, preview: { args: [{ passwordVerified: true, mfaRequired: true, mfaVerified: false }], expected: { authenticated: false, sessionState: 'pending_mfa' } } },
    }),
    labExercise({
      id: 'auth-5-reset', title: 'ใช้ Reset Token ได้ครั้งเดียว', difficulty: 3, layer: 'server', concept: 'Reset token lifecycle',
      story: 'Password reset link ต้องใช้เฉพาะจุดประสงค์ ถูกเวลา และไม่เคยใช้มาก่อน', objective: 'อนุญาต Password Reset เฉพาะเมื่อ token มี purpose ถูกต้อง ยังไม่ถูกใช้ และยังไม่หมดอายุ จากนั้นทำเครื่องหมายว่าใช้แล้ว', functionName: 'consumeResetToken',
      starterCode: `function consumeResetToken(token, now) {
  if (token.purpose !== 'password_reset') {
    return { ok: false, token }
  }
  if (!Number.isFinite(token.expiresAt) || now >= token.expiresAt) {
    return { ok: false, token }
  }

  const alreadyUsed = false // TODO: ตรวจว่า token ถูกใช้แล้วหรือยัง

  if (alreadyUsed) {
    return { ok: false, token }
  }

  token.used = true
  return { ok: true, token }
}`,
      solution: `function consumeResetToken(token, now) {
  if (token.purpose !== 'password_reset') {
    return { ok: false, token }
  }
  if (!Number.isFinite(token.expiresAt) || now >= token.expiresAt) {
    return { ok: false, token }
  }

  const alreadyUsed = token.used === true

  if (alreadyUsed) {
    return { ok: false, token }
  }

  token.used = true
  return { ok: true, token }
}`,
      explanation: 'Server เปลี่ยน token state แบบ atomic ในระบบจริงเพื่อป้องกันการใช้ซ้ำพร้อมกัน', syntax: [['===', 'ตรวจ state โดยไม่แปลง type']], hints: ['เวลาเท่ากับ expiresAt ถือว่าหมดอายุ', 'ตรวจ purpose ด้วย'],
      learningContract: {
        securityDecision: 'ปฏิเสธ Reset Token ที่เคยใช้แล้ว', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['==='],
        insecureBehavior: 'Starter ยอมรับ Reset Token ที่ถูกใช้ไปแล้ว',
        secureBehavior: 'Reset Token ใช้สำเร็จได้ครั้งเดียว',
      },
      tests: [{ label: 'ใช้ Token ที่ยังไม่หมดอายุครั้งแรก', args: [{ purpose: 'password_reset', used: false, expiresAt: 5000 }, 4000], expected: { ok: true, token: { purpose: 'password_reset', used: true, expiresAt: 5000 } } }, { label: 'ปฏิเสธ Token ที่หมดอายุพอดี', args: [{ purpose: 'password_reset', used: false, expiresAt: 5000 }, 5000], expected: { ok: false, token: { purpose: 'password_reset', used: false, expiresAt: 5000 } } }, { label: 'ปฏิเสธ Token ที่ใช้แล้ว', args: [{ purpose: 'password_reset', used: true, expiresAt: 5000 }, 4000], expected: { ok: false, token: { purpose: 'password_reset', used: true, expiresAt: 5000 } } }, { label: 'ปฏิเสธ Token คนละ Purpose', args: [{ purpose: 'email_verify', used: false, expiresAt: 5000 }, 4000], expected: { ok: false, token: { purpose: 'email_verify', used: false, expiresAt: 5000 } } }],
      beforeYouCode: { input: 'token state และเวลา now', output: '{ ok, token }', example: 'Token ถูกต้อง → used เปลี่ยนเป็น true' },
      guideSteps: makeSteps(['ตรวจ Purpose', 'รับเฉพาะ password_reset', "purpose === 'password_reset'"], ['ตรวจ Single Use', 'used ต้อง false', 'used === false'], ['ตรวจ Timestamp', 'expiresAt ต้องเป็นตัวเลข', 'Number.isFinite(expiresAt)'], ['ตรวจ Expiry', 'now ต้องน้อยกว่า expiry', 'now < expiresAt'], ['Consume', 'คืนสำเนาที่ used true', '{ ...token, used: true }']),
      simulation: { kind: 'reset-token', browser: { link: '/reset?token=mock' }, request: { method: 'POST', url: '/api/password/reset' }, server: { control: 'token lifecycle' }, response: { status: 200 }, preview: { args: [{ purpose: 'password_reset', used: false, expiresAt: 5000 }, 4000], expected: { ok: true, token: { purpose: 'password_reset', used: true, expiresAt: 5000 } } } },
    }),
  ],
}
