import { createV3Concept } from '../../create-concept.js'

const SECURE_DECISION = `  const failures = Number.isInteger(record?.failures) ? record.failures : 0
  const lockedUntil = Number.isFinite(record?.lockedUntil) ? record.lockedUntil : 0

  if (now < lockedUntil) {
    return { allowed: false, status: 429, reason: 'LOCKED', failures, lockedUntil }
  }
  if (request.credentialsValid === true) {
    return { allowed: true, status: 200, reason: 'AUTHENTICATED', failures: 0, lockedUntil: 0 }
  }

  const nextFailures = failures + 1
  const shouldLock = nextFailures >= policy.maxFailures
  return {
    allowed: false,
    status: shouldLock ? 429 : 401,
    reason: shouldLock ? 'LIMIT_REACHED' : 'INVALID_CREDENTIALS',
    failures: nextFailures,
    lockedUntil: shouldLock ? now + policy.lockMs : 0
  }`

function secureBackend(functionName, comments = '') {
  return `function ${functionName}(record, request, now, policy) {
${comments}${SECURE_DECISION}
}`
}

function insecureBackend(functionName, stage) {
  const guidance = {
    'guided-copy': `  // WHAT: ต้องล็อกเมื่อ nextFailures ถึง maxFailures
  // EDIT(rate-policy): แทน false ด้วยเงื่อนไขจากตัวอย่างข้อ 1
`,
    'reduced-guidance': `  // Requirement: shouldLock เป็น true เมื่อถึงจำนวนครั้งที่ policy กำหนด
`,
    'edge-cases': `  // ต้องรองรับ record ที่ไม่มี failures/lockedUntil และ boundary now === lockedUntil
`,
    'independent-adaptation': '',
  }[stage]
  return `function ${functionName}(record, request, now, policy) {
  const failures = Number.isInteger(record?.failures) ? record.failures : 0
  const lockedUntil = Number.isFinite(record?.lockedUntil) ? record.lockedUntil : 0

  if (now < lockedUntil) {
    return { allowed: false, status: 429, reason: 'LOCKED', failures, lockedUntil }
  }
  if (request.credentialsValid === true) {
    return { allowed: true, status: 200, reason: 'AUTHENTICATED', failures: 0, lockedUntil: 0 }
  }

  const nextFailures = failures + 1
${guidance}  const shouldLock = false
  return {
    allowed: false,
    status: shouldLock ? 429 : 401,
    reason: shouldLock ? 'LIMIT_REACHED' : 'INVALID_CREDENTIALS',
    failures: nextFailures,
    lockedUntil: shouldLock ? now + policy.lockMs : 0
  }
}`
}

function frontendSource(formName, identityLabel) {
  return `function submit${formName}(form) {
  // Frontend รวบรวมข้อมูล แต่ Backend เป็นผู้ตัดสิน Rate Limit
  return {
    type: 'LOGIN_FAILURE',
    identity: String(form.${identityLabel} ?? '').trim().toLowerCase()
  }
}`
}

const scenarios = [
  {
    id: 'rate-1-customer-login',
    stage: 'worked-example',
    title: 'ตัวอย่าง: จำกัดการ Login ของลูกค้า',
    story: 'ร้านค้าออนไลน์หยุดการเดารหัสผ่านของบัญชีลูกค้า',
    functionName: 'handleCustomerLoginAttempt',
    formName: 'CustomerLogin',
    identityLabel: 'email',
    identity: 'learner@example.test',
    maxFailures: 3,
    lockMs: 30000,
  },
  {
    id: 'rate-2-admin-portal',
    stage: 'guided-copy',
    title: 'ฝึกตาม: ป้องกันหน้า Admin Portal',
    story: 'หน้า Admin ต้องล็อก Username ที่ลองผิดซ้ำ',
    functionName: 'handleAdminLoginAttempt',
    formName: 'AdminLogin',
    identityLabel: 'username',
    identity: 'mock-ops-admin',
    maxFailures: 3,
    lockMs: 45000,
  },
  {
    id: 'rate-3-otp-check',
    stage: 'reduced-guidance',
    title: 'ลดคำใบ้: จำกัดการกรอก OTP',
    story: 'ระบบ OTP จำกัดการเดารหัสหกหลัก',
    functionName: 'handleOtpAttempt',
    formName: 'OtpCheck',
    identityLabel: 'phone',
    identity: 'mock-phone-000',
    maxFailures: 4,
    lockMs: 60000,
  },
  {
    id: 'rate-4-coupon-redemption',
    stage: 'edge-cases',
    title: 'Edge Cases: จำกัดการเดา Coupon',
    story: 'ระบบ Coupon ต้องรองรับ record ใหม่และเวลาพอดีกับจุดปลดล็อก',
    functionName: 'handleCouponAttempt',
    formName: 'CouponCheck',
    identityLabel: 'accountId',
    identity: 'mock-account-101',
    maxFailures: 2,
    lockMs: 20000,
  },
  {
    id: 'rate-5-api-key-console',
    stage: 'independent-adaptation',
    title: 'ประยุกต์: ป้องกัน API Key Console',
    story: 'Developer Console จำกัดการลอง API Key ที่ไม่ถูกต้อง',
    functionName: 'handleApiKeyAttempt',
    formName: 'ApiKeyCheck',
    identityLabel: 'developerId',
    identity: 'mock-developer-7',
    maxFailures: 5,
    lockMs: 90000,
  },
]

