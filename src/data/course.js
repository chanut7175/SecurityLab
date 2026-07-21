export const labs = [
  {
    id: 'input-guardian',
    number: 1,
    icon: '🛡️',
    title: 'Input Guardian',
    biome: 'input',
    worldName: 'Input Forest',
    subtitle: 'รับข้อมูลยังไงให้ไม่โดนหลอก',
    description: 'ฝึกมองทุก input ว่าไม่น่าเชื่อถือ แล้วใช้ validation, allowlist และ safe output',
    color: '#7c5cff',
    softColor: '#eeeaff',
    skills: ['Validation', 'Allowlist', 'Safe output'],
    exercises: [
      {
        id: '1-1',
        title: 'แสดงข้อความเป็นข้อมูล',
        difficulty: 1,
        example: true,
        concept: 'Treat input as data',
        story: 'ห้องแชตต้องแสดงข้อความที่ผู้ใช้พิมพ์โดยไม่ตีความเป็น HTML',
        objective: 'สร้าง renderSafeText(input) ที่แปลงค่าเป็น string และคืนข้อความเดิมโดยไม่แปลงเป็น HTML',
        functionName: 'renderSafeText',
        starterCode: `function renderSafeText(input) {
  // String() ทำให้ผลลัพธ์เป็นข้อความเสมอ
  return String(input)
}`,
        solution: `function renderSafeText(input) {
  return String(input)
}`,
        explanation: 'ใน React การใส่ string ลงใน JSX จะถูก escape ให้อัตโนมัติ ฟังก์ชันนี้จึงเก็บ input เป็นข้อมูล ไม่นำไปรันเป็นโค้ด',
        syntax: [
          ['function name(input)', 'ประกาศฟังก์ชันและรับ input เข้ามา'],
          ['String(input)', 'แปลงค่าเป็นข้อความ ไม่ได้ execute HTML'],
          ['return', 'ส่งผลลัพธ์กลับไปยังผู้เรียก'],
        ],
        hints: ['ไม่ต้องลบอักขระ < หรือ >', 'เป้าหมายคือรักษาข้อความเดิมไว้'],
        tests: [
          { label: 'ข้อความที่คล้าย HTML ยังคงเป็นข้อความ', args: ['<b>Hello</b>'], expected: '<b>Hello</b>' },
          { label: 'ตัวเลขถูกแปลงเป็นข้อความ', args: [42], expected: '42' },
          { label: 'ข้อความว่างยังคงว่าง', args: [''], expected: '' },
        ],
      },
      {
        id: '1-2',
        title: 'จัดรูปชื่อก่อนตรวจ',
        difficulty: 1,
        concept: 'Normalize before validate',
        story: 'ฟอร์มโปรไฟล์รับชื่อ 2–40 ตัวอักษร โดยไม่นับช่องว่างหัวท้าย',
        objective: 'คืน { ok, value } หลังจากแปลงเป็น string และ trim แล้ว',
        functionName: 'validateDisplayName',
        starterCode: `function validateDisplayName(value) {
  // TODO 1: สร้างตัวแปร normalized
  // TODO 2: แปลง value เป็น string
  // TODO 3: ตัดช่องว่างหัวท้าย
  // TODO 4: ตรวจความยาว 2-40 ตัว
  // TODO 5: คืน { ok, value: normalized }
  return { ok: false, value }
}`,
        solution: `function validateDisplayName(value) {
  const normalized = String(value).trim()
  const ok = normalized.length >= 2 && normalized.length <= 40
  return { ok, value: normalized }
}`,
        explanation: 'จัดรูปข้อมูลก่อนแล้วค่อยตรวจ เพื่อให้กฎเดียวกันถูกใช้กับค่าที่จะบันทึกจริง',
        syntax: [['const', 'สร้างตัวแปรที่ไม่ถูกกำหนดใหม่'], ['&&', 'ทุกเงื่อนไขต้องเป็นจริง'], ['{ ok, value }', 'Object shorthand เมื่อชื่อ key ตรงกับตัวแปร']],
        hints: ['เริ่มจาก String(value).trim()', 'ใช้ >= 2 และ <= 40'],
        tests: [
          { label: 'ตัดช่องว่างจากชื่อที่ถูกต้อง', args: ['  Mira  '], expected: { ok: true, value: 'Mira' } },
          { label: 'ปฏิเสธชื่อที่มีตัวอักษรเดียว', args: [' A '], expected: { ok: false, value: 'A' } },
          { label: 'ปฏิเสธชื่อที่ยาวเกิน 40 ตัวอักษร', args: ['xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'], expected: { ok: false, value: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' } },
        ],
      },
      {
        id: '1-3',
        title: 'ตรวจอายุแบบเข้มงวด',
        difficulty: 1,
        concept: 'Type and range validation',
        story: 'กิจกรรมรับเฉพาะผู้ใช้อายุ 13–120 ปี และต้องเป็นจำนวนเต็ม',
        objective: 'คืน true เฉพาะเมื่อแปลงแล้วเป็น integer ในช่วงที่กำหนด',
        functionName: 'validateAge',
        starterCode: `function validateAge(value) {
  // TODO 1: สร้างตัวแปร age
  // TODO 2: แปลง value ด้วย Number
  // TODO 3: ตรวจว่าเป็นจำนวนเต็ม
  // TODO 4: ตรวจช่วง 13-120
  // TODO 5: คืนผลรวมทุกเงื่อนไข
  return true
}`,
        solution: `function validateAge(value) {
  const age = Number(value)
  return Number.isInteger(age) && age >= 13 && age <= 120
}`,
        explanation: 'Number.isInteger ช่วยกัน decimal, NaN และข้อความปนตัวเลข จากนั้นจึงตรวจ business range',
        syntax: [['Number(value)', 'แปลงค่าเป็นตัวเลข'], ['Number.isInteger()', 'ตรวจว่าเป็นจำนวนเต็มจริง'], ['>= / <=', 'รวมค่าขอบเขตด้วย']],
        hints: ['แปลงด้วย Number ก่อน', 'ใช้ Number.isInteger ไม่ใช่ parseInt'],
        tests: [
          { label: 'ยอมรับตัวเลขในรูปข้อความ', args: ['18'], expected: true },
          { label: 'ปฏิเสธอายุที่ต่ำกว่าช่วง', args: [12], expected: false },
          { label: 'ปฏิเสธข้อความที่ปนตัวอักษร', args: ['18x'], expected: false },
          { label: 'ปฏิเสธเลขทศนิยม', args: [18.5], expected: false },
        ],
      },
      {
        id: '1-4',
        title: 'เลือกรับเฉพาะฟิลด์ที่อนุญาต',
        difficulty: 2,
        concept: 'Allowlist fields',
        story: 'ผู้ใช้แก้โปรไฟล์ได้เฉพาะ displayName และ bio ห้ามรับ role จาก request',
        objective: 'สร้าง object ใหม่ที่มีเฉพาะ displayName และ bio เป็น string',
        functionName: 'pickProfileFields',
        starterCode: `function pickProfileFields(input) {
  // TODO 1: สร้าง object ใหม่
  // TODO 2: เลือกรับ displayName
  // TODO 3: เลือกรับ bio
  // TODO 4: อย่าคัดลอก role
  // TODO 5: คืน object ที่มีสอง field
  return input
}`,
        solution: `function pickProfileFields(input) {
  return {
    displayName: String(input.displayName ?? ''),
    bio: String(input.bio ?? '')
  }
}`,
        explanation: 'การสร้าง object ใหม่จาก allowlist ป้องกัน mass assignment เช่น ผู้ใช้แอบส่ง role: "admin"',
        syntax: [['??', 'ใช้ค่าด้านขวาเมื่อค่าซ้ายเป็น null/undefined'], ['{ key: value }', 'สร้าง object ด้วย field ที่กำหนดเอง'], ['String()', 'บังคับ output type ให้คาดเดาได้']],
        hints: ['สร้าง object ใหม่ด้วย field ที่อนุญาตเท่านั้น', 'ให้ค่าว่างเมื่อ field ไม่มี'],
        tests: [
          { label: 'ตัด role ที่ถูกปลอมเข้ามา', args: [{ displayName: 'Mira', bio: 'Hi', role: 'admin' }], expected: { displayName: 'Mira', bio: 'Hi' } },
          { label: 'เติม bio ที่หายไป', args: [{ displayName: 'Beam' }], expected: { displayName: 'Beam', bio: '' } },
          { label: 'แปลงค่าเป็นข้อความ', args: [{ displayName: 7, bio: true }], expected: { displayName: '7', bio: 'true' } },
        ],
      },
      {
        id: '1-5',
        title: 'ส่ง error ที่ไม่เผยความลับ',
        difficulty: 2,
        concept: 'Safe failure',
        story: 'ห้ามส่ง stack trace, SQL หรือรายละเอียดภายในให้ผู้ใช้',
        objective: 'แปลงเฉพาะ error code ที่รู้จัก นอกนั้นใช้ข้อความกลาง',
        functionName: 'safeErrorMessage',
        starterCode: `function safeErrorMessage(error) {
  // TODO 1: สร้าง messages allowlist
  // TODO 2: เพิ่ม code ที่เปิดเผยได้
  // TODO 3: อ่าน error?.code
  // TODO 4: กำหนดข้อความ fallback
  // TODO 5: คืนเฉพาะ public message
  return error.message
}`,
        solution: `function safeErrorMessage(error) {
  const messages = {
    VALIDATION_FAILED: 'ข้อมูลไม่ถูกต้อง',
    NOT_FOUND: 'ไม่พบข้อมูล'
  }
  return messages[error?.code] ?? 'เกิดข้อผิดพลาด กรุณาลองใหม่'
}`,
        explanation: 'แยก public message ออกจาก internal error เพื่อไม่ให้ stack, query หรือชื่อระบบภายในหลุดออกไป',
        syntax: [['object[key]', 'อ่านค่า object ด้วย key แบบ dynamic'], ['?.', 'หยุดอย่างปลอดภัยถ้า error ไม่มี'], ['??', 'ใช้ fallback กับ code ที่ไม่รู้จัก']],
        hints: ['ทำ allowlist ของ code ที่เผยได้', 'ถ้าไม่รู้จัก code ให้ใช้ generic message'],
        tests: [
          { label: 'แสดงข้อผิดพลาดการตรวจข้อมูลที่รู้จัก', args: [{ code: 'VALIDATION_FAILED', message: 'DB failed' }], expected: 'ข้อมูลไม่ถูกต้อง' },
          { label: 'แสดงข้อผิดพลาดข้อมูลหายที่รู้จัก', args: [{ code: 'NOT_FOUND' }], expected: 'ไม่พบข้อมูล' },
          { label: 'ซ่อน stack ภายในระบบ', args: [{ code: 'DB_DOWN', message: 'password=secret', stack: 'internal/path' }], expected: 'เกิดข้อผิดพลาด กรุณาลองใหม่' },
        ],
      },
    ],
  },
  {
    id: 'identity-quest',
    number: 2,
    icon: '🔑',
    title: 'Identity Quest',
    biome: 'identity',
    worldName: 'Identity City',
    subtitle: 'ยืนยันว่าคุณคือใคร',
    description: 'เข้าใจ Authentication, password policy, MFA และการลดการเดารหัส',
    color: '#ff5d8f',
    softColor: '#ffe8f0',
    skills: ['AuthN', 'Password', 'MFA'],
    exercises: [
      {
        id: '2-1', title: 'ผลลัพธ์ Login ที่ไม่ฟ้องข้อมูล', difficulty: 1, example: true,
        concept: 'Generic authentication response',
        story: 'หน้า Login ต้องไม่บอกว่า email ใดมีบัญชีอยู่จริง',
        objective: 'ส่งข้อความล้มเหลวเดียวกันทั้งกรณีไม่มีบัญชีและรหัสผิด',
        functionName: 'authenticationResult',
        starterCode: `function authenticationResult(accountExists, passwordMatches) {
  const ok = accountExists === true && passwordMatches === true
  return {
    ok,
    message: ok ? 'เข้าสู่ระบบสำเร็จ' : 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
  }
}`,
        solution: `function authenticationResult(accountExists, passwordMatches) {
  const ok = accountExists === true && passwordMatches === true
  return {
    ok,
    message: ok ? 'เข้าสู่ระบบสำเร็จ' : 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
  }
}`,
        explanation: 'ข้อความเดียวกันลด account enumeration ได้ แต่ backend ยังต้องควบคุม timing, rate limit และ logging',
        syntax: [['=== true', 'เช็ก boolean true แบบไม่แปลง type'], ['? :', 'Ternary: เลือกค่าตามเงื่อนไข'], ['&&', 'ต้องมีบัญชีและรหัสตรงกัน']],
        hints: ['กรณี false ทั้งหมดต้องได้ message เดียวกัน'],
        tests: [
          { label: 'เข้าสู่ระบบสำเร็จ', args: [true, true], expected: { ok: true, message: 'เข้าสู่ระบบสำเร็จ' } },
          { label: 'บัญชีที่ไม่รู้จักใช้ข้อความกลาง', args: [false, false], expected: { ok: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' } },
          { label: 'รหัสผ่านผิดใช้ข้อความกลาง', args: [true, false], expected: { ok: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' } },
        ],
      },
      {
        id: '2-2', title: 'Password แบบยุคใหม่', difficulty: 2,
        concept: 'Length + blocklist', story: 'นโยบายใหม่เน้นความยาวและป้องกันรหัสยอดนิยม ไม่บังคับสัญลักษณ์',
        objective: 'รับ 15–64 ตัวอักษร และปฏิเสธค่าที่อยู่ใน blocked list แบบไม่สนตัวพิมพ์',
        functionName: 'isAcceptablePassword',
        starterCode: `function isAcceptablePassword(password, blocked) {
  // TODO 1: ตรวจว่า password เป็น string
  // TODO 2: ตรวจความยาว 15-64
  // TODO 3: แปลงเป็น lowercase เพื่อเทียบ
  // TODO 4: ตรวจว่าไม่อยู่ใน blocked
  // TODO 5: รวมเงื่อนไขแล้วคืน boolean
  return password.length >= 8
}`,
        solution: `function isAcceptablePassword(password, blocked) {
  if (typeof password !== 'string') return false
  const normalized = password.toLowerCase()
  return password.length >= 15 &&
    password.length <= 64 &&
    !blocked.includes(normalized)
}`,
        explanation: 'ความยาว, breached-password blocklist, rate limiting และ MFA ให้ประโยชน์กว่ากฎบังคับตัวใหญ่/ตัวเลข/สัญลักษณ์',
        syntax: [['typeof', 'ตรวจ type ก่อนเรียก string methods'], ['!', 'กลับค่า boolean'], ['includes()', 'ตรวจว่า array มีค่านั้นหรือไม่']],
        hints: ['เช็ก typeof ก่อน', 'แปลง password เป็น lowercase ก่อนเทียบ blocklist'],
        tests: [
          { label: 'ยอมรับ passphrase ที่ยาวพอ', args: ['correct horse battery staple', ['password1!', 'letmein123456789']], expected: true },
          { label: 'ปฏิเสธรหัสผ่านสั้น', args: ['Tiny7!', []], expected: false },
          { label: 'ปฏิเสธรหัสผ่านต้องห้าม', args: ['Password1!Password1!', ['password1!password1!']], expected: false },
          { label: 'ปฏิเสธรหัสผ่านยาวเกิน 64 ตัวอักษร', args: ['xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', []], expected: false },
        ],
      },
      {
        id: '2-3', title: 'เช็กว่า Login ได้หรือยัง', difficulty: 2,
        concept: 'Temporary lockout', story: 'ระบบพักการเดารหัสชั่วคราวโดยเก็บ lockedUntil',
        objective: 'อนุญาตเมื่อไม่มี lockedUntil หรือเวลาปัจจุบันถึงกำหนดแล้ว',
        functionName: 'canAttemptLogin',
        starterCode: `function canAttemptLogin(state, now) {
  // TODO 1: ตรวจว่ามี state
  // TODO 2: อ่าน lockedUntil
  // TODO 3: อนุญาตเมื่อไม่มี lock
  // TODO 4: เปรียบเทียบ now กับ lockedUntil
  // TODO 5: คืน boolean
  return true
}`,
        solution: `function canAttemptLogin(state, now) {
  if (!state.lockedUntil) return true
  return now >= state.lockedUntil
}`,
        explanation: 'การชะลอหรือล็อกชั่วคราวเป็นส่วนหนึ่งของ rate limiting จริงต้องทำฝั่ง server และไม่ควรล็อกถาวรง่ายเกินไป',
        syntax: [['if (!value)', 'เข้าเงื่อนไขเมื่อค่าไม่มี'], ['>=', 'เวลาถึงหรือเลยกำหนดแล้ว']],
        hints: ['lockedUntil เป็น timestamp', 'ถ้าไม่มี lockedUntil ให้ผ่านได้'],
        tests: [
          { label: 'ไม่มีการล็อกจึงเข้าสู่ระบบได้', args: [{ lockedUntil: null }, 1000], expected: true },
          { label: 'การล็อกที่ยังทำงานปิดกั้นการเข้าสู่ระบบ', args: [{ lockedUntil: 5000 }, 4000], expected: false },
          { label: 'การล็อกหมดอายุจึงเข้าสู่ระบบได้', args: [{ lockedUntil: 5000 }, 5000], expected: true },
        ],
      },
      {
        id: '2-4', title: 'เมื่อไรควรขอ MFA', difficulty: 2,
        concept: 'Step-up authentication', story: 'บางเหตุการณ์ต้องยืนยันเพิ่ม แม้ผู้ใช้จะ Login แล้ว',
        objective: 'ขอ MFA เมื่อเป็นอุปกรณ์ใหม่, action สำคัญ หรือ riskScore >= 70',
        functionName: 'shouldRequireMfa',
        starterCode: `function shouldRequireMfa(context) {
  // TODO 1: ตรวจ riskScore
  // TODO 2: ตรวจ newDevice
  // TODO 3: ตรวจ privilegedAction
  // TODO 4: รวมด้วย OR
  // TODO 5: คืนคำตัดสิน MFA
  return false
}`,
        solution: `function shouldRequireMfa(context) {
  return context.newDevice === true ||
    context.sensitiveAction === true ||
    context.riskScore >= 70
}`,
        explanation: 'Step-up authentication ลดแรงเสียดทานของ UX โดยขอปัจจัยเพิ่มเมื่อความเสี่ยงสูง',
        syntax: [['||', 'เป็นจริงเมื่ออย่างน้อยหนึ่งเงื่อนไขเป็นจริง'], ['>= 70', 'รวมค่า threshold ด้วย']],
        hints: ['ใช้ OR (||) เชื่อม 3 เงื่อนไข'],
        tests: [
          { label: 'อุปกรณ์ใหม่ต้องใช้ MFA', args: [{ newDevice: true, sensitiveAction: false, riskScore: 10 }], expected: true },
          { label: 'การกระทำสำคัญต้องใช้ MFA', args: [{ newDevice: false, sensitiveAction: true, riskScore: 10 }], expected: true },
          { label: 'ความเสี่ยงสูงต้องใช้ MFA', args: [{ newDevice: false, sensitiveAction: false, riskScore: 70 }], expected: true },
          { label: 'การใช้งานทั่วไปไม่ต้องใช้ MFA', args: [{ newDevice: false, sensitiveAction: false, riskScore: 20 }], expected: false },
        ],
      },
      {
        id: '2-5', title: 'สะสมความพยายามที่ล้มเหลว', difficulty: 3,
        concept: 'Rate-limit state', story: 'หลังผิด 5 ครั้ง ระบบพักการลอง 5 นาที',
        objective: 'เพิ่ม attempts และกำหนด lockedUntil เมื่อครบ 5',
        functionName: 'nextFailedAttempt',
        starterCode: `function nextFailedAttempt(attempts, now) {
  // TODO 1: คำนวณ nextAttempts
  // TODO 2: ใช้ nextAttempts เป็นค่ากลาง
  // TODO 3: ตรวจ threshold ครั้งที่ 5
  // TODO 4: คำนวณ now + 300000
  // TODO 5: ใช้ null เมื่อยังไม่ล็อก
  // TODO 6: คืน state ใหม่
  return { attempts, lockedUntil: null }
}`,
        solution: `function nextFailedAttempt(attempts, now) {
  const nextAttempts = attempts + 1
  return {
    attempts: nextAttempts,
    lockedUntil: nextAttempts >= 5 ? now + 300000 : null
  }
}`,
        explanation: 'นี่เป็นแบบจำลอง state transition ของ server ของจริงควรพิจารณา IP/account/device และป้องกัน denial of service ต่อบัญชี',
        syntax: [['attempts + 1', 'สร้าง state ใหม่จากค่าเดิม'], ['? :', 'กำหนด timestamp เฉพาะเมื่อครบเกณฑ์']],
        hints: ['คำนวณ nextAttempts ก่อน', '5 นาที = 300000 milliseconds'],
        tests: [
          { label: 'ล้มเหลวครั้งแรกยังไม่ล็อก', args: [0, 1000], expected: { attempts: 1, lockedUntil: null } },
          { label: 'ล้มเหลวครั้งที่สี่ยังไม่ล็อก', args: [3, 1000], expected: { attempts: 4, lockedUntil: null } },
          { label: 'ล้มเหลวครั้งที่ห้าทำให้ถูกล็อก', args: [4, 1000], expected: { attempts: 5, lockedUntil: 301000 } },
        ],
      },
    ],
  },
  {
    id: 'access-arena',
    number: 3,
    icon: '🎯',
    title: 'Access Arena',
    biome: 'access',
    worldName: 'Access Arena',
    subtitle: 'ใครทำอะไรกับของชิ้นไหนได้',
    description: 'เขียน authorization จาก role, ownership และ attributes โดย deny เป็นค่าเริ่มต้น',
    color: '#00a88f',
    softColor: '#dcfbf5',
    skills: ['AuthZ', 'RBAC', 'Ownership'],
    exercises: [
      {
        id: '3-1', title: 'อ่านเอกสารได้ไหม', difficulty: 2, example: true,
        concept: 'Public + owner + admin', story: 'เอกสาร public ใครก็อ่านได้ ส่วน private ให้เฉพาะเจ้าของหรือ admin',
        objective: 'สร้าง canViewDocument(user, document) ที่ตรวจ resource ก่อนเสมอ',
        functionName: 'canViewDocument',
        starterCode: `function canViewDocument(user, document) {
  if (!document) return false
  if (document.visibility === 'public') return true
  if (!user) return false
  return user.role === 'admin' || user.id === document.ownerId
}`,
        solution: `function canViewDocument(user, document) {
  if (!document) return false
  if (document.visibility === 'public') return true
  if (!user) return false
  return user.role === 'admin' || user.id === document.ownerId
}`,
        explanation: 'ลำดับการตรวจชัดเจน: resource → public rule → identity → privileged rules และทุกกรณีที่ไม่ตรงจะได้ false',
        syntax: [['early return', 'จบฟังก์ชันทันทีเมื่อได้คำตอบ'], ['===', 'เทียบทั้งค่าและ type'], ['||', 'เจ้าของหรือ admin ผ่านได้']],
        hints: ['อย่าอนุญาตเมื่อไม่มี document'],
        tests: [
          { label: 'ผู้ไม่เข้าสู่ระบบอ่านเอกสารสาธารณะได้', args: [null, { visibility: 'public', ownerId: 'u1' }], expected: true },
          { label: 'เจ้าของอ่านเอกสารส่วนตัวได้', args: [{ id: 'u1', role: 'member' }, { visibility: 'private', ownerId: 'u1' }], expected: true },
          { label: 'สมาชิกคนอื่นถูกปฏิเสธ', args: [{ id: 'u2', role: 'member' }, { visibility: 'private', ownerId: 'u1' }], expected: false },
          { label: 'ผู้ดูแลอ่านเอกสารส่วนตัวได้', args: [{ id: 'a1', role: 'admin' }, { visibility: 'private', ownerId: 'u1' }], expected: true },
        ],
      },
      {
        id: '3-2', title: 'แก้ไขเอกสารอย่างปลอดภัย', difficulty: 2,
        concept: 'Ownership and state', story: 'เจ้าของแก้เอกสารได้ยกเว้นเมื่อ archived; admin จัดการได้เสมอ',
        objective: 'ตรวจ user, document, admin, ownership และ status',
        functionName: 'canEditDocument',
        starterCode: `function canEditDocument(user, document) {
  // TODO 1: guard user/document
  // TODO 2: อนุญาต admin
  // TODO 3: ตรวจเจ้าของ
  // TODO 4: ตรวจสถานะเอกสาร
  // TODO 5: รวมกฎแล้ว deny ค่าอื่น
  return Boolean(user)
}`,
        solution: `function canEditDocument(user, document) {
  if (!user || !document) return false
  if (user.role === 'admin') return true
  return user.id === document.ownerId && document.status !== 'archived'
}`,
        explanation: 'นอกจากตัวผู้ใช้ต้องตรวจ resource state ด้วย และต้องบังคับ policy ซ้ำที่ backend',
        syntax: [['!user || !document', 'ขาดอย่างใดอย่างหนึ่งให้ปฏิเสธ'], ['!==', 'ต้องไม่เท่ากับค่าที่ห้าม']],
        hints: ['admin ผ่านได้ก่อน', 'เจ้าของต้องผ่านทั้ง ownerId และ status'],
        tests: [
          { label: 'เจ้าของแก้เอกสารที่ใช้งานอยู่ได้', args: [{ id: 'u1', role: 'member' }, { ownerId: 'u1', status: 'draft' }], expected: true },
          { label: 'เจ้าของแก้เอกสารที่เก็บถาวรไม่ได้', args: [{ id: 'u1', role: 'member' }, { ownerId: 'u1', status: 'archived' }], expected: false },
          { label: 'ผู้ใช้อื่นถูกปฏิเสธ', args: [{ id: 'u2', role: 'member' }, { ownerId: 'u1', status: 'draft' }], expected: false },
          { label: 'ผู้ดูแลแก้เอกสารที่เก็บถาวรได้', args: [{ id: 'a1', role: 'admin' }, { ownerId: 'u1', status: 'archived' }], expected: true },
        ],
      },
      {
        id: '3-3', title: 'สร้าง RBAC Matrix', difficulty: 3,
        concept: 'Role-based access control', story: 'Member ดูได้, Editor สร้าง/แก้ได้, Admin ลบได้',
        objective: 'อ่าน permission จาก role map และ deny role/action ที่ไม่รู้จัก',
        functionName: 'canPerform',
        starterCode: `function canPerform(user, action) {
  // TODO 1: สร้าง permissions map
  // TODO 2: อ่านรายการตาม role
  // TODO 3: ตรวจ action ด้วย includes
  // TODO 4: ใช้ optional chaining
  // TODO 5: fallback เป็น false
  return false
}`,
        solution: `function canPerform(user, action) {
  const permissions = {
    member: ['view'],
    editor: ['view', 'create', 'edit'],
    admin: ['view', 'create', 'edit', 'delete']
  }
  return permissions[user?.role]?.includes(action) ?? false
}`,
        explanation: 'รวมนโยบายไว้ใน map ทำให้ review/test ง่าย และ optional chaining + false fallback ทำให้ deny by default',
        syntax: [['?.', 'อ่านต่อเมื่อค่าก่อนหน้ามี'], ['?? false', 'ค่าที่ไม่รู้จักจะถูกปฏิเสธ'], ['includes(action)', 'ตรวจ action ในรายการสิทธิ์']],
        hints: ['ใช้ object ที่ key เป็น role', 'จบด้วย ?? false'],
        tests: [
          { label: 'สมาชิกดูข้อมูลได้', args: [{ role: 'member' }, 'view'], expected: true },
          { label: 'สมาชิกแก้ไขไม่ได้', args: [{ role: 'member' }, 'edit'], expected: false },
          { label: 'บรรณาธิการแก้ไขได้', args: [{ role: 'editor' }, 'edit'], expected: true },
          { label: 'ผู้ดูแลลบได้', args: [{ role: 'admin' }, 'delete'], expected: true },
          { label: 'role ที่ไม่รู้จักถูกปฏิเสธ', args: [{ role: 'superhero' }, 'delete'], expected: false },
        ],
      },
      {
        id: '3-4', title: 'กรองข้อมูลก่อนส่ง', difficulty: 3,
        concept: 'Object-level authorization', story: 'รายการ API ต้องไม่ส่ง private record ของคนอื่นออกไป',
        objective: 'คืนเฉพาะ public, owned หรือทุก record สำหรับ admin',
        functionName: 'filterVisibleRecords',
        starterCode: `function filterVisibleRecords(user, records) {
  // TODO 1: เริ่ม records.filter
  // TODO 2: อนุญาต public
  // TODO 3: ตรวจว่ามี user
  // TODO 4: ตรวจ owner/admin
  // TODO 5: คืน predicate boolean
  return records
}`,
        solution: `function filterVisibleRecords(user, records) {
  return records.filter((record) =>
    record.visibility === 'public' ||
    (user && (user.role === 'admin' || user.id === record.ownerId))
  )
}`,
        explanation: 'การซ่อน card ใน UI ไม่พอ API ต้องกรอง object ที่แหล่งข้อมูลก่อน serialize และส่ง response',
        syntax: [['filter()', 'สร้าง array ใหม่จากสมาชิกที่ callback คืน true'], ['=>', 'Arrow function'], ['user && (...)', 'อ่าน role/id เฉพาะเมื่อ user มี']],
        hints: ['ใช้ records.filter', 'public ผ่านได้ก่อน ส่วน private ต้องมี user'],
        tests: [
          { label: 'ผู้ไม่เข้าสู่ระบบเห็นเฉพาะข้อมูลสาธารณะ', args: [null, [{ id: 1, visibility: 'public', ownerId: 'u1' }, { id: 2, visibility: 'private', ownerId: 'u1' }]], expected: [{ id: 1, visibility: 'public', ownerId: 'u1' }] },
          { label: 'สมาชิกเห็นข้อมูลของตนและข้อมูลสาธารณะ', args: [{ id: 'u1', role: 'member' }, [{ id: 1, visibility: 'public', ownerId: 'u2' }, { id: 2, visibility: 'private', ownerId: 'u1' }, { id: 3, visibility: 'private', ownerId: 'u2' }]], expected: [{ id: 1, visibility: 'public', ownerId: 'u2' }, { id: 2, visibility: 'private', ownerId: 'u1' }] },
          { label: 'ผู้ดูแลเห็นข้อมูลทั้งหมด', args: [{ id: 'a1', role: 'admin' }, [{ id: 1, visibility: 'private', ownerId: 'u1' }, { id: 2, visibility: 'private', ownerId: 'u2' }]], expected: [{ id: 1, visibility: 'private', ownerId: 'u1' }, { id: 2, visibility: 'private', ownerId: 'u2' }] },
        ],
      },
      {
        id: '3-5', title: 'Authorization จาก Attributes', difficulty: 4,
        concept: 'ABAC', story: 'ผู้ใช้อ่านได้เมื่ออยู่แผนกเดียวกันและ clearance สูงพอ; admin ผ่านได้',
        objective: 'รวม role, action, department และ clearance ใน policy เดียว',
        functionName: 'authorizeByAttributes',
        starterCode: `function authorizeByAttributes(user, resource, action) {
  // TODO 1: guard input
  // TODO 2: อนุญาต admin
  // TODO 3: จำกัดสมาชิกให้ view
  // TODO 4: เทียบ department
  // TODO 5: เทียบ clearance แล้วคืนผล
  return true
}`,
        solution: `function authorizeByAttributes(user, resource, action) {
  if (!user || !resource) return false
  if (user.role === 'admin') return true
  if (action !== 'view') return false
  return user.department === resource.department &&
    user.clearance >= resource.classification
}`,
        explanation: 'ABAC ตัดสินจาก attributes ของ subject, resource, action และบางระบบมี environment ด้วย',
        syntax: [['if (...) return false', 'ปฏิเสธเคสที่ไม่อนุญาตออกก่อน'], ['&&', 'ทั้ง department และ clearance ต้องผ่าน']],
        hints: ['ยอมให้ admin ก่อน', 'ผู้ใช้ทั่วไปทำได้เฉพาะ view'],
        tests: [
          { label: 'แผนกและระดับสิทธิ์ตรงกัน', args: [{ role: 'member', department: 'ops', clearance: 3 }, { department: 'ops', classification: 2 }, 'view'], expected: true },
          { label: 'ระดับสิทธิ์ต่ำถูกปฏิเสธ', args: [{ role: 'member', department: 'ops', clearance: 1 }, { department: 'ops', classification: 2 }, 'view'], expected: false },
          { label: 'คนละแผนกถูกปฏิเสธ', args: [{ role: 'member', department: 'hr', clearance: 5 }, { department: 'ops', classification: 2 }, 'view'], expected: false },
          { label: 'การกระทำที่ไม่ใช่การดูถูกปฏิเสธ', args: [{ role: 'member', department: 'ops', clearance: 5 }, { department: 'ops', classification: 2 }, 'edit'], expected: false },
          { label: 'ผู้ดูแลได้รับอนุญาต', args: [{ role: 'admin' }, { department: 'ops', classification: 5 }, 'edit'], expected: true },
        ],
      },
    ],
  },
  {
    id: 'session-station',
    number: 4,
    icon: '🍪',
    title: 'Session Station',
    biome: 'session',
    worldName: 'Session Harbor',
    subtitle: 'ระบบจำเราได้ยังไง',
    description: 'ฝึก session lifecycle, cookie flags, rotation, logout และ CSRF decision',
    color: '#ff9f1c',
    softColor: '#fff0d8',
    skills: ['Session', 'Cookie', 'CSRF'],
    exercises: [
      {
        id: '4-1', title: 'เช็กอายุ Session', difficulty: 2, example: true,
        concept: 'Session expiry', story: 'คำขอต้องถูกปฏิเสธเมื่อยังไม่ authenticated หรือหมดอายุแล้ว',
        objective: 'คืน true เมื่อ authenticated, expiresAt เป็นตัวเลข และ now น้อยกว่า expiresAt',
        functionName: 'isSessionActive',
        starterCode: `function isSessionActive(session, now) {
  return Boolean(
    session?.authenticated &&
    Number.isFinite(session.expiresAt) &&
    now < session.expiresAt
  )
}`,
        solution: `function isSessionActive(session, now) {
  return Boolean(
    session?.authenticated &&
    Number.isFinite(session.expiresAt) &&
    now < session.expiresAt
  )
}`,
        explanation: 'Session ID เทียบเท่ากับสิ่งที่ใช้ login ได้ในช่วงที่มันยังใช้งานได้ จึงต้องตรวจทุก request ที่ป้องกัน',
        syntax: [['Boolean()', 'บังคับผลให้เป็น true/false'], ['Number.isFinite()', 'ยืนยันว่า timestamp เป็นตัวเลขจำกัด'], ['now < expiresAt', 'เทียบเวลาปัจจุบันกับหมดอายุ']],
        hints: ['ค่าเท่า expiresAt ถือว่าหมดอายุแล้ว'],
        tests: [
          { label: 'Session ใช้งานได้ก่อนหมดอายุ', args: [{ authenticated: true, expiresAt: 5000 }, 4000], expected: true },
          { label: 'Session หมดอายุที่ขอบเขตเวลา', args: [{ authenticated: true, expiresAt: 5000 }, 5000], expected: false },
          { label: 'ผู้ไม่ยืนยันตัวตนถูกปฏิเสธ', args: [{ authenticated: false, expiresAt: 9000 }, 1000], expected: false },
          { label: 'ไม่มี Session จึงถูกปฏิเสธ', args: [null, 1000], expected: false },
        ],
      },
      {
        id: '4-2', title: 'ตั้งค่า Cookie ปลอดภัย', difficulty: 2,
        concept: 'Cookie flags', story: 'สร้าง option สำหรับ session cookie โดย Secure เปิดเมื่อ production',
        objective: 'คืน httpOnly, secure, sameSite และ path ครบ',
        functionName: 'secureCookieOptions',
        starterCode: `function secureCookieOptions(isProduction) {
  // TODO 1: สร้าง options object
  // TODO 2: ตั้ง httpOnly
  // TODO 3: ตั้ง Secure ตาม environment
  // TODO 4: ตั้ง SameSite และ path
  return { secure: isProduction }
}`,
        solution: `function secureCookieOptions(isProduction) {
  return {
    httpOnly: true,
    secure: isProduction === true,
    sameSite: 'Strict',
    path: '/'
  }
}`,
        explanation: 'HttpOnly ลดการถูก JavaScript อ่าน, Secure ส่งผ่าน HTTPS, SameSite ช่วยลด cross-site requests — ค่านี้ต้องถูกตั้งโดย server',
        syntax: [['isProduction === true', 'เปิด Secure เฉพาะ boolean true'], ["sameSite: 'Strict'", 'ค่า string ของ cookie option']],
        hints: ['httpOnly และ sameSite ไม่ควรขาด', 'path ใช้ /'],
        tests: [
          { label: 'Cookie สำหรับ Production', args: [true], expected: { httpOnly: true, secure: true, sameSite: 'Strict', path: '/' } },
          { label: 'Cookie สำหรับเครื่องเรียนรู้', args: [false], expected: { httpOnly: true, secure: false, sameSite: 'Strict', path: '/' } },
        ],
      },
      {
        id: '4-3', title: 'หมุน Session ID ใหม่', difficulty: 3,
        concept: 'Session rotation', story: 'หลังเปลี่ยนระดับสิทธิ์ต้องไม่ใช้ ID เดิมต่อ',
        objective: 'คืน true กับ login, privilege_change และ password_change',
        functionName: 'shouldRotateSession',
        starterCode: `function shouldRotateSession(event) {
  // TODO 1: สร้าง event allowlist
  // TODO 2: ใส่ event เปลี่ยน privilege
  // TODO 3: ตรวจด้วย includes
  // TODO 4: คืน unknown เป็น false
  return false
}`,
        solution: `function shouldRotateSession(event) {
  return ['login', 'privilege_change', 'password_change'].includes(event)
}`,
        explanation: 'การ regenerate session ID หลังเปลี่ยน privilege ช่วยลด session fixation',
        syntax: [['[a, b, c]', 'สร้าง array ของ event ที่สำคัญ'], ['includes(event)', 'คืน boolean ว่าอยู่ในรายการหรือไม่']],
        hints: ['ใช้ array.includes(event)'],
        tests: [
          { label: 'เปลี่ยน Session ID ตอนเข้าสู่ระบบ', args: ['login'], expected: true },
          { label: 'เปลี่ยน Session ID เมื่อ role เปลี่ยน', args: ['privilege_change'], expected: true },
          { label: 'เปลี่ยน Session ID เมื่อรหัสผ่านเปลี่ยน', args: ['password_change'], expected: true },
          { label: 'ไม่เปลี่ยน Session ID เมื่อดูหน้า', args: ['page_view'], expected: false },
        ],
      },
      {
        id: '4-4', title: 'Logout ให้หมดจด', difficulty: 3,
        concept: 'Invalidate state', story: 'กด Logout แล้วห้ามเหลือ identity หรือ session ID ใน state ใหม่',
        objective: 'คืน state มาตรฐานที่ authenticated=false และล้าง identity',
        functionName: 'logoutState',
        starterCode: `function logoutState(session) {
  // TODO 1: สร้าง object ใหม่
  // TODO 2: ล้าง sessionId
  // TODO 3: ล้าง user และ auth flag
  // TODO 4: บังคับ expiresAt เป็น 0
  return { ...session, authenticated: false }
}`,
        solution: `function logoutState() {
  return {
    authenticated: false,
    sessionId: null,
    user: null,
    expiresAt: 0
  }
}`,
        explanation: 'ฝั่ง client ต้องล้าง state และฝั่ง server ต้อง invalidate session จริง การล้างแค่ UI ยังไม่พอ',
        syntax: [['null', 'ตั้งใจล้างค่า object/id'], ['expiresAt: 0', 'ทำให้หมดอายุแน่นอน']],
        hints: ['สร้าง object ใหม่แทนการ spread ค่าเดิม'],
        tests: [
          { label: 'ล้าง Session ที่มีข้อมูลครบ', args: [{ authenticated: true, sessionId: 'abc', user: { id: 'u1' }, expiresAt: 9999 }], expected: { authenticated: false, sessionId: null, user: null, expiresAt: 0 } },
          { label: 'คืนรูปแบบสะอาดเสมอ', args: [{}], expected: { authenticated: false, sessionId: null, user: null, expiresAt: 0 } },
        ],
      },
      {
        id: '4-5', title: 'ตัดสินว่าต้องป้องกัน CSRF ไหม', difficulty: 4,
        concept: 'Cookie-authenticated state changes', story: 'คำขอที่เปลี่ยน state และใช้ cookie auth ต้องมี CSRF protection',
        objective: 'คืน true สำหรับ POST/PUT/PATCH/DELETE เมื่อ usesCookieAuth=true',
        functionName: 'requiresCsrfProtection',
        starterCode: `function requiresCsrfProtection(method, usesCookieAuth) {
  // TODO 1: normalize method
  // TODO 2: สร้าง unsafe-method allowlist
  // TODO 3: ตรวจ cookie auth
  // TODO 4: ตรวจ method ใน allowlist
  // TODO 5: รวมสองเงื่อนไข
  return false
}`,
        solution: `function requiresCsrfProtection(method, usesCookieAuth) {
  const unsafeMethods = ['POST', 'PUT', 'PATCH', 'DELETE']
  return usesCookieAuth === true &&
    unsafeMethods.includes(String(method).toUpperCase())
}`,
        explanation: 'Browser แนบ cookie อาจแนบไปกับ cross-site request ได้ ระบบจึงต้องใช้ SameSite และ/or CSRF token ตามสถาปัตยกรรม',
        syntax: [['toUpperCase()', 'จัดรูป method ก่อนเทียบ'], ['unsafeMethods', 'ใช้ allowlist ของ method ที่เปลี่ยน state']],
        hints: ['ตั้ง method เป็น uppercase ก่อน', 'ต้องผ่านทั้ง cookie auth และ unsafe method'],
        tests: [
          { label: 'POST ที่ใช้ Cookie ต้องป้องกัน CSRF', args: ['POST', true], expected: true },
          { label: 'delete ตัวพิมพ์เล็กต้องป้องกัน CSRF', args: ['delete', true], expected: true },
          { label: 'GET ไม่เปลี่ยนข้อมูล', args: ['GET', true], expected: false },
          { label: 'ไม่มีการยืนยันตัวตนด้วย Cookie', args: ['POST', false], expected: false },
        ],
      },
    ],
  },
  {
    id: 'ops-observatory',
    number: 5,
    icon: '🚀',
    title: 'Ops Observatory',
    biome: 'ops',
    worldName: 'Ops Observatory',
    subtitle: 'ปลอดภัยจนถึงตอนรันจริง',
    description: 'ฝึก logging, error handling, CORS allowlist, dependency decision และ security events',
    color: '#168aad',
    softColor: '#def6ff',
    skills: ['Logging', 'CORS', 'Supply chain'],
    exercises: [
      {
        id: '5-1', title: 'ปิดข้อมูลลับก่อน Log', difficulty: 2, example: true,
        concept: 'Log redaction', story: 'Event สำหรับ audit ห้ามเก็บ password, token และ sessionId',
        objective: 'คืน object เดิมโดยตัด 3 field ลับออก',
        functionName: 'redactLog',
        starterCode: `function redactLog(event) {
  const { password, token, sessionId, ...safeFields } = event
  return safeFields
}`,
        solution: `function redactLog(event) {
  const { password, token, sessionId, ...safeFields } = event
  return safeFields
}`,
        explanation: 'Log เป็นข้อมูลที่มีค่าต่อผู้โจมตี การ allowlist/redact ก่อนบันทึกจึงเป็น security control ไม่ใช่แค่เรื่อง privacy',
        syntax: [['{ a, ...rest }', 'แยก field a ออก และรวม field ที่เหลือใน rest'], ['return safeFields', 'คืนเฉพาะ object ที่ลดข้อมูลแล้ว']],
        hints: ['Rest syntax (...safeFields) เก็บ field ที่ไม่ถูกแยก'],
        tests: [
          { label: 'ลบข้อมูลลับทั้งหมด', args: [{ type: 'LOGIN', userId: 'u1', password: 'nope', token: 'abc', sessionId: 'sid' }], expected: { type: 'LOGIN', userId: 'u1' } },
          { label: 'เก็บบริบทที่ปลอดภัย', args: [{ type: 'DENY', userId: 'u2', outcome: 'blocked', ip: '127.0.0.1' }], expected: { type: 'DENY', userId: 'u2', outcome: 'blocked', ip: '127.0.0.1' } },
        ],
      },
      {
        id: '5-2', title: 'แยก Public Error จาก Internal Error', difficulty: 3,
        concept: 'Centralized errors', story: 'แปลง error ภายในให้เป็น status และ message ที่เผยได้',
        objective: 'VALIDATION ได้ 400, NOT_FOUND ได้ 404, นอกนั้นได้ 500 แบบ generic',
        functionName: 'toPublicError',
        starterCode: `function toPublicError(error) {
  // TODO 1: อ่าน public code
  // TODO 2: จับคู่ error ที่รู้จัก
  // TODO 3: สร้าง generic 500 response
  // TODO 4: ห้ามส่ง message หรือ stack
  return { status: 500, message: error.message }
}`,
        solution: `function toPublicError(error) {
  if (error?.code === 'VALIDATION') {
    return { status: 400, message: 'ข้อมูลไม่ถูกต้อง' }
  }
  if (error?.code === 'NOT_FOUND') {
    return { status: 404, message: 'ไม่พบข้อมูล' }
  }
  return { status: 500, message: 'ระบบขัดข้อง กรุณาลองใหม่' }
}`,
        explanation: 'จัดกลุ่ม error ที่จุดกลางทำให้สม่ำเสมอ และลดโอกาสที่รายละเอียดภายในจะหลุดจากบาง endpoint',
        syntax: [['error?.code', 'ปลอดภัยเมื่อ error อาจไม่มี'], ['status', 'HTTP-like status ในแบบจำลอง']],
        hints: ['ใช้ early return กับ code ที่รู้จัก', 'จบด้วย generic 500'],
        tests: [
          { label: 'ข้อผิดพลาดการตรวจข้อมูลเป็น 400', args: [{ code: 'VALIDATION', message: 'field x failed' }], expected: { status: 400, message: 'ข้อมูลไม่ถูกต้อง' } },
          { label: 'ไม่พบข้อมูลเป็น 404', args: [{ code: 'NOT_FOUND' }], expected: { status: 404, message: 'ไม่พบข้อมูล' } },
          { label: 'รายละเอียดภายในยังถูกซ่อน', args: [{ code: 'DB', message: 'postgres://secret' }], expected: { status: 500, message: 'ระบบขัดข้อง กรุณาลองใหม่' } },
        ],
      },
      {
        id: '5-3', title: 'CORS แบบ Exact Match', difficulty: 3,
        concept: 'Origin allowlist', story: 'เฉพาะ origin ที่อยู่ใน allowlist เต็มๆ เท่านั้นจึงผ่าน',
        objective: 'อย่าใช้ startsWith, endsWith หรือ wildcard กับ credentialed origin',
        functionName: 'isAllowedOrigin',
        starterCode: `function isAllowedOrigin(origin, allowlist) {
  // TODO 1: ใช้ allowlist ที่ระบบให้
  // TODO 2: เทียบ origin ทั้งก้อน
  // TODO 3: หลีกเลี่ยง substring
  // TODO 4: คืน boolean จาก includes
  return origin.includes('trusted.example')
}`,
        solution: `function isAllowedOrigin(origin, allowlist) {
  return allowlist.includes(origin)
}`,
        explanation: 'การเทียบบางส่วนทำให้ https://trusted.example.attacker.test หลุดผ่านได้ จึงต้องเทียบ origin เต็มค่า',
        syntax: [['allowlist.includes(origin)', 'เทียบ string ทั้งก้อนกับรายการ']],
        hints: ['คำตอบสั้นกว่าที่คิด: ให้ array เป็นคนเทียบ'],
        tests: [
          { label: 'Origin ตรงกันจึงได้รับอนุญาต', args: ['https://app.example.com', ['https://app.example.com']], expected: true },
          { label: 'suffix ของผู้โจมตีถูกปฏิเสธ', args: ['https://app.example.com.attacker.test', ['https://app.example.com']], expected: false },
          { label: 'scheme ต่างกันถูกปฏิเสธ', args: ['http://app.example.com', ['https://app.example.com']], expected: false },
        ],
      },
      {
        id: '5-4', title: 'ด่านตรวจ Dependency', difficulty: 3,
        concept: 'Supply-chain decision', story: 'ตัดสินว่า package ควร allow, review หรือ block ก่อเข้า build',
        objective: 'critical vulnerability ต้อง block; ไม่ maintained หรือไม่ locked ให้ review',
        functionName: 'dependencyDecision',
        starterCode: `function dependencyDecision(pkg) {
  // TODO 1: ตรวจ critical ก่อน
  // TODO 2: คืน block ทันที
  // TODO 3: ตรวจเหตุผล review
  // TODO 4: ใช้ allow เป็น default
  return 'allow'
}`,
        solution: `function dependencyDecision(pkg) {
  if (pkg.criticalVulnerabilities > 0) return 'block'
  if (!pkg.maintained || !pkg.locked) return 'review'
  return 'allow'
}`,
        explanation: 'นี่เป็น policy จำลอง ของจริงต้องรวม provenance, maintainer, license, known vulnerabilities, lockfile และแผนอัปเดต',
        syntax: [['> 0', 'มี critical แม้หนึ่งรายการก็ block'], ['!pkg.maintained', 'กลับ maintained=false ให้เป็นเงื่อนไขจริง']],
        hints: ['เช็กเหตุผล block ก่อน review'],
        tests: [
          { label: 'ช่องโหว่ระดับวิกฤตปิดกั้นการใช้งาน', args: [{ criticalVulnerabilities: 1, maintained: true, locked: true }], expected: 'block' },
          { label: 'Package ที่ไม่มีผู้ดูแลต้องตรวจสอบ', args: [{ criticalVulnerabilities: 0, maintained: false, locked: true }], expected: 'review' },
          { label: 'เวอร์ชันที่ไม่ล็อกต้องตรวจสอบ', args: [{ criticalVulnerabilities: 0, maintained: true, locked: false }], expected: 'review' },
          { label: 'Package ที่แข็งแรงได้รับอนุญาต', args: [{ criticalVulnerabilities: 0, maintained: true, locked: true }], expected: 'allow' },
        ],
      },
      {
        id: '5-5', title: 'สร้าง Security Event แบบ Allowlist', difficulty: 4,
        concept: 'Structured security logging', story: 'ทำให้ event มีรูปแบบคงที่และไม่พก request body ทั้งก้อนไปลง log',
        objective: 'คืนเฉพาะ type, userId, outcome, timestamp และใช้ anonymous เมื่อไม่มี userId',
        functionName: 'buildSecurityEvent',
        starterCode: `function buildSecurityEvent(event) {
  // TODO 1: สร้าง object ใหม่
  // TODO 2: เลือก type และ ip
  // TODO 3: กำหนด userId fallback
  // TODO 4: เลือก timestamp
  // TODO 5: ตรวจว่ามีสี่ field
  return event
}`,
        solution: `function buildSecurityEvent(event) {
  return {
    type: String(event.type),
    userId: event.userId ?? 'anonymous',
    outcome: String(event.outcome),
    timestamp: event.timestamp
  }
}`,
        explanation: 'Structured log ทำให้ค้นหาและ alert ได้ง่าย ส่วน allowlist ลดทั้ง secret leakage และ log injection surface',
        syntax: [['event.userId ?? anonymous', 'ใช้ fallback เมื่อไม่มี identity'], ['timestamp', 'เก็บค่าที่ระบบส่งมาโดยไม่สร้างเวลาเองใน pure function']],
        hints: ['อย่าใช้ spread operator', 'สร้าง object ใหม่ด้วย 4 field'],
        tests: [
          { label: 'ตัด password และ token', args: [{ type: 'LOGIN', userId: 'u1', outcome: 'FAIL', timestamp: 1000, password: 'secret', token: 'abc' }], expected: { type: 'LOGIN', userId: 'u1', outcome: 'FAIL', timestamp: 1000 } },
          { label: 'ใช้ตัวตนแบบไม่ระบุชื่อ', args: [{ type: 'ACCESS', outcome: 'DENY', timestamp: 2000 }], expected: { type: 'ACCESS', userId: 'anonymous', outcome: 'DENY', timestamp: 2000 } },
        ],
      },
    ],
  },
]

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
