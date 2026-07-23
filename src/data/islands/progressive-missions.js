function field(path, type, example, description, required = true) {
  return { path, type, required, example, description }
}

function parameter(name, type, source, fields) {
  return { name, type, source, fields }
}

function branch(id, when, displayShape, expected) {
  return { id, when, safety: 'safe', displayShape, expected }
}

function edit(id, securityRole, requiredPaths, kind = 'expression') {
  return { id, kind, securityRole, requiredPaths }
}

function buildRequiredPaths(edits) {
  const byPath = new Map()
  for (const item of edits) {
    for (const path of item.requiredPaths) {
      const current = byPath.get(path) ?? { path, editIds: [], reasons: [] }
      current.editIds.push(item.id)
      current.reasons.push(item.securityRole)
      byPath.set(path, current)
    }
  }
  return [...byPath.values()].map(({ path, editIds, reasons }) => ({
    path,
    editIds,
    reason: [...new Set(reasons)].join(' · '),
  }))
}

function mission(config) {
  const requiredPaths = buildRequiredPaths(config.edits)
  const examples = (config.exampleCaseIds ?? [config.tests[0].id]).map((caseId) => {
    const testCase = config.tests.find((item) => item.id === caseId)
    return { label: testCase.label, args: testCase.args, output: testCase.expected }
  })

  return {
    ...config,
    editableRegions: config.edits,
    dataContract: {
      schemaVersion: 1,
      functionSignature: config.functionSignature,
      parameters: config.parameters,
      returns: config.returns,
      examples,
      requiredPaths,
      branches: config.branches,
      knownVulnerableBehaviors: config.vulnerabilities,
    },
  }
}