function tests(policy) {
  return {
    behaviorTests: [
      {
        id: 'failure-counts',
        label: 'Login ผิดเพิ่มจำนวนครั้งหนึ่งครั้ง',
        args: [{ failures: 0, lockedUntil: 0 }, { credentialsValid: false }, 1000, policy],
        expected: {
          allowed: false,
          status: 401,
          reason: 'INVALID_CREDENTIALS',
          failures: 1,
          lockedUntil: 0,
        },
      },
      {
        id: 'success-resets',
        label: 'Login สำเร็จล้างตัวนับ',
        args: [{ failures: 2, lockedUntil: 0 }, { credentialsValid: true }, 1000, policy],
        expected: {
          allowed: true,
          status: 200,
          reason: 'AUTHENTICATED',
          failures: 0,
          lockedUntil: 0,
        },
      },
    ],
    securityTests: [
      {
        id: 'threshold-locks',
        label: 'ครั้งที่ถึงขีดจำกัดถูกล็อก',
        args: [
          { failures: policy.maxFailures - 1, lockedUntil: 0 },
          { credentialsValid: false },
          1000,
          policy,
        ],
        expected: {
          allowed: false,
          status: 429,
          reason: 'LIMIT_REACHED',
          failures: policy.maxFailures,
          lockedUntil: 1000 + policy.lockMs,
        },
      },
      {
        id: 'active-lock-blocks',
        label: 'ช่วงที่ยังล็อกปฏิเสธ Request ใหม่',
        args: [
          { failures: policy.maxFailures, lockedUntil: 5000 },
          { credentialsValid: true },
          4999,
          policy,
        ],
        expected: {
          allowed: false,
          status: 429,
          reason: 'LOCKED',
          failures: policy.maxFailures,
          lockedUntil: 5000,
        },
      },
    ],
  }
}

function learnerContract(scenario, policy) {
  return {
    functionSignature: `function ${scenario.functionName}(record, request, now, policy)`,
    returnShape: '{ allowed: boolean, status: number, reason: string, failures: number, lockedUntil: number }',
    inputs: [
      { path: 'record.failures', type: 'number', required: false, description: 'จำนวนครั้งที่ Login ผิดก่อนหน้า; ถ้าไม่มีให้เริ่มเป็น 0' },
      { path: 'record.lockedUntil', type: 'number', required: false, description: 'เวลา (ms) ที่ยังล็อกอยู่; ถ้าไม่มีให้เริ่มเป็น 0' },
      { path: 'request.credentialsValid', type: 'boolean', required: true, description: 'ผลตรวจข้อมูลเข้าสู่ระบบจาก Backend' },
      { path: 'now', type: 'number', required: true, description: 'เวลาปัจจุบันจาก Server หน่วยมิลลิวินาที' },
      { path: 'policy.maxFailures', type: 'number', required: true, description: `จำนวนที่อนุญาตสูงสุดของข้อนี้คือ ${policy.maxFailures} ครั้ง` },
      { path: 'policy.lockMs', type: 'number', required: true, description: `ระยะเวลาล็อกของข้อนี้คือ ${policy.lockMs} มิลลิวินาที` },
    ],
    normalization: [
      'ถ้า record.failures ไม่ใช่จำนวนเต็ม ให้ใช้ 0',
      'ถ้า record.lockedUntil ไม่ใช่ตัวเลขที่จำกัดได้ ให้ใช้ 0',
    ],
    rules: [
      `ล็อกเมื่อ nextFailures >= policy.maxFailures; ข้อนี้ maxFailures = ${policy.maxFailures} ครั้ง`,
      `ขณะ now < lockedUntil ต้องปฏิเสธเสมอ; ข้อนี้ล็อกนาน ${policy.lockMs} มิลลิวินาที`,
      'เมื่อ request.credentialsValid === true และไม่อยู่ในช่วงล็อก ให้ยอมรับและล้าง failures เป็น 0',
      'เมื่อ Login ผิดแต่ยังไม่ถึงขีดจำกัด ให้คืน 401 และเพิ่ม failures หนึ่งครั้ง',
    ],
    acceptedExample: {
      record: { failures: 0, lockedUntil: 0 },
      request: { credentialsValid: true },
      now: 1000,
      policy,
    },
    rejectedExample: {
      record: { failures: policy.maxFailures - 1, lockedUntil: 0 },
      request: { credentialsValid: false },
      now: 1000,
      policy,
    },
  }
}

function makeExercise(scenario) {
  const policy = { maxFailures: scenario.maxFailures, lockMs: scenario.lockMs }
  const comments = scenario.stage === 'worked-example'
    ? `  // WHAT: Backend นับ Login ที่ล้มเหลวและล็อกเมื่อถึงขีดจำกัด
  // WHY: Client แก้ตัวนับของตัวเองได้ จึงเชื่อถือไม่ได้
  // TRY: เปลี่ยน shouldLock ให้เป็น false แล้วกด Login ผิดเกิน ${scenario.maxFailures} ครั้ง
`
    : ''
  const solution = secureBackend(scenario.functionName, comments)
  const starter = scenario.stage === 'worked-example'
    ? solution
    : insecureBackend(scenario.functionName, scenario.stage)
  const frontend = frontendSource(scenario.formName, scenario.identityLabel)
  const splitTests = tests(policy)

  return {
    id: scenario.id,
    chapterId: 'authentication',
    conceptId: 'rate-limiting',
    stage: scenario.stage,
    title: scenario.title,
    story: scenario.story,
    securityDecision: 'Backend ล็อก identity เมื่อจำนวนครั้งที่ล้มเหลวถึง policy.maxFailures',
    protectedAsset: 'บัญชีและช่องทางยืนยันตัวตนจำลอง',
    threat: 'Brute Force และ credential guessing',
    trustBoundary: 'Backend',
    relatedTerms: ['Rate Limiting', 'Brute Force'],
    learnerContract: learnerContract(scenario, policy),
    guidance: {
      hints: [
        'ใช้ตัวนับและ policy ที่ Backend เชื่อถือได้',
        'ล็อกเมื่อ nextFailures ถึง policy.maxFailures',
      ],
      strategy: 'นับและล็อก identity ที่ Backend',
      solutionExplanation: 'การเปรียบเทียบ threshold จะสร้างช่วงล็อกเมื่อถึงจำนวนครั้งที่กำหนด',
    },
    rules: [
      'นับความล้มเหลวที่ Backend',
      'ใช้เวลาและ policy ที่ Server ควบคุม',
      'ปฏิเสธระหว่างช่วงล็อก',
    ],
    files: {
      frontend: { language: 'javascript', source: frontend, editable: false },
      backend: { language: 'javascript', source: starter, editable: true },
    },
    entrypoints: { backend: scenario.functionName },
    mockDatabase: {
      schema: { attempts: ['identity', 'failures', 'lockedUntil'] },
      seed: { attempts: [{ identity: scenario.identity, failures: 0, lockedUntil: 0 }] },
    },
    simulation: {
      adapter: 'rate-limiting',
      previewFamily: 'form-database',
      actions: [
        { id: 'LOGIN_FAILURE', label: 'Login ผิด' },
        { id: 'LOGIN_SUCCESS', label: 'Login สำเร็จ' },
        { id: 'ADVANCE_TIME', label: 'เลื่อนเวลา +10 วินาที', advanceMs: 10000 },
      ],
      scenario: {
        previewTitle: 'Login Lab',
        request: { [scenario.identityLabel]: scenario.identity, password: 'mock-password' },
        formFields: [
          { name: scenario.identityLabel, label: scenario.identityLabel, value: scenario.identity },
          { name: 'password', label: 'Password', value: 'mock-password', type: 'password' },
        ],
        identity: scenario.identity,
        identityLabel: scenario.identityLabel,
        now: 1000,
        policy,
      },
      supportedActions: ['LOGIN_FAILURE', 'LOGIN_SUCCESS', 'ADVANCE_TIME'],
    },
    ...splitTests,
    experimentPrompts: [
      `กด Login ผิด ${scenario.maxFailures} ครั้ง`,
      'ลอง Login อีกครั้งระหว่างถูกล็อก',
      'เลื่อนเวลาให้พ้น lockedUntil แล้วลองใหม่',
    ],
    officialSolution: { frontend, backend: solution },
  }
}

export const rateLimitingConcept = createV3Concept({
  id: 'rate-limiting',
  chapterId: 'authentication',
  title: 'Rate Limiting',
  simulationAdapter: 'rate-limiting',
  scenarios,
  createExercise({ scenario }) {
    return makeExercise(scenario)
  },
})