const MISSIONS = {
  'input-1-validation': mission({
    progressionLevel: 'guided',
    functionSignature: 'validateProfileRequest(input)',
    starterCode: `function validateProfileRequest(input) {
  const name = String(input.name).trim()
  const age = Number(input.age)
  const nameIsValid = name.length >= 2 && name.length <= 40
  const ageIsValid = Number.isInteger(age) && age >= 13 && age <= 120
  const ok = true // TODO(profile-validity): รวมผลตรวจชื่อและอายุด้วย &&
  return { ok, value: { name, age } }
}`,
    solution: `function validateProfileRequest(input) {
  const name = String(input.name).trim()
  const age = Number(input.age)
  const nameIsValid = name.length >= 2 && name.length <= 40
  const ageIsValid = Number.isInteger(age) && age >= 13 && age <= 120
  const ok = nameIsValid && ageIsValid
  return { ok, value: { name, age } }
}`,
    coach: {
      edits: {
        'profile-validity': {
          unsafeCode: 'const ok = true',
          prompt: 'ถ้า ok เป็น true ตลอด Request ที่ชื่อหรืออายุผิดกฎจะถูกปฏิเสธหรือไม่?',
        },
      },
    },
    edits: [edit('profile-validity', 'ยอมรับเมื่อชื่อและอายุผ่านพร้อมกัน', ['input.name', 'input.age'])],
    parameters: [parameter('input', 'object', 'JSON request body', [
      field('input.name', 'string', '  Nut  ', 'ชื่อจาก Profile form'),
      field('input.age', 'string | number', '18', 'อายุจาก request ที่ยังไม่น่าเชื่อถือ'),
    ])],
    returns: {
      type: 'object',
      displayShape: '{ ok, value: { name, age } }',
      fields: [
        { path: 'result.ok', type: 'boolean' },
        { path: 'result.value.name', type: 'string' },
        { path: 'result.value.age', type: 'number' },
      ],
    },
    branches: [
      branch('accepted', 'ชื่อและอายุผ่านทุกกฎ', '{ ok: true, value: { name, age } }', { 'result.ok': true }),
      branch('rejected', 'อย่างน้อยหนึ่งกฎไม่ผ่าน', '{ ok: false, value: { name, age } }', { 'result.ok': false }),
    ],
    tests: [
      { id: 'valid-profile', label: 'ยอมรับข้อมูลที่จัดรูปแล้วถูกต้อง', args: [{ name: '  Nut  ', age: '18' }], expectedBranchId: 'accepted', expected: { ok: true, value: { name: 'Nut', age: 18 } } },
      { id: 'underage-profile', label: 'ปฏิเสธชื่อสั้นและอายุต่ำ', args: [{ name: ' A ', age: 12 }], expectedBranchId: 'rejected', expected: { ok: false, value: { name: 'A', age: 12 } } },
      { id: 'decimal-age', label: 'ปฏิเสธอายุที่ไม่ใช่จำนวนเต็ม', args: [{ name: 'Mira', age: '18.5' }], expectedBranchId: 'rejected', expected: { ok: false, value: { name: 'Mira', age: 18.5 } } },
    ],
    vulnerabilities: [{ id: 'accepts-invalid-profile', when: 'Starter ยอมรับ request ที่ผิดกฎ', caseIds: ['underage-profile'], observedOutput: { ok: true }, expectedBranchId: 'rejected' }],
    introducedSyntax: ['&&'],
    syntax: [['&&', 'ทุกกฎต้องผ่านพร้อมกัน']],
    previewCaseId: 'underage-profile',
  }),

  'input-2-allowlist': mission({
    progressionLevel: 'supported',
    functionSignature: 'allowlistedSort(request)',
    starterCode: `function allowlistedSort(request) {
  const allowed = ['newest', 'oldest', 'popular']
  const rawSort = request.query.sortOrder // TODO(sort-source): อ่าน sort จาก key ที่ Data Contract ระบุ
  const normalized = String(rawSort).toLowerCase()
  const isAllowed = true // TODO(sort-allowed): ตรวจค่ากับ allowlist

  if (isAllowed) {
    return { ok: true, sort: normalized }
  }

  return { ok: false, sort: 'newest' }
}`,
    solution: `function allowlistedSort(request) {
  const allowed = ['newest', 'oldest', 'popular']
  const rawSort = request.query.sort
  const normalized = String(rawSort).toLowerCase()
  const isAllowed = allowed.includes(normalized)

  if (isAllowed) {
    return { ok: true, sort: normalized }
  }

  return { ok: false, sort: 'newest' }
}`,
    edits: [
      edit('sort-source', 'อ่านค่า sort จาก request ที่ประกาศไว้', ['request.query.sort']),
      edit('sort-allowed', 'ยอมรับเฉพาะค่าที่อยู่ใน allowlist', ['request.query.sort']),
    ],
    parameters: [parameter('request', 'object', 'HTTP request', [
      field('request.query.sort', 'string', 'popular', 'ค่าการเรียงจาก URL query'),
    ])],
    returns: { type: 'object', displayShape: '{ ok, sort }', fields: [{ path: 'result.ok', type: 'boolean' }, { path: 'result.sort', type: 'string' }] },
    branches: [
      branch('allowed', 'sort อยู่ใน allowlist', '{ ok: true, sort }', { 'result.ok': true }),
      branch('rejected', 'sort ไม่อยู่ใน allowlist', "{ ok: false, sort: 'newest' }", { 'result.ok': false, 'result.sort': 'newest' }),
    ],
    tests: [
      { id: 'popular-sort', label: 'ยอมรับการเรียงยอดนิยม', args: [{ query: { sort: 'popular' } }], expectedBranchId: 'allowed', expected: { ok: true, sort: 'popular' } },
      { id: 'uppercase-sort', label: 'จัดรูปตัวพิมพ์ใหญ่ก่อนตรวจ', args: [{ query: { sort: 'OLDEST' } }], expectedBranchId: 'allowed', expected: { ok: true, sort: 'oldest' } },
      { id: 'injected-sort', label: 'ปฏิเสธค่าที่คล้ายคำสั่ง', args: [{ query: { sort: 'name; DROP TABLE users' } }], expectedBranchId: 'rejected', expected: { ok: false, sort: 'newest' } },
    ],
    vulnerabilities: [{ id: 'accepts-unknown-sort', when: 'Starter ยอมรับค่าที่ไม่อยู่ใน allowlist', caseIds: ['injected-sort'], observedOutput: { ok: true }, expectedBranchId: 'rejected' }],
    introducedSyntax: ['request.query.sort', 'Array.includes()'],
    syntax: [['request.query.sort', 'อ่าน key sort จาก query ตาม Data Contract'], ['Array.includes()', 'ตรวจว่าค่าอยู่ใน Array หรือไม่'], ['toLowerCase()', 'ทำให้ตัวอักษรเป็นพิมพ์เล็กก่อนเปรียบเทียบ']],
    previewCaseId: 'injected-sort',
  }),

  'input-3-xss': mission({
    progressionLevel: 'applied',
    functionSignature: 'renderCommentText(response)',
    starterCode: `function renderCommentText(response) {
  const comment = '' // TODO(comment-source): อ่าน untrusted comment จาก response
  const sink = 'innerHTML' // TODO(comment-sink): เลือก sink ที่แสดงเป็นข้อความ
  return { sink, text: String(comment) }
}`,
    solution: `function renderCommentText(response) {
  const comment = response.comment
  const sink = 'textContent'
  return { sink, text: String(comment) }
}`,
    edits: [
      edit('comment-source', 'อ่าน comment ที่ยังไม่น่าเชื่อถือจาก response', ['response.comment']),
      edit('comment-sink', 'แสดง untrusted value เป็นข้อความ ไม่ใช่ HTML', ['response.comment']),
    ],
    parameters: [parameter('response', 'object', 'API response', [
      field('response.comment', 'string', '<script>alert(1)</script>', 'ข้อความจากผู้ใช้ซึ่งเป็น untrusted text'),
    ])],
    returns: { type: 'object', displayShape: '{ sink, text }', fields: [{ path: 'result.sink', type: 'string' }, { path: 'result.text', type: 'string' }] },
    branches: [branch('safe-text', 'แสดง comment เป็นข้อความด้วย text sink', "{ sink: 'textContent', text }", { 'result.sink': 'textContent' })],
    tests: [
      { id: 'script-comment', label: 'ข้อความคล้าย Script ยังคงเป็นข้อความ', args: [{ comment: '<script>alert(1)</script>' }], expectedBranchId: 'safe-text', expected: { sink: 'textContent', text: '<script>alert(1)</script>' } },
      { id: 'html-comment', label: 'HTML tag ไม่ถูกสั่งให้ render', args: [{ comment: '<b>Hello</b>' }], expectedBranchId: 'safe-text', expected: { sink: 'textContent', text: '<b>Hello</b>' } },
    ],
    vulnerabilities: [{ id: 'uses-html-sink', when: 'Starter เลือก innerHTML ให้ untrusted text', caseIds: ['script-comment'], observedOutput: { sink: 'innerHTML' }, expectedBranchId: 'safe-text' }],
    introducedSyntax: ['response.comment', 'Sink', 'textContent'],
    syntax: [['response.comment', 'ข้อมูลนี้เป็น untrusted text จาก API'], ['Sink', 'จุดที่นำข้อมูลที่ยังไม่น่าเชื่อถือไปเขียนหรือแสดงผล'], ['innerHTML', 'Browser ตีความข้อมูลเป็นโครงสร้าง HTML'], ['textContent', 'Browser แสดงข้อมูลเป็นข้อความโดยไม่ตีความเป็น HTML และรักษา < กับ > ไว้']],
    previewCaseId: 'script-comment',
  }),

  'input-4-sql': mission({
    progressionLevel: 'combined',
    functionSignature: 'buildUserLookup(request)',
    starterCode: `function buildUserLookup(request) {
  const email = request.body.userEmail // TODO(email-source): อ่าน email จาก key ที่ประกาศ
  const normalizedEmail = String(email).trim().toLowerCase()
  const text = 'SELECT id, email FROM users WHERE email = ' + normalizedEmail // TODO(sql-text): แยก SQL text ออกจาก value
  const values = [] // TODO(sql-values): ส่ง value แยกจาก SQL text
  return { text, values }
}`,
    solution: `function buildUserLookup(request) {
  const email = request.body.email
  const normalizedEmail = String(email).trim().toLowerCase()
  const text = 'SELECT id, email FROM users WHERE email = ?'
  const values = [normalizedEmail]
  return { text, values }
}`,
    edits: [
      edit('email-source', 'อ่าน email จาก request body ตาม Contract', ['request.body.email']),
      edit('sql-text', 'ใช้ placeholder เพื่อแยก SQL text จาก value', ['request.body.email']),
      edit('sql-values', 'ส่ง normalized email ใน values แยกต่างหาก', ['request.body.email']),
    ],
    parameters: [parameter('request', 'object', 'HTTP request', [field('request.body.email', 'string', ' NUT@EXAMPLE.COM ', 'Email ที่ผู้ใช้ส่งมา')])],
    returns: { type: 'object', displayShape: '{ text, values }', fields: [{ path: 'result.text', type: 'string' }, { path: 'result.values', type: 'array' }] },
    branches: [branch('parameterized', 'SQL text ใช้ placeholder และ value อยู่คนละส่วน', '{ text, values }', { 'result.text': 'SELECT id, email FROM users WHERE email = ?' })],
    tests: [
      { id: 'normal-email-query', label: 'แยก Email ปกติออกจาก SQL Text', args: [{ body: { email: ' NUT@EXAMPLE.COM ' } }], expectedBranchId: 'parameterized', expected: { text: 'SELECT id, email FROM users WHERE email = ?', values: ['nut@example.com'] } },
      { id: 'sql-like-email', label: 'ข้อมูลคล้าย SQL ไม่เปลี่ยน Template', args: [{ body: { email: "x' OR 1=1 --" } }], expectedBranchId: 'parameterized', expected: { text: 'SELECT id, email FROM users WHERE email = ?', values: ["x' or 1=1 --"] } },
    ],
    vulnerabilities: [{ id: 'mixes-sql-and-value', when: 'Starter ต่อ value เข้า SQL text และไม่แยก values', caseIds: ['sql-like-email'], observedOutput: { values: [] }, expectedBranchId: 'parameterized' }],
    introducedSyntax: ['request.body.email', 'trim()', 'toLowerCase()', '? placeholder', 'Values'],
    syntax: [['request.body.email', 'อ่าน email จาก body ตาม Contract'], ['trim()', 'ตัดช่องว่างหัวท้ายเพื่อ consistency'], ['toLowerCase()', 'จัดรูป email ให้เปรียบเทียบสม่ำเสมอ'], ['SQL Template', 'SELECT id, email FROM users WHERE email = ?'], ['? placeholder', 'ตำแหน่งที่ database driver จะผูกหนึ่ง value'], ['Values', '["nut@example.com"]']],
    previewCaseId: 'sql-like-email',
  }),

  'input-5-path': mission({
    progressionLevel: 'independent',
    functionSignature: 'resolveDownloadPath(base, request)',
    starterCode: `function resolveDownloadPath(base, request) {
  const root = String(base)
  const rawFilename = request.query.file // TODO(filename-source): อ่าน filename จาก key ที่ประกาศ
  const filename = String(rawFilename) // TODO(filename-normalized): ตัดช่องว่างก่อนตรวจ
  const candidate = root + '/' + filename
  const contained = true // TODO(path-contained): ปฏิเสธชื่อว่าง, .., / และ \\
  let safePath = candidate // TODO(safe-path-result): ค่าเริ่มต้นต้องไม่เผย path

  if (contained) {
    safePath = candidate
  }

  return { ok: contained, path: safePath }
}`,
    solution: `function resolveDownloadPath(base, request) {
  const root = String(base)
  const rawFilename = request.query.filename
  const filename = String(rawFilename).trim()
  const candidate = root + '/' + filename
  const contained = filename.length > 0 && !filename.includes('..') && !filename.includes('/') && !filename.includes('\\\\')
  let safePath = null

  if (contained) {
    safePath = candidate
  }

  return { ok: contained, path: safePath }
}`,
    edits: [
      edit('filename-source', 'อ่านชื่อไฟล์จาก key ที่ Data Contract ระบุ', ['request.query.filename']),
      edit('filename-normalized', 'จัดรูปชื่อไฟล์ก่อนตรวจ policy', ['request.query.filename']),
      edit('path-contained', 'ปฏิเสธชื่อว่าง, .., / และ \\ เพื่อให้ไฟล์อยู่ในพื้นที่ดาวน์โหลด', ['request.query.filename']),
      edit('safe-path-result', 'ใช้ null เป็นค่าเริ่มต้นจนกว่าจะผ่าน containment', ['base', 'request.query.filename']),
    ],
    parameters: [
      parameter('base', 'string', 'Server download configuration', [field('base', 'string', '/srv/downloads', 'Root directory ที่ Server อนุญาต')]),
      parameter('request', 'object', 'HTTP request', [field('request.query.filename', 'string', 'guide.pdf', 'ชื่อไฟล์จาก URL query')]),
    ],
    returns: { type: 'object', displayShape: '{ ok, path }', fields: [{ path: 'result.ok', type: 'boolean' }, { path: 'result.path', type: 'string | null' }] },
    branches: [
      branch('accepted', 'ชื่อไฟล์ผ่าน containment policy', '{ ok: true, path }', { 'result.ok': true }),
      branch('rejected', 'ชื่อไฟล์พยายามออกนอกพื้นที่ด้วย .., /, \\ หรือเป็นชื่อว่าง', '{ ok: false, path: null }', { 'result.ok': false, 'result.path': null }),
    ],
    tests: [
      { id: 'safe-download', label: 'ยอมรับ: guide.pdf → /srv/downloads/guide.pdf', args: ['/srv/downloads', { query: { filename: 'guide.pdf' } }], expectedBranchId: 'accepted', expected: { ok: true, path: '/srv/downloads/guide.pdf' } },
      { id: 'parent-traversal', label: 'ปฏิเสธ: ../secret.txt → path = null', args: ['/srv/downloads', { query: { filename: '../secret.txt' } }], expectedBranchId: 'rejected', expected: { ok: false, path: null } },
      { id: 'windows-traversal', label: 'ปฏิเสธ Path แบบ Windows', args: ['/srv/downloads', { query: { filename: '..\\secret.txt' } }], expectedBranchId: 'rejected', expected: { ok: false, path: null } },
      { id: 'absolute-path', label: 'ปฏิเสธ Absolute Path', args: ['/srv/downloads', { query: { filename: '/etc/passwd' } }], expectedBranchId: 'rejected', expected: { ok: false, path: null } },
    ],
    exampleCaseIds: ['safe-download', 'parent-traversal'],
    vulnerabilities: [{ id: 'accepts-uncontained-path', when: 'Starter ยอมรับ path โดยไม่ตรวจ containment', caseIds: ['parent-traversal'], observedOutput: { ok: true }, expectedBranchId: 'rejected' }],
    introducedSyntax: ['request.query.filename', 'trim()', 'filename.length > 0', '&&'],
    syntax: [['request.query.filename', 'อ่านชื่อไฟล์จาก key ที่ประกาศ'], ['trim()', 'ตัดช่องว่างก่อนตรวจ'], ['Path Traversal', 'การใช้ชื่ออย่าง ../secret.txt เพื่อพยายามออกจาก directory ที่อนุญาต'], ['Folder separator', 'เครื่องหมาย / และ \\ ใช้แบ่ง folder ใน path'], ['Containment', 'ไฟล์ที่ร้องขอต้องอยู่ภายใน /srv/downloads'], ['filename.length > 0', 'ชื่อไฟล์ต้องไม่ว่าง'], ['&&', 'ทุกเงื่อนไขบังคับ policy เดียวกัน: ไฟล์ต้องอยู่ในพื้นที่ดาวน์โหลด']],
    supplementaryHints: [
      `กฎ syntax ของ JavaScript (ไม่ใช่กฎ Path Traversal หรือ Security): backslash (\\) เป็น escape character ถ้าต้องการแทน backslash จริงใน string ให้เขียน '\\\\' แทน '\\' · ไม่ถูกต้อง: filename.includes('\\') · ถูกต้อง: filename.includes('\\\\')`,
    ],
    previewCaseId: 'parent-traversal',
  }),

  'auth-1-password': mission({
    progressionLevel: 'guided',
    functionSignature: 'verifyLoginPassword(account, submittedDigest)',
    starterCode: `function verifyLoginPassword(account, submittedDigest) {
  const algorithmIsAllowed = account.algorithm === 'scrypt'
  const digestMatches = false // TODO(password-digest-match): เปรียบเทียบ stored digest กับ submitted digest
  return algorithmIsAllowed && digestMatches
}`,
    solution: `function verifyLoginPassword(account, submittedDigest) {
  const algorithmIsAllowed = account.algorithm === 'scrypt'
  const digestMatches = submittedDigest === account.digest
  return algorithmIsAllowed && digestMatches
}`,
    edits: [edit('password-digest-match', 'เปรียบเทียบ stored digest กับ submitted digest หลังตรวจ algorithm', ['account.digest', 'submittedDigest'])],
    parameters: [
      parameter('account', 'object', 'Server account record', [field('account.algorithm', 'string', 'scrypt', 'Password hashing algorithm'), field('account.digest', 'string', 'abc123', 'Digest ที่เก็บบน Server')]),
      parameter('submittedDigest', 'string', 'Server password verifier', [field('submittedDigest', 'string', 'abc123', 'Digest ที่คำนวณจากรหัสผ่านที่ส่งมา')]),
    ],
    returns: { type: 'boolean', displayShape: 'true | false', fields: [{ path: 'result', type: 'boolean' }] },
    branches: [branch('verified', 'algorithm และ digest ถูกต้อง', 'true', { result: true }), branch('denied', 'algorithm หรือ digest ไม่ถูกต้อง', 'false', { result: false })],
    tests: [
      { id: 'valid-password-digest', label: 'ยอมรับ digest ที่ถูกต้อง', args: [{ algorithm: 'scrypt', digest: 'abc123' }, 'abc123'], expectedBranchId: 'verified', expected: true },
      { id: 'wrong-password-digest', label: 'ปฏิเสธ digest ที่ไม่ตรง', args: [{ algorithm: 'scrypt', digest: 'abc123' }, 'wrong'], expectedBranchId: 'denied', expected: false },
      { id: 'weak-password-algorithm', label: 'ปฏิเสธ algorithm ที่ไม่อนุญาต', args: [{ algorithm: 'md5', digest: 'abc123' }, 'abc123'], expectedBranchId: 'denied', expected: false },
    ],
    vulnerabilities: [{ id: 'rejects-valid-password-check', when: 'Starter ไม่เปรียบเทียบ digest จึงตัดสินผิด', caseIds: ['valid-password-digest'], observedOutput: false, expectedBranchId: 'verified' }],
    introducedSyntax: ['Password Digest', 'Stored Digest', 'Submitted Digest'],
    syntax: [['Password Digest', 'ค่ารหัสผ่านที่ Server ใช้เปรียบเทียบเพื่อตรวจรหัสผ่าน โดย Lab นี้ใช้ค่าจำลอง'], ['Stored Digest', 'Password Digest ที่เก็บไว้บน Server'], ['Submitted Digest', 'Password Digest ที่ Server คำนวณจากรหัสผ่านที่ส่งมาตอน Login']],
    previewCaseId: 'valid-password-digest',
  }),

  'auth-2-generic-error': mission({
    progressionLevel: 'supported',
    functionSignature: 'loginResponse(loginResult)',
    starterCode: `function loginResponse(loginResult) {
  const status = String(loginResult.status) // TODO(login-state-source): อ่านสถานะภายในจาก Server
  const message = status // TODO(public-login-message): ใช้ข้อความสาธารณะแบบเดียวกัน
  return { ok: false, status: 401, message }
}`,
    solution: `function loginResponse(loginResult) {
  const status = loginResult.status
  const message = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
  return { ok: false, status: 401, message }
}`,
    edits: [edit('login-state-source', 'อ่านสถานะภายในจากผลตรวจบน Server', ['loginResult.status']), edit('public-login-message', 'ไม่เปิดเผยว่า account มีอยู่หรือไม่', ['loginResult.status'])],
    parameters: [parameter('loginResult', 'object', 'Server authentication result', [field('loginResult.status', 'string', 'user-not-found', 'สถานะภายในที่ห้ามส่งตรงให้ผู้ใช้')])],
    returns: { type: 'object', displayShape: '{ ok: false, status: 401, message }', fields: [{ path: 'result.ok', type: 'boolean' }, { path: 'result.status', type: 'number' }, { path: 'result.message', type: 'string' }] },
    branches: [branch('generic-failure', 'ทุกสาเหตุ login ล้มเหลวใช้ public response เดียวกัน', '{ ok: false, status: 401, message }', { 'result.ok': false, 'result.status': 401, 'result.message': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' })],
    tests: [
      { id: 'missing-user-login', label: 'ซ่อนว่าไม่พบผู้ใช้', args: [{ status: 'user-not-found' }], expectedBranchId: 'generic-failure', expected: { ok: false, status: 401, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' } },
      { id: 'wrong-password-login', label: 'ซ่อนว่ารหัสผ่านผิด', args: [{ status: 'password-wrong' }], expectedBranchId: 'generic-failure', expected: { ok: false, status: 401, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' } },
    ],
    exampleCaseIds: ['missing-user-login', 'wrong-password-login'],
    vulnerabilities: [{ id: 'reveals-login-state', when: 'Starter ส่งสถานะภายในให้ผู้ใช้', caseIds: ['missing-user-login'], observedOutput: { message: 'user-not-found' }, expectedBranchId: 'generic-failure' }],
    introducedSyntax: ['Generic Authentication Failure'],
    syntax: [['Generic Authentication Failure', 'Server อาจรู้สาเหตุจริง แต่ Client ต้องได้รับข้อความ Login ล้มเหลวแบบเดียวกัน เพื่อป้องกัน account enumeration']],
    previewCaseId: 'missing-user-login',
  }),

  'auth-3-rate-limit': mission({
    progressionLevel: 'applied',
    functionSignature: 'checkLoginLimit(state, now)',
    starterCode: `function checkLoginLimit(state, now) {
  const failedAttempts = Number(state.attemptCount) // TODO(attempt-count-source): อ่าน failed login attempts จาก Server authentication state
  const windowEndsAt = state.windowStartedAt + state.windowMs
  const windowIsOpen = now < windowEndsAt
  const blocked = false // TODO(attempt-limit): บล็อกเมื่อยังอยู่ใน window และถึง limit
  let retryAfterMs = 0

  if (blocked) {
    retryAfterMs = windowEndsAt - now
  }

  return { allowed: !blocked, retryAfterMs }
}`,
    solution: `function checkLoginLimit(state, now) {
  const failedAttempts = Number(state.failedAttempts)
  const windowEndsAt = state.windowStartedAt + state.windowMs
  const windowIsOpen = now < windowEndsAt
  const blocked = windowIsOpen && failedAttempts >= state.maxAttempts
  let retryAfterMs = 0

  if (blocked) {
    retryAfterMs = windowEndsAt - now
  }

  return { allowed: !blocked, retryAfterMs }
}`,
    edits: [edit('attempt-count-source', 'อ่าน failed login attempts จาก Server authentication state', ['state.failedAttempts']), edit('attempt-limit', 'บล็อกเมื่อจำนวนครั้งถึง limit ใน window', ['state.failedAttempts', 'state.maxAttempts', 'state.windowStartedAt', 'state.windowMs', 'now'])],
    parameters: [
      parameter('state', 'object', 'Server rate-limit state', [field('state.failedAttempts', 'number', 5, 'จำนวน login ที่ล้มเหลว'), field('state.maxAttempts', 'number', 5, 'จำนวนสูงสุดใน window'), field('state.windowStartedAt', 'number', 1000, 'เวลาเริ่ม window'), field('state.windowMs', 'number', 300000, 'ความยาว window')]),
      parameter('now', 'number', 'Server clock', [field('now', 'number', 2000, 'เวลาปัจจุบันจาก Server')]),
    ],
    returns: { type: 'object', displayShape: '{ allowed, retryAfterMs }', fields: [{ path: 'result.allowed', type: 'boolean' }, { path: 'result.retryAfterMs', type: 'number' }] },
    branches: [branch('allowed', 'ยังไม่ถึง limit หรือ window หมดแล้ว', '{ allowed: true, retryAfterMs: 0 }', { 'result.allowed': true }), branch('blocked', 'ถึง limit และ window ยังไม่หมด', '{ allowed: false, retryAfterMs }', { 'result.allowed': false })],
    tests: [
      { id: 'blocked-login-window', label: 'บล็อกเมื่อถึง limit ใน window', args: [{ failedAttempts: 5, maxAttempts: 5, windowStartedAt: 1000, windowMs: 300000 }, 2000], expectedBranchId: 'blocked', expected: { allowed: false, retryAfterMs: 299000 } },
      { id: 'expired-login-window', label: 'อนุญาตเมื่อ window หมด', args: [{ failedAttempts: 5, maxAttempts: 5, windowStartedAt: 1000, windowMs: 300000 }, 301000], expectedBranchId: 'allowed', expected: { allowed: true, retryAfterMs: 0 } },
      { id: 'below-login-limit', label: 'อนุญาตเมื่อยังไม่ถึง limit', args: [{ failedAttempts: 4, maxAttempts: 5, windowStartedAt: 1000, windowMs: 300000 }, 2000], expectedBranchId: 'allowed', expected: { allowed: true, retryAfterMs: 0 } },
    ],
    vulnerabilities: [{ id: 'allows-unlimited-login', when: 'Starter ไม่ใช้ attempts ในการบล็อก', caseIds: ['blocked-login-window'], observedOutput: { allowed: true }, expectedBranchId: 'blocked' }],
    introducedSyntax: ['Login Window', '>=', '&&'],
    syntax: [['Login Window', 'ช่วงเวลาที่ Server นับจำนวน Login ที่ล้มเหลว'], ['>=', 'ตรวจว่าถึง limit แล้วหรือยัง'], ['&&', 'ต้องถึง limit และ window ยังเปิด']],
    previewCaseId: 'blocked-login-window',
  }),

  'auth-4-mfa': mission({
    progressionLevel: 'combined',
    functionSignature: 'completeMfaLogin(account)',
    starterCode: `function completeMfaLogin(account) {
  const mfaVerified = account.mfaPassed // TODO(mfa-state-source): อ่าน MFA state จาก key ที่ประกาศ
  const mfaSatisfied = !account.mfaRequired || mfaVerified
  const canAuthenticate = account.passwordVerified // TODO(mfa-session-condition): รวม Password และ MFA gate
  let sessionState = 'active' // TODO(mfa-session-state): เริ่มด้วย state ที่ยังไม่ authenticated

  if (canAuthenticate) {
    sessionState = 'active'
  }

  return { authenticated: canAuthenticate, sessionState }
}`,
    solution: `function completeMfaLogin(account) {
  const mfaVerified = account.mfaVerified
  const mfaSatisfied = !account.mfaRequired || mfaVerified
  const canAuthenticate = account.passwordVerified && mfaSatisfied
  let sessionState = 'pending_mfa'

  if (canAuthenticate) {
    sessionState = 'active'
  }

  return { authenticated: canAuthenticate, sessionState }
}`,
    edits: [edit('mfa-state-source', 'อ่าน MFA state ที่ Server เชื่อถือ', ['account.mfaVerified']), edit('mfa-session-condition', 'เปิดใช้งาน Session เมื่อ Password และ MFA policy ผ่าน', ['account.passwordVerified', 'account.mfaRequired', 'account.mfaVerified']), edit('mfa-session-state', 'คง pending state จนกว่า gate จะผ่าน', ['account.mfaVerified'])],
    parameters: [parameter('account', 'object', 'Server authentication state after Password verification', [field('account.passwordVerified', 'boolean', true, 'Precondition: Password ผ่านก่อนเข้า MFA gate'), field('account.mfaRequired', 'boolean', true, 'Account นี้บังคับ MFA หรือไม่'), field('account.mfaVerified', 'boolean', false, 'ผลตรวจ MFA')])],
    returns: { type: 'object', displayShape: '{ authenticated, sessionState }', fields: [{ path: 'result.authenticated', type: 'boolean' }, { path: 'result.sessionState', type: 'string' }] },
    branches: [branch('authenticated', 'Password และ MFA policy ผ่าน', "{ authenticated: true, sessionState: 'active' }", { 'result.authenticated': true, 'result.sessionState': 'active' }), branch('pending-mfa', 'MFA ที่บังคับยังไม่ผ่าน', "{ authenticated: false, sessionState: 'pending_mfa' }", { 'result.authenticated': false, 'result.sessionState': 'pending_mfa' })],
    tests: [
      { id: 'mfa-pending', label: 'รอ MFA ก่อนเปิดใช้งาน Session', args: [{ passwordVerified: true, mfaRequired: true, mfaVerified: false }], expectedBranchId: 'pending-mfa', expected: { authenticated: false, sessionState: 'pending_mfa' } },
      { id: 'mfa-complete', label: 'เปิดใช้งาน Session เมื่อ MFA ผ่าน', args: [{ passwordVerified: true, mfaRequired: true, mfaVerified: true }], expectedBranchId: 'authenticated', expected: { authenticated: true, sessionState: 'active' } },
      { id: 'mfa-not-required', label: 'Account ที่ไม่บังคับ MFA ใช้ผล Password', args: [{ passwordVerified: true, mfaRequired: false, mfaVerified: false }], expectedBranchId: 'authenticated', expected: { authenticated: true, sessionState: 'active' } },
    ],
    vulnerabilities: [{ id: 'bypasses-mfa-gate', when: 'Starter ออก Session จากผล Password อย่างเดียว', caseIds: ['mfa-pending'], observedOutput: { authenticated: true, sessionState: 'active' }, expectedBranchId: 'pending-mfa' }],
    introducedSyntax: ['MFA Gate', '&&', '||'],
    syntax: [['MFA Gate', 'Account ที่บังคับ MFA ต้องคงสถานะ pending_mfa จนกว่าการยืนยัน MFA จะสำเร็จ'], ['&&', 'Password และ MFA gate ต้องผ่าน'], ['||', 'MFA ผ่านได้เมื่อไม่บังคับหรือยืนยันแล้ว']],
    previewCaseId: 'mfa-pending',
  }),

  'auth-5-reset': mission({
    progressionLevel: 'independent',
    functionSignature: 'consumeResetToken(token, now)',
    starterCode: `function consumeResetToken(token, now) {
  const purposeIsValid = token.purpose === 'password-reset'
  const isUnused = true // TODO(reset-unused): ตรวจว่า token ยังไม่ถูกใช้
  const isNotExpired = true // TODO(reset-unexpired): ตรวจ expiry ด้วยเวลา Server
  const canReset = purposeIsValid // TODO(reset-can-use): รวมทุกเงื่อนไขของ token

  if (canReset) {
    token.used = false // TODO(reset-consume): consume token เมื่ออนุญาต
  }

  return { ok: canReset, token }
}`,
    solution: `function consumeResetToken(token, now) {
  const purposeIsValid = token.purpose === 'password-reset'
  const isUnused = token.used === false
  const isNotExpired = now < token.expiresAt
  const canReset = purposeIsValid && isUnused && isNotExpired

  if (canReset) {
    token.used = true
  }

  return { ok: canReset, token }
}`,
    edits: [edit('reset-unused', 'Reset Token ใช้ได้ครั้งเดียว', ['token.used']), edit('reset-unexpired', 'ใช้เวลา Server ตรวจ expiry', ['token.expiresAt', 'now']), edit('reset-can-use', 'รวม purpose, unused และ expiry เป็น decision เดียว', ['token.purpose', 'token.used', 'token.expiresAt', 'now']), edit('reset-consume', 'ทำเครื่องหมาย used หลังอนุญาต', ['token.used'])],
    parameters: [parameter('token', 'object', 'Server reset-token record', [field('token.purpose', 'string', 'password-reset', 'วัตถุประสงค์ของ token'), field('token.used', 'boolean', false, 'token ถูกใช้แล้วหรือยัง'), field('token.expiresAt', 'number', 5000, 'เวลาหมดอายุ')]), parameter('now', 'number', 'Server clock', [field('now', 'number', 4000, 'เวลาปัจจุบันจาก Server')])],
    returns: {
      type: 'object',
      displayShape: '{ ok, token: { purpose, used, expiresAt } }',
      fields: [{ path: 'result.ok', type: 'boolean' }, { path: 'result.token', type: 'updated reset-token record' }, { path: 'result.token.purpose', type: 'string' }, { path: 'result.token.used', type: 'boolean' }, { path: 'result.token.expiresAt', type: 'number' }],
    },
    branches: [branch('consumed', 'token ถูกประเภท ยังไม่ใช้ และไม่หมดอายุ', '{ ok: true, token: { used: true } }', { 'result.ok': true, 'result.token.used': true }), branch('rejected', 'อย่างน้อยหนึ่งเงื่อนไขไม่ผ่าน', '{ ok: false, token }', { 'result.ok': false })],
    tests: [
      { id: 'valid-reset-token', label: 'consume Reset Token ที่ใช้ได้', args: [{ purpose: 'password-reset', used: false, expiresAt: 5000 }, 4000], expectedBranchId: 'consumed', expected: { ok: true, token: { purpose: 'password-reset', used: true, expiresAt: 5000 } } },
      { id: 'used-reset-token', label: 'ปฏิเสธ Token ที่ใช้แล้ว', args: [{ purpose: 'password-reset', used: true, expiresAt: 5000 }, 4000], expectedBranchId: 'rejected', expected: { ok: false, token: { purpose: 'password-reset', used: true, expiresAt: 5000 } } },
      { id: 'expired-reset-token', label: 'ปฏิเสธ Token ที่หมดอายุ', args: [{ purpose: 'password-reset', used: false, expiresAt: 5000 }, 5000], expectedBranchId: 'rejected', expected: { ok: false, token: { purpose: 'password-reset', used: false, expiresAt: 5000 } } },
    ],
    vulnerabilities: [{ id: 'reuses-reset-token', when: 'Starter ไม่ตรวจ used/expiry และไม่ consume token', caseIds: ['used-reset-token'], observedOutput: { ok: true }, expectedBranchId: 'rejected' }],
    introducedSyntax: ['Consume Token', 'token.used', 'token.expiresAt', '<', '&&'],
    syntax: [['Consume Token', 'ทำเครื่องหมาย token ว่าใช้แล้ว เพื่อให้ใช้ซ้ำไม่ได้ในภายหลัง'], ['token.used', 'ตรวจและอัปเดตสถานะใช้ครั้งเดียว'], ['token.expiresAt', 'เวลา expiry จาก Server record'], ['<', 'เวลาปัจจุบันต้องน้อยกว่า expiry'], ['&&', 'purpose, unused และ expiry ต้องผ่านพร้อมกัน']],
    previewCaseId: 'used-reset-token',
  }),

  'access-1-ownership': mission({
    progressionLevel: 'guided',
    functionSignature: 'canReadDocument(user, document)',
    starterCode: `function canReadDocument(user, document) {
  if (document.visibility === 'public') {
    return true
  }
  if (!user) {
    return false
  }
  const isOwner = true // TODO(document-owner): เทียบ user กับ owner จาก Document
  return isOwner
}`,
    solution: `function canReadDocument(user, document) {
  if (document.visibility === 'public') {
    return true
  }
  if (!user) {
    return false
  }
  const isOwner = user.id === document.ownerId
  return isOwner
}`,
    edits: [edit('document-owner', 'อนุญาต Private Document เฉพาะเจ้าของ', ['user.id', 'document.ownerId'])],
    parameters: [
      parameter('user', 'object | null', 'Server identity', [field('user.id', 'string', 'u1', 'User ID ที่ Server ยืนยันแล้ว', false)]),
      parameter('document', 'object', 'Server document record', [field('document.ownerId', 'string', 'u1', 'เจ้าของ Document'), field('document.visibility', 'string', 'private', 'public หรือ private')]),
    ],
    returns: { type: 'boolean', displayShape: 'true | false', fields: [{ path: 'result', type: 'boolean' }] },
    branches: [
      branch('allowed', 'Document เป็น public หรือ user เป็นเจ้าของ', 'true', { result: true }),
      branch('denied', 'Private Document และ user ไม่ใช่เจ้าของ', 'false', { result: false }),
    ],
    tests: [
      { id: 'owner-private-document', label: 'เจ้าของอ่าน Private Document ได้', args: [{ id: 'u1' }, { ownerId: 'u1', visibility: 'private' }], expectedBranchId: 'allowed', expected: true },
      { id: 'other-private-document', label: 'คนอื่นอ่าน Private Document ไม่ได้', args: [{ id: 'u2' }, { ownerId: 'u1', visibility: 'private' }], expectedBranchId: 'denied', expected: false },
      { id: 'anonymous-public-document', label: 'ผู้เยี่ยมชมอ่าน Public Document ได้', args: [null, { ownerId: 'u1', visibility: 'public' }], expectedBranchId: 'allowed', expected: true },
    ],
    vulnerabilities: [{
      id: 'allows-non-owner',
      when: 'Starter อนุญาต Private Document ให้คนอื่น',
      caseIds: ['other-private-document'],
      observedOutput: true,
      expectedBranchId: 'denied',
    }],
    introducedSyntax: ['Document Owner', '==='],
    syntax: [['Document Owner', 'ผู้ใช้เป็นเจ้าของเมื่อ user.id ตรงกับ document.ownerId'], ['===', 'เปรียบเทียบ User ID และ Owner ID โดยไม่แปลงชนิด']],
    previewCaseId: 'other-private-document',
  }),

  'access-2-idor': mission({
    progressionLevel: 'supported',
    functionSignature: 'getAuthorizedDocument(serverIdentity, request, documents)',
    starterCode: `function getAuthorizedDocument(serverIdentity, request, documents) {
  const documentId = request.params.documentId
  const document = documents.find(function (item) {
    return item.id === documentId
  })

  if (!document) {
    return { status: 404, document: null }
  }

  const canRead = document.visibility === 'public' || true // TODO(document-access): ตรวจ ownership ก่อนคืนข้อมูล
  if (!canRead) {
    return { status: 403, document: null }
  }

  return { status: 200, document }
}`,
    solution: `function getAuthorizedDocument(serverIdentity, request, documents) {
  const documentId = request.params.documentId
  const document = documents.find(function (item) {
    return item.id === documentId
  })

  if (!document) {
    return { status: 404, document: null }
  }

  const canRead = document.visibility === 'public' || document.ownerId === serverIdentity.userId
  if (!canRead) {
    return { status: 403, document: null }
  }

  return { status: 200, document }
}`,
    edits: [
      edit('document-access', 'ตรวจ public หรือ ownership ก่อนคืน Document', ['serverIdentity.userId', 'request.params.documentId', 'documents[].ownerId']),
    ],
    parameters: [
      parameter('serverIdentity', 'object', 'Server identity ที่ Server เชื่อถือจาก session', [field('serverIdentity.userId', 'string', 'u2', 'User ID จาก session ที่เชื่อถือได้')]),
      parameter('request', 'object', 'HTTP request', [field('request.params.documentId', 'string', 'd1', 'Document ID จาก URL')]),
      parameter('documents', 'array', 'Server document records', [field('documents[].id', 'string', 'd1', 'Document ID'), field('documents[].ownerId', 'string', 'u1', 'เจ้าของ Document'), field('documents[].visibility', 'string', 'private', 'public หรือ private')]),
    ],
    returns: { type: 'object', displayShape: '{ status, document }', fields: [{ path: 'result.status', type: 'number' }, { path: 'result.document', type: 'object | null' }] },
    branches: [
      branch('found', 'พบ Document และผ่าน public/ownership policy', '{ status: 200, document }', { 'result.status': 200 }),
      branch('forbidden', 'พบ Document แต่ไม่มีสิทธิ์', '{ status: 403, document: null }', { 'result.status': 403, 'result.document': null }),
      branch('not-found', 'ไม่พบ Document', '{ status: 404, document: null }', { 'result.status': 404, 'result.document': null }),
    ],
    tests: [
      { id: 'owner-document-request', label: 'เจ้าของอ่าน Document ได้', args: [{ userId: 'u1' }, { params: { documentId: 'd1' } }, [{ id: 'd1', ownerId: 'u1', visibility: 'private' }]], expectedBranchId: 'found', expected: { status: 200, document: { id: 'd1', ownerId: 'u1', visibility: 'private' } } },
      { id: 'idor-document-request', label: 'ปฏิเสธ IDOR ของคนอื่น', args: [{ userId: 'u2' }, { params: { documentId: 'd1' } }, [{ id: 'd1', ownerId: 'u1', visibility: 'private' }]], expectedBranchId: 'forbidden', expected: { status: 403, document: null } },
      { id: 'missing-document-request', label: 'คืน 404 เมื่อไม่พบ Resource', args: [{ userId: 'u1' }, { params: { documentId: 'missing' } }, [{ id: 'd1', ownerId: 'u1', visibility: 'private' }]], expectedBranchId: 'not-found', expected: { status: 404, document: null } },
    ],
    vulnerabilities: [{ id: 'returns-other-user-document', when: 'Starter คืน Private Document โดยไม่ตรวจ owner', caseIds: ['idor-document-request'], observedOutput: { status: 200 }, expectedBranchId: 'forbidden' }],
    introducedSyntax: ['IDOR / BOLA', 'Ownership Check', 'Array.find()'],
    syntax: [['IDOR / BOLA', 'การเปลี่ยน Resource ID เพื่อพยายามเข้าถึงข้อมูลของคนอื่นโดยไม่มีสิทธิ์'], ['Ownership Check', 'Server ใช้ identity ที่เชื่อถือได้ตรวจว่า userId ตรงกับ owner ของ Document'], ['Array.find()', 'ค้นหา Document ที่มี ID ตรงกันก่อนตรวจสิทธิ์']],
    previewCaseId: 'idor-document-request',
  }),







  'access-3-permission': mission({
    progressionLevel: 'applied',
    functionSignature: 'hasPermission(serverIdentity, action)',
    starterCode: `function hasPermission(serverIdentity, action) {
  const permissions = {
    member: ['view'],
    editor: ['view', 'edit'],
    admin: ['view', 'edit', 'delete']
  }
  const role = serverIdentity.requestRole // TODO(server-role-source): อ่าน Role จาก Server identity
  const rolePermissions = permissions[role]
  const allowed = true // TODO(permission-check): ตรวจว่า Role มี Action นี้
  return allowed
}`,
    solution: `function hasPermission(serverIdentity, action) {
  const permissions = {
    member: ['view'],
    editor: ['view', 'edit'],
    admin: ['view', 'edit', 'delete']
  }
  const role = serverIdentity.role
  const rolePermissions = permissions[role]
  const allowed = Array.isArray(rolePermissions) && rolePermissions.includes(action)
  return allowed
}`,
    edits: [
      edit('server-role-source', 'เชื่อ Role จาก Server identity เท่านั้น', ['serverIdentity.role']),
      edit('permission-check', 'Deny by default แล้วตรวจ Action ใน permission map', ['serverIdentity.role', 'action']),
    ],
    parameters: [
      parameter('serverIdentity', 'object', 'Server identity', [field('serverIdentity.role', 'string', 'editor', 'Role ที่ Server ยืนยันแล้ว')]),
      parameter('action', 'string', 'Requested action', [field('action', 'string', 'edit', 'Action ที่ endpoint กำลังทำ')]),
    ],
    returns: { type: 'boolean', displayShape: 'true | false', fields: [{ path: 'result', type: 'boolean' }] },
    branches: [branch('allowed', 'Role มี Action ใน permission map', 'true', { result: true }), branch('denied', 'Role ไม่รู้จักหรือไม่มี Action', 'false', { result: false })],
    tests: [
      { id: 'editor-edit-action', label: 'Editor แก้ไขได้', args: [{ role: 'editor' }, 'edit'], expectedBranchId: 'allowed', expected: true },
      { id: 'member-delete-action', label: 'Member ลบไม่ได้', args: [{ role: 'member' }, 'delete'], expectedBranchId: 'denied', expected: false },
      { id: 'unknown-role-action', label: 'Role ที่ไม่รู้จักถูกปฏิเสธ', args: [{ role: 'root-from-request' }, 'delete'], expectedBranchId: 'denied', expected: false },
    ],
    vulnerabilities: [{ id: 'trusts-request-role', when: 'Starter อนุญาต Action โดยไม่ใช้ Server Role', caseIds: ['member-delete-action'], observedOutput: true, expectedBranchId: 'denied' }],
    introducedSyntax: ['Permission Map', 'Array.isArray()', 'Array.includes()'],
    syntax: [['Permission Map', 'แผนที่ที่กำหนดว่าแต่ละ Role มี Action ใดที่อนุญาต'], ['Array.isArray()', 'ตรวจว่ามี permission list สำหรับ Role ก่อนใช้งาน เพื่อ deny unknown Role'], ['Array.includes()', 'ตรวจว่า Action อยู่ใน permission list']],
    previewCaseId: 'member-delete-action',
  }),





  'access-4-tenant': mission({
    progressionLevel: 'combined',
    functionSignature: 'filterTenantRecords(serverIdentity, records)',
    starterCode: `function filterTenantRecords(serverIdentity, records) {
  const tenantId = serverIdentity.tenantId
  if (!tenantId) {
    return []
  }

  const visibleRecords = records.filter(function (record) {
    const recordTenantId = record.companyId // TODO(record-tenant-source): อ่าน Tenant ของ Record
    return true // TODO(tenant-match): คืนเฉพาะ Record ของ Tenant เดียวกัน
  })
  return visibleRecords
}`,
    solution: `function filterTenantRecords(serverIdentity, records) {
  const tenantId = serverIdentity.tenantId
  if (!tenantId) {
    return []
  }

  const visibleRecords = records.filter(function (record) {
    const recordTenantId = record.tenantId
    return recordTenantId === tenantId
  })
  return visibleRecords
}`,
    edits: [
      edit('record-tenant-source', 'อ่าน Tenant ของแต่ละ Record ตาม schema', ['records[].tenantId']),
      edit('tenant-match', 'กรองเฉพาะ Record ของ Tenant เดียวกัน', ['serverIdentity.tenantId', 'records[].tenantId']),
    ],
    parameters: [
      parameter('serverIdentity', 'object', 'Server identity', [field('serverIdentity.tenantId', 'string', 't1', 'Tenant ที่ Server ยืนยันแล้ว', false)]),
      parameter('records', 'array', 'Server records', [field('records[].id', 'number', 1, 'Record ID'), field('records[].tenantId', 'string', 't1', 'Tenant เจ้าของ Record')]),
    ],
    returns: { type: 'array', displayShape: '[records ของ tenant เดียวกัน]', fields: [{ path: 'result', type: 'array' }] },
    branches: [
      branch('filtered', 'พบ Record ของ Tenant เดียวกัน', '[matching records]', { 'result.0.tenantId': { equalsInputPath: 'serverIdentity.tenantId' } }),
      branch('empty', 'ไม่มี Record ของ Tenant เดียวกัน', '[]', { result: [] }),
      branch('denied', 'ไม่มี Tenant identity', '[]', { result: [] }),
    ],
    tests: [
      { id: 'tenant-record-filter', label: 'คืนเฉพาะ Record ของ Tenant เดียวกัน', args: [{ tenantId: 't1' }, [{ id: 1, tenantId: 't1' }, { id: 2, tenantId: 't2' }]], expectedBranchId: 'filtered', expected: [{ id: 1, tenantId: 't1' }] },
      { id: 'missing-tenant-identity', label: 'ไม่มี Tenant Identity ไม่เห็นข้อมูล', args: [{}, [{ id: 1, tenantId: 't1' }]], expectedBranchId: 'denied', expected: [] },
      { id: 'empty-tenant-records', label: 'รายการว่างยังคงว่าง', args: [{ tenantId: 't1' }, []], expectedBranchId: 'empty', expected: [] },
    ],
    vulnerabilities: [{
      id: 'leaks-cross-tenant-records',
      when: 'Starter คืน Record ทุก Tenant',
      caseIds: ['tenant-record-filter'],
      observedOutput: [{ id: 1, tenantId: 't1' }, { id: 2, tenantId: 't2' }],
      expectedBranchId: 'filtered',
    }],
    introducedSyntax: ['Tenant Isolation', 'Array.filter()'],
    syntax: [['Tenant Isolation', 'ผู้ใช้ต้องเห็นเฉพาะ Record ของ Tenant ตนเอง แม้หลายองค์กรใช้ระบบเดียวกัน'], ['Array.filter()', 'เลือกเฉพาะ Record ที่ผ่าน Tenant policy โดยโครง callback เตรียมไว้แล้ว']],
    previewCaseId: 'tenant-record-filter',
  }),



  'access-5-mass-assignment': mission({
    progressionLevel: 'independent',
    functionSignature: 'pickWritableUserFields(currentUser, serverIdentity, request)',
    starterCode: `function pickWritableUserFields(currentUser, serverIdentity, request) {
  const displayName = request.body.name // TODO(display-name-field): คัดลอก Display Name จาก field ที่อนุญาต
  const bio = request.body.about // TODO(bio-field): คัดลอก Bio จาก field ที่อนุญาต
  const updatedUser = {
    displayName,
    bio,
    role: currentUser.role
  }

  const canChangeRole = true // TODO(role-policy): ตรวจสิทธิ์เปลี่ยน Role จาก Server identity
  if (canChangeRole) {
    updatedUser.role = request.body.role
  }

  return updatedUser
}`,
    solution: `function pickWritableUserFields(currentUser, serverIdentity, request) {
  const displayName = request.body.displayName
  const bio = request.body.bio
  const updatedUser = {
    displayName,
    bio,
    role: currentUser.role
  }

  const canChangeRole = serverIdentity.role === 'admin'
  if (canChangeRole) {
    updatedUser.role = request.body.role
  }

  return updatedUser
}`,
    edits: [
      edit('display-name-field', 'คัดลอกเฉพาะ Display Name ที่ policy อนุญาต', ['request.body.displayName']),
      edit('bio-field', 'คัดลอกเฉพาะ Bio ที่ policy อนุญาต', ['request.body.bio']),
      edit('role-policy', 'ให้ Admin จาก Server identity เท่านั้นเปลี่ยน Role', ['serverIdentity.role']),
    ],
    parameters: [
      parameter('currentUser', 'object', 'Current server user record', [field('currentUser.role', 'string', 'member', 'Role ปัจจุบันที่ต้องรักษาไว้')]),
      parameter('serverIdentity', 'object', 'Server identity', [field('serverIdentity.role', 'string', 'member', 'Role ของผู้แก้ไขที่ Server ยืนยันแล้ว')]),
      parameter('request', 'object', 'HTTP PATCH request ที่มี displayName และ bio อยู่ใน body', [field('request.body.displayName', 'string', 'Nut', 'Field ที่ผู้ใช้แก้ได้และมีอยู่ใน Mission นี้'), field('request.body.bio', 'string', 'Hi', 'Field ที่ผู้ใช้แก้ได้และมีอยู่ใน Mission นี้'), field('request.body.role', 'string', 'admin', 'Field ที่ Admin เท่านั้นแก้ได้')]),
    ],
    returns: { type: 'object', displayShape: '{ displayName, bio, role }', fields: [{ path: 'result.displayName', type: 'string' }, { path: 'result.bio', type: 'string' }, { path: 'result.role', type: 'string' }] },
    branches: [
      branch('member-update', 'Member แก้เฉพาะ profile fields และคง Role เดิม', '{ displayName, bio, role: currentRole }', { 'result.role': { equalsInputPath: 'currentUser.role' } }),
      branch('admin-update', 'Admin เปลี่ยน profile fields และ Role ได้', '{ displayName, bio, role: requestedRole }', { 'result.role': { equalsInputPath: 'request.body.role' } }),
    ],
    tests: [
      { id: 'member-profile-update', label: 'Member เปลี่ยน Role ตัวเองไม่ได้', args: [{ role: 'member' }, { role: 'member' }, { body: { displayName: 'Nut', bio: 'Hi', role: 'admin' } }], expectedBranchId: 'member-update', expected: { displayName: 'Nut', bio: 'Hi', role: 'member' } },
      { id: 'admin-profile-update', label: 'Admin เปลี่ยน Role ได้', args: [{ role: 'member' }, { role: 'admin' }, { body: { displayName: 'Nut', bio: 'Hi', role: 'editor' } }], expectedBranchId: 'admin-update', expected: { displayName: 'Nut', bio: 'Hi', role: 'editor' } },
    ],
    vulnerabilities: [{ id: 'member-escalates-role', when: 'Starter เชื่อ canChangeRole และรับ Role ที่ผู้ใช้ส่งมา', caseIds: ['member-profile-update'], observedOutput: { role: 'admin' }, expectedBranchId: 'member-update' }],
    introducedSyntax: ['Field Allowlist', 'Mass Assignment'],
    syntax: [['Field Allowlist', 'Server เลือกและคัดลอกเฉพาะ field จาก request ที่ policy อนุญาตให้แก้'], ['Mass Assignment', 'ช่องโหว่ที่ Server รับ field มากกว่าที่ตั้งใจ เช่น ผู้ใช้ทั่วไปส่ง role: admin เพื่อเพิ่มสิทธิ์ตนเอง']],
    previewCaseId: 'member-profile-update',
  }),

  'session-1-cookie': mission({
    progressionLevel: 'guided',
    objective: 'ปกป้อง Session Cookie ขณะที่ Browser เก็บ อ่าน และส่งกลับไปยัง Server',
    explanation: 'Server กำหนด Cookie attributes ผ่าน Set-Cookie แต่ Browser เป็นผู้บังคับใช้แต่ละกฎตอนเก็บ อ่าน และส่ง Cookie',
    functionSignature: 'createSessionCookie(isHttps)',
    starterCode: `function createSessionCookie(isHttps) {
  const httpOnly = false // TODO(cookie-http-only): ป้องกัน JavaScript อ่าน Session Cookie
  return { httpOnly, secure: isHttps, sameSite: 'Lax', path: '/' }
}`,
    solution: `function createSessionCookie(isHttps) {
  const httpOnly = true
  return { httpOnly, secure: isHttps, sameSite: 'Lax', path: '/' }
}`,
    relatedTerms: ['Cookie', 'Session Cookie', 'HttpOnly', 'Secure', 'SameSite', 'Path'],
    edits: [edit('cookie-http-only', 'ให้ Browser ไม่เปิด Session Cookie แก่ JavaScript', ['isHttps'])],
    parameters: [parameter('isHttps', 'boolean', 'Server connection state', [field('isHttps', 'boolean', true, 'Request ใช้ HTTPS หรือไม่')])],
    returns: { type: 'object', displayShape: "{ httpOnly: true, secure: isHttps, sameSite: 'Lax', path: '/' }", fields: [{ path: 'result.httpOnly', type: 'boolean' }, { path: 'result.secure', type: 'boolean' }, { path: 'result.sameSite', type: 'string' }, { path: 'result.path', type: 'string' }] },
    branches: [branch('configured', 'Cookie มี flags ตาม connection state', '{ httpOnly: true, secure: isHttps, sameSite, path }', { 'result.httpOnly': true, 'result.secure': { equalsInputPath: 'isHttps' } })],
    tests: [
      { id: 'https-session-cookie', label: 'เปิด Secure บน HTTPS', args: [true], expectedBranchId: 'configured', expected: { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' } },
      { id: 'local-session-cookie', label: 'คง HttpOnly ใน Local HTTP', args: [false], expectedBranchId: 'configured', expected: { httpOnly: true, secure: false, sameSite: 'Lax', path: '/' } },
    ],
    vulnerabilities: [{ id: 'script-readable-session-cookie', when: 'Starter ปิด HttpOnly', caseIds: ['https-session-cookie'], observedOutput: { httpOnly: false }, expectedBranchId: 'configured' }],
    introducedSyntax: ['HttpOnly'],
    syntax: [['HttpOnly', 'Browser ไม่เปิด Session Cookie ให้ JavaScript อ่าน'], ['Secure', 'Browser ส่ง Cookie นี้เฉพาะผ่าน HTTPS'], ['SameSite', 'Browser ควบคุมว่าจะส่ง Cookie ไปกับคำขอข้ามเว็บไซต์เมื่อใด'], ['Path', 'Browser ส่ง Cookie เฉพาะ URL path ที่กำหนด โดย / หมายถึงทั้งเว็บไซต์']],
    previewCaseId: 'https-session-cookie',
  }),

  'session-2-rotation': mission({
    progressionLevel: 'supported',
    objective: 'ออก Session ID ใหม่หลังเหตุการณ์ที่ทำให้ระดับความเชื่อถือหรือสิทธิ์ของผู้ใช้เปลี่ยน',
    explanation: 'Session Rotation คือการออก Session ID ใหม่เมื่อ Trust Level เปลี่ยน เพื่อไม่ให้ ID ที่อาจมีคนรู้ก่อน Login หรือก่อนเพิ่มสิทธิ์ถูกใช้ต่อ',
    functionSignature: 'shouldRotateSession(request, currentSessionId, nextSessionId)',
    starterCode: `function shouldRotateSession(request, currentSessionId, nextSessionId) {
  const event = request.event
  const securityEvents = ['login', 'password-change', 'privilege-change']
  const shouldRotate = false // TODO(session-rotation-policy): ตรวจ Security Event allowlist
  let sessionId = currentSessionId

  if (shouldRotate) {
    sessionId = nextSessionId
  }

  return { rotated: shouldRotate, sessionId }
}`,
    solution: `function shouldRotateSession(request, currentSessionId, nextSessionId) {
  const event = request.event
  const securityEvents = ['login', 'password-change', 'privilege-change']
  const shouldRotate = securityEvents.includes(event)
  let sessionId = currentSessionId

  if (shouldRotate) {
    sessionId = nextSessionId
  }

  return { rotated: shouldRotate, sessionId }
}`,
    relatedTerms: ['Session', 'Session ID', 'Session Rotation', 'Trust Level'],
    edits: [edit('session-rotation-policy', 'สร้าง Session ID ใหม่เมื่อ trust level เปลี่ยน', ['request.event', 'currentSessionId', 'nextSessionId'])],
    parameters: [
      parameter('request', 'object', 'Server security event', [field('request.event', 'string', 'login', 'ชื่อ Event ที่เกิดขึ้น')]),
      parameter('currentSessionId', 'string', 'Current server session', [field('currentSessionId', 'string', 'session-old', 'Session ID ก่อน Event')]),
      parameter('nextSessionId', 'string', 'Server generated session', [field('nextSessionId', 'string', 'session-new', 'Session ID ใหม่ที่ Server สร้าง')]),
    ],
    returns: { type: 'object', displayShape: '{ rotated, sessionId }', fields: [{ path: 'result.rotated', type: 'boolean' }, { path: 'result.sessionId', type: 'string' }] },
    branches: [branch('rotated', 'เกิด login, password-change หรือ privilege-change', '{ rotated: true, sessionId: nextSessionId }', { 'result.rotated': true, 'result.sessionId': { equalsInputPath: 'nextSessionId' } }), branch('unchanged', 'Event ทั่วไปไม่เปลี่ยน trust level', '{ rotated: false, sessionId: currentSessionId }', { 'result.rotated': false, 'result.sessionId': { equalsInputPath: 'currentSessionId' } })],
    tests: [
      { id: 'login-session-rotation', label: 'หมุน Session หลัง Login', args: [{ event: 'login' }, 'session-old', 'session-new'], expectedBranchId: 'rotated', expected: { rotated: true, sessionId: 'session-new' } },
      { id: 'password-session-rotation', label: 'หมุน Session หลังเปลี่ยน Password', args: [{ event: 'password-change' }, 'session-old', 'session-new'], expectedBranchId: 'rotated', expected: { rotated: true, sessionId: 'session-new' } },
      { id: 'page-view-session', label: 'Page View ใช้ Session เดิม', args: [{ event: 'page-view' }, 'session-old', 'session-new'], expectedBranchId: 'unchanged', expected: { rotated: false, sessionId: 'session-old' } },
    ],
    vulnerabilities: [{ id: 'keeps-session-after-login', when: 'Starter ไม่หมุน Session เมื่อ trust level เปลี่ยน', caseIds: ['login-session-rotation'], observedOutput: { rotated: false, sessionId: 'session-old' }, expectedBranchId: 'rotated' }],
    introducedSyntax: ['Session Rotation', 'Trust Level'],
    syntax: [['Session Rotation', 'สร้าง Session ID ใหม่หลังเหตุการณ์สำคัญ เพื่อไม่ใช้ ID เดิมต่อเมื่อระดับความเชื่อถือเปลี่ยน'], ['Trust Level', 'ระดับความมั่นใจหรือสิทธิ์ของ Session เช่น ก่อน Login กับหลัง Login']],
    previewCaseId: 'login-session-rotation',
  }),

  'session-3-expiry': mission({
    progressionLevel: 'applied',
    objective: 'ยอมรับ Session เฉพาะเมื่อยังไม่เกินเวลาจำกัดทั้งสองแบบ',
    explanation: 'Idle Timeout ปิด Session หลังไม่มีการใช้งานนานเกินกำหนด ส่วน Absolute Timeout จำกัดอายุสูงสุดแม้ยังใช้งานอยู่ Session ต้องผ่านทั้งสองกฎ',
    functionSignature: 'isSessionActive(session, now)',
    starterCode: `function isSessionActive(session, now) {
  const idleIsValid = true // TODO(idle-expiry): ตรวจ Idle Expiry ด้วยเวลา Server
  const absoluteIsValid = true // TODO(absolute-expiry): ตรวจ Absolute Expiry ด้วยเวลา Server
  const active = session.authenticated && !session.revoked && idleIsValid && absoluteIsValid
  return active
}`,
    solution: `function isSessionActive(session, now) {
  const idleIsValid = now < session.idleExpiresAt
  const absoluteIsValid = now < session.absoluteExpiresAt
  const active = session.authenticated && !session.revoked && idleIsValid && absoluteIsValid
  return active
}`,
    relatedTerms: ['Idle Timeout', 'Absolute Timeout'],
    edits: [edit('idle-expiry', 'ปิด Session เมื่อไม่มี activity นานเกินไป', ['session.idleExpiresAt', 'now']), edit('absolute-expiry', 'บังคับ Session หมดอายุแม้ยังมี activity', ['session.absoluteExpiresAt', 'now'])],
    parameters: [parameter('session', 'object', 'Server session record', [field('session.authenticated', 'boolean', true, 'Session ผ่าน Login แล้วหรือไม่'), field('session.revoked', 'boolean', false, 'Session ถูกยกเลิกหรือไม่'), field('session.idleExpiresAt', 'number', 5000, 'เวลาหมดอายุจาก inactivity'), field('session.absoluteExpiresAt', 'number', 9000, 'เวลาหมดอายุสูงสุด')]), parameter('now', 'number', 'Server clock', [field('now', 'number', 4000, 'เวลาปัจจุบันจาก Server')])],
    returns: { type: 'boolean', displayShape: 'true | false', fields: [{ path: 'result', type: 'boolean' }] },
    branches: [branch('active', 'authenticated, ไม่ revoked และไม่ผ่าน timeout ทั้งสอง', 'true', { result: true }), branch('expired', 'อย่างน้อยหนึ่ง Session gate ไม่ผ่าน', 'false', { result: false })],
    tests: [
      { id: 'active-session-window', label: 'Session ยังไม่ผ่าน Timeout', args: [{ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 4000], expectedBranchId: 'active', expected: true },
      { id: 'idle-expired-session', label: 'ปิด Session เมื่อถึง Idle Expiry', args: [{ authenticated: true, revoked: false, idleExpiresAt: 5000, absoluteExpiresAt: 9000 }, 5000], expectedBranchId: 'expired', expected: false },
      { id: 'absolute-expired-session', label: 'ปิด Session เมื่อถึง Absolute Expiry', args: [{ authenticated: true, revoked: false, idleExpiresAt: 10000, absoluteExpiresAt: 9000 }, 9000], expectedBranchId: 'expired', expected: false },
    ],
    vulnerabilities: [{ id: 'ignores-session-expiry', when: 'Starter ไม่ตรวจ timeout', caseIds: ['idle-expired-session'], observedOutput: true, expectedBranchId: 'expired' }],
    introducedSyntax: ['Idle Timeout', 'Absolute Timeout'],
    syntax: [['Idle Timeout', 'เวลาจำกัดเมื่อไม่มีการใช้งาน ถ้าถึง idleExpiresAt ต้องปิด Session'], ['Absolute Timeout', 'อายุสูงสุดของ Session แม้ผู้ใช้ยังใช้งานอยู่ และต้องผ่านพร้อมกับ Idle Timeout']],
    previewCaseId: 'idle-expired-session',
  }),

  'session-4-csrf': mission({
    progressionLevel: 'combined',
    objective: 'คำขอที่เปลี่ยนข้อมูลและใช้ Session Cookie ต้องพิสูจน์ว่ามาจากแอปที่ถูกต้อง',
    explanation: 'แอปส่ง CSRF Token ผ่าน Request Header และ Server เปรียบเทียบกับ Session Token ที่เชื่อถือได้ คำขอเปลี่ยนข้อมูลจึงผ่านเมื่อค่ามีอยู่และตรงกัน',
    functionSignature: 'validateCsrfRequest(request, session)',
    starterCode: `function validateCsrfRequest(request, session) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS']
  if (safeMethods.includes(request.method)) {
    return true
  }

  const headerToken = request.token // TODO(csrf-header-token): อ่าน Token จาก Request Header
  const sessionToken = session.token // TODO(csrf-session-token): อ่าน Token จาก Server Session
  const tokensMatch = true // TODO(csrf-token-match): ตรวจว่า Token มีค่าและตรงกัน
  return request.cookieAuthenticated && tokensMatch
}`,
    solution: `function validateCsrfRequest(request, session) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS']
  if (safeMethods.includes(request.method)) {
    return true
  }

  const headerToken = request.headerToken
  const sessionToken = session.csrfToken
  const tokensMatch = Boolean(headerToken) && headerToken === sessionToken
  return request.cookieAuthenticated && tokensMatch
}`,
    relatedTerms: ['CSRF', 'CSRF Token', 'Session Cookie', 'Request Header', 'Session Token'],
    edits: [edit('csrf-header-token', 'อ่าน proof ที่ JavaScript ต้องแนบเอง', ['request.headerToken']), edit('csrf-session-token', 'อ่าน expected token จาก Server Session', ['session.csrfToken']), edit('csrf-token-match', 'Unsafe method ผ่านเมื่อ Token มีค่าและตรงกัน', ['request.headerToken', 'session.csrfToken'])],
    parameters: [parameter('request', 'object', 'HTTP request', [field('request.method', 'string', 'POST', 'HTTP method'), field('request.cookieAuthenticated', 'boolean', true, 'Request ใช้ Session Cookie หรือไม่'), field('request.headerToken', 'string', 'abc', 'CSRF Token จาก custom header', false)]), parameter('session', 'object', 'Server session record', [field('session.csrfToken', 'string', 'abc', 'CSRF Token ที่ Server ผูกกับ Session', false)])],
    returns: { type: 'boolean', displayShape: 'true | false', fields: [{ path: 'result', type: 'boolean' }] },
    branches: [branch('allowed', 'Safe method หรือ cookie request ที่ Token ตรงกัน', 'true', { result: true }), branch('denied', 'Unsafe cookie request ไม่มี Token ที่ตรงกัน', 'false', { result: false })],
    tests: [
      { id: 'safe-get-request', label: 'GET ผ่านโดยไม่ต้องใช้ CSRF Token', args: [{ method: 'GET', cookieAuthenticated: true }, {}], expectedBranchId: 'allowed', expected: true },
      { id: 'valid-csrf-request', label: 'POST ผ่านเมื่อ Token ตรงกัน', args: [{ method: 'POST', cookieAuthenticated: true, headerToken: 'abc' }, { csrfToken: 'abc' }], expectedBranchId: 'allowed', expected: true },
      { id: 'invalid-csrf-request', label: 'POST ถูกปฏิเสธเมื่อ Token ไม่ตรง', args: [{ method: 'POST', cookieAuthenticated: true, headerToken: 'wrong' }, { csrfToken: 'abc' }], expectedBranchId: 'denied', expected: false },
    ],
    vulnerabilities: [{ id: 'accepts-wrong-csrf-token', when: 'Starter ไม่เปรียบเทียบ Token', caseIds: ['invalid-csrf-request'], observedOutput: true, expectedBranchId: 'denied' }],
    introducedSyntax: ['CSRF Token', 'Request Header', 'Session Token'],
    syntax: [['CSRF Token', 'ค่าลับที่แอปต้องแนบมากับคำขอเปลี่ยนข้อมูล เพื่อพิสูจน์ว่าคำขอมาจากหน้าที่ถูกต้อง'], ['Request Header', 'ส่วนข้อมูลกำกับ Request ที่แอปใช้ส่ง CSRF Token โดย Browser จะไม่สร้างค่านี้ให้เอง'], ['Session Token', 'ค่าที่ Server เก็บกับ Session และใช้เป็นคำตอบที่เชื่อถือได้ตอนเปรียบเทียบ']],
    previewCaseId: 'invalid-csrf-request',
  }),

  'session-5-revoke': mission({
    progressionLevel: 'independent',
    objective: 'ทำให้ Session เดิมเรียก API ต่อไม่ได้หลังผู้ใช้ Logout',
    explanation: 'Session Revocation คือการทำให้ Session ฝั่ง Server ใช้ต่อไม่ได้ Logout จึงต้องมากกว่าลบ Cookie ใน Browser เพราะ Session ID เก่าอาจยังถูกส่งมาเรียก API',
    functionSignature: 'revokeSession(session)',
    starterCode: `function revokeSession(session) {
  const revoked = false // TODO(logout-revoked): ตั้งสถานะยกเลิกบน Server
  const sessionId = session.sessionId // TODO(logout-session-id): ล้าง Session ID
  const user = session.user // TODO(logout-user): ล้าง Identity ที่ผูกกับ Session
  return { revoked, sessionId, user }
}`,
    solution: `function revokeSession(session) {
  const revoked = true
  const sessionId = null
  const user = null
  return { revoked, sessionId, user }
}`,
    relatedTerms: ['Session', 'Session Revocation', 'Logout'],
    edits: [edit('logout-revoked', 'ทำให้ Session เดิมใช้ต่อไม่ได้', ['session.sessionId']), edit('logout-session-id', 'ล้าง Session ID ด้วย null ตาม Contract', ['session.sessionId']), edit('logout-user', 'ล้าง User identity ด้วย null ตาม Contract', ['session.user'])],
    parameters: [parameter('session', 'object', 'Server session record', [field('session.sessionId', 'string', 's1', 'Session ID ที่กำลัง Logout'), field('session.user', 'object', { id: 'u1' }, 'User identity ที่ผูกกับ Session')])],
    returns: { type: 'object', displayShape: '{ revoked: true, sessionId: null, user: null }', fields: [{ path: 'result.revoked', type: 'boolean' }, { path: 'result.sessionId', type: 'null' }, { path: 'result.user', type: 'null' }] },
    branches: [branch('revoked', 'Logout เปลี่ยน Session เป็น revoked และล้าง identity', '{ revoked: true, sessionId: null, user: null }', { 'result.revoked': true, 'result.sessionId': null, 'result.user': null })],
    tests: [{ id: 'logout-session-revocation', label: 'ยกเลิกและล้าง Session ตอน Logout', args: [{ sessionId: 's1', user: { id: 'u1' } }], expectedBranchId: 'revoked', expected: { revoked: true, sessionId: null, user: null } }],
    vulnerabilities: [{ id: 'keeps-logged-out-session', when: 'Starter ยังเก็บ Session ID และ User หลัง Logout', caseIds: ['logout-session-revocation'], observedOutput: { revoked: false, sessionId: 's1' }, expectedBranchId: 'revoked' }],
    introducedSyntax: ['Session Revocation'],
    syntax: [['Session Revocation', 'Server ทำเครื่องหมายหรือทำลาย Session เพื่อให้ Session ID เดิมเรียก API ต่อไม่ได้ แม้ Browser ยังมี Cookie เก่า']],
    previewCaseId: 'logout-session-revocation',
  }),

  'config-1-secret': mission({
    title: 'Safe Secret Lookup',
    progressionLevel: 'guided',
    functionSignature: 'readConfiguredSecret(config, request)',
    starterCode: `function readConfiguredSecret(config, request) {
  const allowedNames = ['SESSION_SECRET', 'CSRF_SECRET']
  const name = request.query.name
  const isAllowed = true // TODO(secret-name-allowlist): ตรวจว่าชื่อ Secret อยู่ในรายการที่ระบบอนุญาต

  if (!isAllowed) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  const value = config[name]
  if (typeof value !== 'string' || value.length === 0) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  return { ok: true, value }
}`,
    solution: `function readConfiguredSecret(config, request) {
  const allowedNames = ['SESSION_SECRET', 'CSRF_SECRET']
  const name = request.query.name
  const isAllowed = allowedNames.includes(name)

  if (!isAllowed) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  const value = config[name]
  if (typeof value !== 'string' || value.length === 0) {
    return { ok: false, error: 'CONFIG_MISSING' }
  }

  return { ok: true, value }
}`,
    edits: [edit('secret-name-allowlist', 'อนุญาต dynamic lookup เฉพาะชื่อ Secret ที่ระบบกำหนด', ['request.query.name'])],
    parameters: [parameter('config', 'object', 'Deployment configuration', [field('config.SESSION_SECRET', 'string', 'mock-secret', 'Secret ที่ Deployment inject ให้ Server', false), field('config.CSRF_SECRET', 'string', 'csrf-secret', 'Secret อีกชื่อที่ Deployment inject และระบบอนุญาต', false)]), parameter('request', 'object', 'Untrusted HTTP request', [field('request.query.name', 'string', 'SESSION_SECRET', 'ชื่อ Secret จาก Request ที่ต้องผ่าน Allowlist ก่อนใช้กับ config[name]')])],
    returns: { type: 'object', displayShape: '{ ok, value? | error? }', fields: [{ path: 'result.ok', type: 'boolean' }, { path: 'result.value', type: 'string | undefined' }, { path: 'result.error', type: 'string | undefined' }] },
    branches: [branch('found', 'ชื่ออยู่ใน allowlist และมีค่า String', '{ ok: true, value }', { 'result.ok': true }), branch('missing', 'ชื่อไม่อนุญาตหรือไม่มีค่าที่ใช้ได้', "{ ok: false, error: 'CONFIG_MISSING' }", { 'result.ok': false, 'result.error': 'CONFIG_MISSING' })],
    tests: [
      { id: 'configured-session-secret', label: 'อ่าน Secret ที่อนุญาต', args: [{ SESSION_SECRET: 'mock-secret' }, { query: { name: 'SESSION_SECRET' } }], expectedBranchId: 'found', expected: { ok: true, value: 'mock-secret' } },
      { id: 'unlisted-secret-name', label: 'ปฏิเสธชื่อ Secret นอก allowlist', args: [{ DATABASE_PASSWORD: 'bad' }, { query: { name: 'DATABASE_PASSWORD' } }], expectedBranchId: 'missing', expected: { ok: false, error: 'CONFIG_MISSING' } },
      { id: 'empty-allowed-secret', label: 'ปฏิเสธ Secret ว่าง', args: [{ SESSION_SECRET: '' }, { query: { name: 'SESSION_SECRET' } }], expectedBranchId: 'missing', expected: { ok: false, error: 'CONFIG_MISSING' } },
    ],
    vulnerabilities: [{ id: 'reads-arbitrary-config-key', when: 'Starter ใช้ชื่อจาก Request ทำ dynamic lookup โดยไม่ตรวจ allowlist', caseIds: ['unlisted-secret-name'], observedOutput: { ok: true, value: 'bad' }, expectedBranchId: 'missing' }],
    introducedSyntax: ['Array.includes()', 'config[name]'],
    syntax: [
      ['Secret Configuration', 'Secret ควรมาจาก Deployment Configuration และไม่ควรฝังค่าไว้ใน Source Code'],
      ['Allowlist', 'Server อนุญาตให้ Request ขอได้เฉพาะชื่อ Secret ที่ระบบรู้จัก'],
      ['Dynamic Lookup', 'config[name] เลือก Property ตามค่า name จึงต้องตรวจชื่อก่อนอ่านค่า'],
      ['Array.includes()', 'ตรวจว่าชื่อ Secret อยู่ใน Array ที่ระบบอนุญาตหรือไม่'],
      ['config[name]', 'อ่านค่า Configuration หลังชื่อผ่าน Allowlist แล้ว'],
    ],
    relatedTerms: ['Configuration', 'Deployment', 'Secret', 'Secret Configuration', 'Allowlist', 'Dynamic Lookup'],
    exampleCaseIds: ['configured-session-secret', 'unlisted-secret-name'],
    previewCaseId: 'unlisted-secret-name',
  }),

  'config-2-error': mission({
    progressionLevel: 'supported',
    functionSignature: 'publicErrorResponse(error)',
    starterCode: `function publicErrorResponse(error) {
  const publicCode = error.code // TODO(public-error-code): ใช้ Public Code ที่ไม่เปิดเผยระบบภายใน
  const publicMessage = error.message // TODO(public-error-message): ใช้ข้อความทั่วไปที่ไม่เผย Secret หรือ Path
  return { status: 500, code: publicCode, message: publicMessage }
}`,
    solution: `function publicErrorResponse(error) {
  const publicCode = 'INTERNAL_ERROR'
  const publicMessage = 'เกิดข้อผิดพลาด กรุณาลองใหม่'
  return { status: 500, code: publicCode, message: publicMessage }
}`,
    edits: [edit('public-error-code', 'ไม่ส่ง Internal Error Code ให้ Client', ['error.code']), edit('public-error-message', 'ไม่ส่งข้อความที่อาจมี Secret หรือ Path', ['error.message', 'error.stack'])],
    parameters: [parameter('error', 'object', 'Internal server error', [field('error.code', 'string', 'DB_DOWN', 'Code ภายในระบบ'), field('error.message', 'string', 'password=secret', 'รายละเอียดภายในที่อาจมีข้อมูลลับ'), field('error.stack', 'string', 'C:/internal/app.js', 'Stack และ path ภายใน', false)])],
    returns: { type: 'object', displayShape: "{ status: 500, code: 'INTERNAL_ERROR', message }", fields: [{ path: 'result.status', type: 'number' }, { path: 'result.code', type: 'string' }, { path: 'result.message', type: 'string' }] },
    branches: [branch('generic-error', 'Internal Error ถูกแปลงเป็น Public Response', '{ status: 500, code, message }', { 'result.status': 500, 'result.code': 'INTERNAL_ERROR' })],
    tests: [{ id: 'secret-internal-error', label: 'ซ่อน Secret และ Stack จาก Error', args: [{ code: 'DB_DOWN', message: 'password=secret', stack: 'C:/internal/app.js' }], expectedBranchId: 'generic-error', expected: { status: 500, code: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาด กรุณาลองใหม่' } }],
    vulnerabilities: [{ id: 'leaks-internal-error', when: 'Starter ส่ง Code และ Message ภายในให้ Client', caseIds: ['secret-internal-error'], observedOutput: { code: 'DB_DOWN', message: 'password=secret' }, expectedBranchId: 'generic-error' }],
    introducedSyntax: ['error.code', 'error.message'],
    syntax: [
      ['Error Response', 'ข้อมูล Error ที่ API ส่งกลับให้ Client'],
      ['Public Error', 'Error Response ที่ปลอดภัยและตั้งใจให้ผู้ใช้เห็น'],
      ['Internal Error', 'รายละเอียดสำหรับ Debug ภายใน Server ซึ่งอาจเปิดเผยระบบ'],
      ['Internal Error Code', 'รหัสภายในอย่าง DB_DOWN ไม่ใช่ Public Contract'],
      ['Stack Trace', 'ลำดับ Function และ Path ภายในที่ช่วย Debug แต่ห้ามส่งให้ Client'],
      ['Information Leakage', 'การเปิดเผย SQL, Path, Stack Trace หรือ Secret โดยไม่ตั้งใจ'],
      ['Generic Error Message', 'ข้อความกลางที่แจ้งว่าล้มเหลวโดยไม่เผยรายละเอียดระบบ'],
      ['error.code', 'Internal Code มีไว้ในระบบ ไม่ใช่ Public Contract'],
      ['error.message', 'Internal Message อาจมี Secret, SQL หรือ Path'],
    ],
    relatedTerms: ['Error Response', 'Public Error', 'Internal Error', 'Internal Error Code', 'Stack Trace', 'Generic Error Message', 'Information Leakage'],
    previewCaseId: 'secret-internal-error',
  }),

  'config-3-audit': mission({
    progressionLevel: 'applied',
    functionSignature: 'createAuditEvent(serverIdentity, request)',
    starterCode: `function createAuditEvent(serverIdentity, request) {
  const actor = request.body.actor // TODO(audit-actor-source): ใช้ Actor จาก Server identity
  const safeDetails = { email: request.body.email, path: request.path }
  const details = request.body // TODO(audit-safe-details): เก็บเฉพาะ safe detail allowlist
  return { time: request.time, actor, action: request.action, resource: request.resource, outcome: request.outcome, details }
}`,
    solution: `function createAuditEvent(serverIdentity, request) {
  const actor = serverIdentity.userId
  const safeDetails = { email: request.body.email, path: request.path }
  const details = safeDetails
  return { time: request.time, actor, action: request.action, resource: request.resource, outcome: request.outcome, details }
}`,
    edits: [edit('audit-actor-source', 'บันทึก Actor จาก identity ที่ Server ยืนยันแล้ว', ['serverIdentity.userId']), edit('audit-safe-details', 'ไม่เขียน Password หรือ Token ลง Audit Log', ['request.body.email', 'request.path'])],
    parameters: [parameter('serverIdentity', 'object', 'Server identity', [field('serverIdentity.userId', 'string', 'u1', 'Actor ที่ Server ยืนยันแล้ว')]), parameter('request', 'object', 'Server request context', [field('request.time', 'number', 1000, 'เวลา Event'), field('request.action', 'string', 'login', 'Action ที่เกิด'), field('request.resource', 'string', 'account', 'Resource ที่เกี่ยวข้อง'), field('request.outcome', 'string', 'denied', 'ผล policy จาก Server'), field('request.path', 'string', '/login', 'Path ที่บันทึกได้'), field('request.body.email', 'string', 'nut@example.com', 'Email ที่บันทึกได้'), field('request.body.password', 'string', 'secret', 'Credential ที่ห้ามบันทึก', false), field('request.body.token', 'string', 'abc', 'Token ที่ห้ามบันทึก', false), field('request.body.actor', 'string', 'attacker', 'Actor จาก Client ที่เชื่อไม่ได้', false)])],
    returns: { type: 'object', displayShape: '{ time, actor, action, resource, outcome, details: { email, path } }', fields: [{ path: 'result.time', type: 'number' }, { path: 'result.actor', type: 'string' }, { path: 'result.action', type: 'string' }, { path: 'result.resource', type: 'string' }, { path: 'result.outcome', type: 'string' }, { path: 'result.details.email', type: 'string' }, { path: 'result.details.path', type: 'string' }] },
    branches: [branch('safe-audit', 'Actor มาจาก Server Identity และ details มีเฉพาะ Email กับ Path', '{ time, actor, action, resource, outcome, details: { email, path } }', { 'result.actor': { equalsInputPath: 'serverIdentity.userId' }, 'result.details.email': { equalsInputPath: 'request.body.email' }, 'result.details.path': { equalsInputPath: 'request.path' } })],
    tests: [
      { id: 'login-audit-event', label: 'เก็บ Email แต่ไม่เก็บ Password หรือ Token', args: [{ userId: 'u1' }, { time: 1000, action: 'login', resource: 'account', outcome: 'denied', path: '/login', body: { actor: 'attacker', email: 'nut@example.com', password: 'secret', token: 'abc' } }], expectedBranchId: 'safe-audit', expected: { time: 1000, actor: 'u1', action: 'login', resource: 'account', outcome: 'denied', details: { email: 'nut@example.com', path: '/login' } } },
      { id: 'view-audit-event', label: 'เก็บ Path ใน safe details', args: [{ userId: 'u2' }, { time: 2, action: 'view', resource: 'doc', outcome: 'allowed', path: '/docs/1', body: { actor: 'u9', email: 'reader@example.com', token: 'Bearer abc' } }], expectedBranchId: 'safe-audit', expected: { time: 2, actor: 'u2', action: 'view', resource: 'doc', outcome: 'allowed', details: { email: 'reader@example.com', path: '/docs/1' } } },
    ],
    vulnerabilities: [{ id: 'logs-untrusted-secret-fields', when: 'Starter เชื่อ Actor และเก็บ Request Body ทั้งก้อน', caseIds: ['login-audit-event'], observedOutput: { actor: 'attacker', details: { password: 'secret' } }, expectedBranchId: 'safe-audit' }],
    introducedSyntax: ['serverIdentity.userId', 'safe detail object'],
    syntax: [
      ['Audit Log', 'บันทึกสำหรับตรวจสอบว่าเกิดอะไรขึ้น ใครทำ และเกิดเมื่อใด'],
      ['Audit Event', 'หนึ่งรายการที่มีโครงสร้างภายใน Audit Log'],
      ['Credential', 'ข้อมูลพิสูจน์ตัวตน เช่น Password, Token หรือ Session ID ซึ่งห้ามเก็บใน Log'],
      ['Actor', 'ตัวตนผู้ทำเหตุการณ์ ต้องมาจากข้อมูลที่ Server ยืนยันแล้ว'],
      ['Server Identity', 'ตัวตนที่ Server ตรวจสอบแล้วและเชื่อถือได้มากกว่า request.body.actor'],
      ['Safe Detail', 'Object ใหม่ที่คัดลอกเฉพาะ Field ที่อนุญาตให้บันทึก'],
      ['Sensitive Data', 'ข้อมูลที่อาจสร้างความเสียหายเมื่อรั่วไหลและควรหลีกเลี่ยงใน Log'],
      ['Canonical Event', 'รูปแบบ Event มาตรฐานที่ใช้ Field เดิมอย่างสม่ำเสมอ'],
      ['serverIdentity.userId', 'อ่าน Actor จาก Server Identity'],
      ['safe detail object', 'สร้าง Object ใหม่จาก Field ที่อนุญาตแทนการเก็บ Body ทั้งก้อน'],
    ],
    relatedTerms: ['Audit Log', 'Audit Event', 'Actor', 'Credential', 'Canonical Event', 'Sensitive Data', 'Safe Detail', 'Server Identity'],
    previewCaseId: 'login-audit-event',
  }),

  'config-4-headers': mission({
    progressionLevel: 'combined',
    functionSignature: 'securityHeaders(request)',
    starterCode: `function securityHeaders(request) {
  const nonce = String(request.cspNonce)
  const scriptSrc = "'self' 'nonce-" + nonce + "'"
  const objectSrc = "*" // TODO(csp-object-source): ปิด Object source
  const policy = ["default-src 'self'", 'script-src ' + scriptSrc, 'object-src ' + objectSrc, "base-uri 'self'"].join('; ')
  const contentSecurityPolicy = '' // TODO(csp-header-value): ส่ง Policy ใน Response Header
  return { 'Content-Security-Policy': contentSecurityPolicy, 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' }
}`,
    solution: `function securityHeaders(request) {
  const nonce = String(request.cspNonce)
  const scriptSrc = "'self' 'nonce-" + nonce + "'"
  const objectSrc = "'none'"
  const policy = ["default-src 'self'", 'script-src ' + scriptSrc, 'object-src ' + objectSrc, "base-uri 'self'"].join('; ')
  const contentSecurityPolicy = policy
  return { 'Content-Security-Policy': contentSecurityPolicy, 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' }
}`,
    edits: [edit('csp-object-source', 'ไม่อนุญาต Object content', ['request.cspNonce']), edit('csp-header-value', 'ส่ง CSP template ที่ประกอบเสร็จแล้ว', ['request.cspNonce'])],
    parameters: [parameter('request', 'object', 'Server response context', [field('request.cspNonce', 'string', 'abc123', 'Nonce ที่ Server สร้างใหม่ต่อ Response')])],
    returns: { type: 'object', displayShape: '{ Content-Security-Policy, Referrer-Policy, X-Content-Type-Options, X-Frame-Options }', fields: [{ path: 'result.Content-Security-Policy', type: 'string' }, { path: 'result.Referrer-Policy', type: 'string' }, { path: 'result.X-Content-Type-Options', type: 'string' }, { path: 'result.X-Frame-Options', type: 'string' }] },
    branches: [branch('configured', 'CSP และ Browser security headers ถูกตั้งค่า', '{ security headers }', { 'result.X-Content-Type-Options': 'nosniff', 'result.X-Frame-Options': 'DENY' })],
    tests: [{ id: 'nonce-security-headers', label: 'สร้าง CSP จาก Nonce ใน Response Context', args: [{ cspNonce: 'abc123' }], expectedBranchId: 'configured', expected: { 'Content-Security-Policy': "default-src 'self'; script-src 'self' 'nonce-abc123'; object-src 'none'; base-uri 'self'", 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' } }],
    vulnerabilities: [{ id: 'omits-content-security-policy', when: 'Starter ไม่ส่ง CSP และเปิด object source กว้าง', caseIds: ['nonce-security-headers'], observedOutput: { 'Content-Security-Policy': '' }, expectedBranchId: 'configured' }],
    introducedSyntax: ['request.cspNonce', 'Array.join()', 'string concatenation'],
    syntax: [
      ['Security Header', 'Response Header ที่เพิ่มกฎด้านความปลอดภัยให้ Browser'],
      ['Security flow', 'Server สร้าง Response → แนบ Security Headers → Browser อ่าน Header → Browser ตัดสินว่า Script และ Content ใดได้รับอนุญาต'],
      ['Response Header', 'ข้อมูลกำกับที่ Server แนบไปกับ HTTP Response'],
      ['Content Security Policy (CSP)', 'นโยบายที่บอก Browser ว่าโหลด Content จากแหล่งใดได้'],
      ['Nonce', 'ค่าที่ Server สร้างต่อ Response และ Script ต้องมีค่าตรงกันจึงผ่าน Policy'],
      ['Directive', 'กฎหนึ่งข้อภายใน CSP'],
      ['default-src', 'กฎเริ่มต้นสำหรับ Resource ที่ไม่มี Directive เฉพาะ'],
      ['script-src', 'กำหนดแหล่งที่ Browser อนุญาตให้โหลด JavaScript'],
      ['object-src', "กำหนดแหล่ง Object Content และใช้ 'none' เมื่อไม่จำเป็น"],
      ['base-uri', 'จำกัด URL ที่ใช้เป็น Base URL ของเอกสาร'],
      ['X-Frame-Options', 'DENY ป้องกันหน้าเว็บถูกฝังใน iframe'],
      ['X-Content-Type-Options', 'nosniff ห้าม Browser เดา Content Type อื่น'],
      ['Referrer-Policy', 'ควบคุมข้อมูล URL ต้นทางที่ Browser ส่งไปยังเว็บไซต์อื่น'],
      ['request.cspNonce', 'Nonce มาจาก Server Response Context'],
      ['Array.join()', 'รวม Directive Template ที่เตรียมไว้เป็น Policy'],
      ['string concatenation', 'ต่อ Nonce เข้ากับ Directive โดยไม่ต้องแต่ง CSP จากศูนย์'],
    ],
    relatedTerms: ['Security Header', 'Response Header', 'Content Security Policy (CSP)', 'Nonce', 'Directive', 'default-src', 'script-src', 'object-src', 'base-uri', 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'MIME Sniffing', 'Clickjacking'],
    previewCaseId: 'nonce-security-headers',
  }),

  'config-5-cors': mission({
    progressionLevel: 'independent',
    functionSignature: 'corsPolicy(request, allowedOrigins)',
    starterCode: `function corsPolicy(request, allowedOrigins) {
  const origin = request.headers.origin
  const isAllowed = true // TODO(cors-origin-allowlist): ตรวจ Origin แบบ exact allowlist
  const allowOrigin = '*' // TODO(cors-allow-origin): สะท้อนเฉพาะ Origin ที่ผ่าน policy
  const vary = '*' // TODO(cors-vary-origin): บอก Cache ว่า Response ต่างกันตาม Origin
  const headers = {}

  if (isAllowed) {
    headers['Access-Control-Allow-Origin'] = allowOrigin
    headers.Vary = vary
    return { allowed: true, headers }
  }

  return { allowed: false, headers }
}`,
    solution: `function corsPolicy(request, allowedOrigins) {
  const origin = request.headers.origin
  const isAllowed = allowedOrigins.includes(origin)
  const allowOrigin = origin
  const vary = 'Origin'
  const headers = {}

  if (isAllowed) {
    headers['Access-Control-Allow-Origin'] = allowOrigin
    headers.Vary = vary
    return { allowed: true, headers }
  }

  return { allowed: false, headers }
}`,
    edits: [edit('cors-origin-allowlist', 'อนุญาต Origin แบบ exact match', ['request.headers.origin', 'allowedOrigins']), edit('cors-allow-origin', 'สะท้อนเฉพาะ Origin ที่ผ่าน allowlist', ['request.headers.origin']), edit('cors-vary-origin', 'ป้องกัน Cache ใช้ CORS response ข้าม Origin', ['request.headers.origin'])],
    parameters: [parameter('request', 'object', 'Untrusted HTTP request context', [field('request.headers.origin', 'string', 'https://learn.example', 'Origin จาก Request ที่ Server ต้องตรวจ ไม่ใช่ค่าที่เชื่อถือได้')]), parameter('allowedOrigins', 'array', 'Trusted Server CORS configuration', [field('allowedOrigins', 'string[]', ['https://learn.example'], 'รายการ Origin ที่ Server อนุญาตและต้องเปรียบเทียบแบบ Exact Match')])],
    returns: { type: 'object', displayShape: '{ allowed, headers }', fields: [{ path: 'result.allowed', type: 'boolean' }, { path: 'result.headers', type: 'object' }] },
    branches: [branch('allowed', 'Origin อยู่ใน allowlist', '{ allowed: true, headers: { Access-Control-Allow-Origin, Vary } }', { 'result.allowed': true, 'result.headers.Access-Control-Allow-Origin': { equalsInputPath: 'request.headers.origin' }, 'result.headers.Vary': 'Origin' }), branch('denied', 'Origin ไม่อยู่ใน allowlist', '{ allowed: false, headers: {} }', { 'result.allowed': false })],
    tests: [
      { id: 'allowed-cors-origin', label: 'Browser Origin ที่อนุญาตอ่าน Response ได้', args: [{ headers: { origin: 'https://learn.example' } }, ['https://learn.example']], expectedBranchId: 'allowed', expected: { allowed: true, headers: { 'Access-Control-Allow-Origin': 'https://learn.example', Vary: 'Origin' } } },
      { id: 'denied-cors-origin', label: 'Origin นอก allowlist ไม่ได้ CORS Header', args: [{ headers: { origin: 'https://evil.example' } }, ['https://learn.example']], expectedBranchId: 'denied', expected: { allowed: false, headers: {} } },
      { id: 'suffix-attack-cors-origin', label: 'Domain ที่ต่อท้ายชื่อคล้ายกันไม่ผ่าน exact match', args: [{ headers: { origin: 'https://learn.example.attacker.com' } }, ['https://learn.example']], expectedBranchId: 'denied', expected: { allowed: false, headers: {} } },
    ],
    vulnerabilities: [{ id: 'allows-arbitrary-cors-origin', when: 'Starter เปิด CORS ด้วย wildcard โดยไม่ตรวจ allowlist', caseIds: ['denied-cors-origin'], observedOutput: { allowed: true, headers: { 'Access-Control-Allow-Origin': '*' } }, expectedBranchId: 'denied' }],
    introducedSyntax: ['request.headers.origin', 'Array.includes()', "headers['Access-Control-Allow-Origin']", 'CORS ≠ Authorization'],
    syntax: [
      ['CORS', 'กฎจาก Server ที่บอก Browser ว่า Origin ใดอ่าน Cross-Origin Response ได้'],
      ['CORS flow', 'Browser ส่ง Request → Server อ่าน Origin → Server ตรวจ Exact Allowlist → Server ส่งหรือไม่ส่ง CORS Header → Browser ตัดสินว่า JavaScript อ่าน Response ได้หรือไม่'],
      ['Origin', 'Scheme, Host และ Port ของหน้าเว็บ'],
      ['Same-Origin', 'สอง URL มี Scheme, Host และ Port เหมือนกันทั้งหมด'],
      ['Cross-Origin', 'URL ต่างกันอย่างน้อยหนึ่งส่วนของ Scheme, Host หรือ Port'],
      ['Exact Match', 'Origin ทั้งค่าต้องตรงกับรายการที่อนุญาต'],
      ['Origin Allowlist', 'รายการ Browser Origin ที่ Server อนุญาต'],
      ['Access-Control-Allow-Origin', 'Response Header ที่ระบุ Origin ซึ่ง Browser อนุญาตให้อ่าน Response'],
      ['Vary: Origin', 'บอก Cache ว่า Response อาจต่างกันตาม Request Origin'],
      ['Wildcard Origin', 'ค่า * อนุญาตทุก Origin และห้ามใช้ใน Mission นี้'],
      ['request.headers.origin', 'อ่าน Browser Origin จาก Request Context ที่ประกาศใน Contract'],
      ['Array.includes()', 'ตรวจ Origin แบบ Exact Match กับ Allowlist'],
      ["headers['Access-Control-Allow-Origin']", 'ตั้ง Header เฉพาะเมื่อ Origin ผ่าน'],
      ['CORS ≠ Authorization', 'CORS ควบคุมว่า Browser JavaScript อ่าน Response ได้หรือไม่ แต่ไม่ยืนยันตัวตนหรือสิทธิ์ผู้ใช้'],
    ],
    relatedTerms: ['CORS', 'Origin', 'Same-Origin', 'Cross-Origin', 'Origin Allowlist', 'Exact Match', 'Access-Control-Allow-Origin', 'Vary: Origin', 'Response Cache', 'Wildcard Origin', 'Authorization (AuthZ)'],
    exampleCaseIds: ['allowed-cors-origin', 'denied-cors-origin', 'suffix-attack-cors-origin'],
    previewCaseId: 'denied-cors-origin',
  }),
}

export function withProgressiveMission(config) {
  const override = MISSIONS[config.id]
  if (!override) return config
  const preview = override.tests.find((testCase) => testCase.id === override.previewCaseId)

  return {
    ...config,
    ...override,
    learningContract: {
      ...config.learningContract,
      editablePoints: override.edits.length,
      starterCompleteness: override.progressionLevel === 'guided' ? 'guided' : 'practice',
      introducedSyntax: override.introducedSyntax,
    },
    beforeYouCode: {
      input: override.functionSignature,
      output: override.returns.displayShape,
      example: `${preview.label}: ${JSON.stringify(preview.expected)}`,
    },
    simulation: {
      ...config.simulation,
      preview: {
        id: preview.id,
        args: preview.args,
        expectedBranchId: preview.expectedBranchId,
        expected: preview.expected,
      },
    },
  }
}
