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
    introducedSyntax: ['response.comment', 'textContent'],
    syntax: [['response.comment', 'ข้อมูลนี้เป็น untrusted text จาก API'], ['textContent', 'แสดงค่าเป็นข้อความโดยไม่ตีความเป็น HTML']],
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
      { id: 'normal-email-query', label: 'แยก Email ปกติเป็น Parameter', args: [{ body: { email: ' NUT@EXAMPLE.COM ' } }], expectedBranchId: 'parameterized', expected: { text: 'SELECT id, email FROM users WHERE email = ?', values: ['nut@example.com'] } },
      { id: 'sql-like-email', label: 'ข้อมูลคล้าย SQL ไม่เปลี่ยน Template', args: [{ body: { email: "x' OR 1=1 --" } }], expectedBranchId: 'parameterized', expected: { text: 'SELECT id, email FROM users WHERE email = ?', values: ["x' or 1=1 --"] } },
    ],
    vulnerabilities: [{ id: 'mixes-sql-and-value', when: 'Starter ต่อ value เข้า SQL text และไม่แยก values', caseIds: ['sql-like-email'], observedOutput: { values: [] }, expectedBranchId: 'parameterized' }],
    introducedSyntax: ['request.body.email', 'trim()', 'toLowerCase()', '[]'],
    syntax: [['request.body.email', 'อ่าน email จาก body ตาม Contract'], ['trim()', 'ตัดช่องว่างหัวท้ายเพื่อ consistency'], ['toLowerCase()', 'จัดรูป email ให้เปรียบเทียบสม่ำเสมอ'], ['[]', 'เก็บ values แยกจาก SQL text; parameterization ไม่ใช่ sanitization']],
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
  const contained = true // TODO(path-contained): ปฏิเสธ traversal และ separator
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
      edit('path-contained', 'ปฏิเสธชื่อว่าง traversal และ path separator', ['request.query.filename']),
      edit('safe-path-result', 'ใช้ null เป็นค่าเริ่มต้นจนกว่าจะผ่าน containment', ['base', 'request.query.filename']),
    ],
    parameters: [
      parameter('base', 'string', 'Server download configuration', [field('base', 'string', '/srv/downloads', 'Root directory ที่ Server อนุญาต')]),
      parameter('request', 'object', 'HTTP request', [field('request.query.filename', 'string', 'guide.pdf', 'ชื่อไฟล์จาก URL query')]),
    ],
    returns: { type: 'object', displayShape: '{ ok, path }', fields: [{ path: 'result.ok', type: 'boolean' }, { path: 'result.path', type: 'string | null' }] },
    branches: [
      branch('accepted', 'ชื่อไฟล์ผ่าน containment policy', '{ ok: true, path }', { 'result.ok': true }),
      branch('rejected', 'พบ traversal, separator หรือชื่อว่าง', '{ ok: false, path: null }', { 'result.ok': false, 'result.path': null }),
    ],
    tests: [
      { id: 'safe-download', label: 'ยอมรับชื่อไฟล์ในพื้นที่ดาวน์โหลด', args: ['/srv/downloads', { query: { filename: 'guide.pdf' } }], expectedBranchId: 'accepted', expected: { ok: true, path: '/srv/downloads/guide.pdf' } },
      { id: 'parent-traversal', label: 'ปฏิเสธการย้อน Directory', args: ['/srv/downloads', { query: { filename: '../secret.txt' } }], expectedBranchId: 'rejected', expected: { ok: false, path: null } },
      { id: 'windows-traversal', label: 'ปฏิเสธ Path แบบ Windows', args: ['/srv/downloads', { query: { filename: '..\\secret.txt' } }], expectedBranchId: 'rejected', expected: { ok: false, path: null } },
      { id: 'absolute-path', label: 'ปฏิเสธ Absolute Path', args: ['/srv/downloads', { query: { filename: '/etc/passwd' } }], expectedBranchId: 'rejected', expected: { ok: false, path: null } },
    ],
    vulnerabilities: [{ id: 'accepts-uncontained-path', when: 'Starter ยอมรับ path โดยไม่ตรวจ containment', caseIds: ['parent-traversal'], observedOutput: { ok: true }, expectedBranchId: 'rejected' }],
    introducedSyntax: ['request.query.filename', 'trim()', 'filename.length > 0', '&&'],
    syntax: [['request.query.filename', 'อ่านชื่อไฟล์จาก key ที่ประกาศ'], ['trim()', 'ตัดช่องว่างก่อนตรวจ'], ['filename.length > 0', 'ชื่อไฟล์ต้องไม่ว่าง'], ['&&', 'ทุกเงื่อนไข containment ต้องผ่าน']],
    previewCaseId: 'parent-traversal',
  }),

  'auth-1-password': mission({
    progressionLevel: 'guided',
    functionSignature: 'verifyLoginPassword(account, submittedDigest)',
    starterCode: `function verifyLoginPassword(account, submittedDigest) {
  const algorithmIsAllowed = account.algorithm === 'scrypt'
  const digestMatches = false // TODO(password-digest-match): เปรียบเทียบ digest ที่ Server คำนวณแล้ว
  return algorithmIsAllowed && digestMatches
}`,
    solution: `function verifyLoginPassword(account, submittedDigest) {
  const algorithmIsAllowed = account.algorithm === 'scrypt'
  const digestMatches = submittedDigest === account.digest
  return algorithmIsAllowed && digestMatches
}`,
    edits: [edit('password-digest-match', 'ยืนยัน digest เฉพาะ algorithm ที่อนุญาต', ['account.digest', 'submittedDigest'])],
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
    introducedSyntax: ['===', '&&'],
    syntax: [['===', 'เปรียบเทียบ digest แบบตรงชนิด'], ['&&', 'algorithm และ digest ต้องผ่านพร้อมกัน']],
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
    vulnerabilities: [{ id: 'reveals-login-state', when: 'Starter ส่งสถานะภายในให้ผู้ใช้', caseIds: ['missing-user-login'], observedOutput: { message: 'user-not-found' }, expectedBranchId: 'generic-failure' }],
    introducedSyntax: ['loginResult.status', 'const'],
    syntax: [['loginResult.status', 'อ่านสถานะภายในเพื่อเลือก policy'], ['const', 'เก็บข้อความสาธารณะที่ไม่เปลี่ยนตามสาเหตุ']],
    previewCaseId: 'missing-user-login',
  }),

  'auth-3-rate-limit': mission({
    progressionLevel: 'applied',
    functionSignature: 'checkLoginLimit(state, now)',
    starterCode: `function checkLoginLimit(state, now) {
  const failedAttempts = Number(state.attemptCount) // TODO(attempt-count-source): อ่านจำนวนครั้งที่ล้มเหลว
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
    edits: [edit('attempt-count-source', 'อ่าน failed attempts จาก Server state', ['state.failedAttempts']), edit('attempt-limit', 'บล็อกเมื่อจำนวนครั้งถึง limit ใน window', ['state.failedAttempts', 'state.maxAttempts', 'state.windowStartedAt', 'state.windowMs', 'now'])],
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
    introducedSyntax: ['Number()', '>=', '&&'],
    syntax: [['Number()', 'แปลง attempts เป็นตัวเลข'], ['>=', 'ตรวจว่าถึง limit แล้วหรือยัง'], ['&&', 'ต้องถึง limit และ window ยังเปิด']],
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
    edits: [edit('mfa-state-source', 'อ่าน MFA state ที่ Server เชื่อถือ', ['account.mfaVerified']), edit('mfa-session-condition', 'ออก session เมื่อ Password และ MFA policy ผ่าน', ['account.passwordVerified', 'account.mfaRequired', 'account.mfaVerified']), edit('mfa-session-state', 'คง pending state จนกว่า gate จะผ่าน', ['account.mfaVerified'])],
    parameters: [parameter('account', 'object', 'Server authentication state', [field('account.passwordVerified', 'boolean', true, 'ผลตรวจ Password'), field('account.mfaRequired', 'boolean', true, 'Account นี้บังคับ MFA หรือไม่'), field('account.mfaVerified', 'boolean', false, 'ผลตรวจ MFA')])],
    returns: { type: 'object', displayShape: '{ authenticated, sessionState }', fields: [{ path: 'result.authenticated', type: 'boolean' }, { path: 'result.sessionState', type: 'string' }] },
    branches: [branch('authenticated', 'Password และ MFA policy ผ่าน', "{ authenticated: true, sessionState: 'active' }", { 'result.authenticated': true, 'result.sessionState': 'active' }), branch('pending-mfa', 'MFA ที่บังคับยังไม่ผ่าน', "{ authenticated: false, sessionState: 'pending_mfa' }", { 'result.authenticated': false, 'result.sessionState': 'pending_mfa' })],
    tests: [
      { id: 'mfa-pending', label: 'รอ MFA ก่อนออก Session', args: [{ passwordVerified: true, mfaRequired: true, mfaVerified: false }], expectedBranchId: 'pending-mfa', expected: { authenticated: false, sessionState: 'pending_mfa' } },
      { id: 'mfa-complete', label: 'ออก Session เมื่อ MFA ผ่าน', args: [{ passwordVerified: true, mfaRequired: true, mfaVerified: true }], expectedBranchId: 'authenticated', expected: { authenticated: true, sessionState: 'active' } },
      { id: 'mfa-not-required', label: 'Account ที่ไม่บังคับ MFA ใช้ผล Password', args: [{ passwordVerified: true, mfaRequired: false, mfaVerified: false }], expectedBranchId: 'authenticated', expected: { authenticated: true, sessionState: 'active' } },
    ],
    vulnerabilities: [{ id: 'bypasses-mfa-gate', when: 'Starter ออก Session จากผล Password อย่างเดียว', caseIds: ['mfa-pending'], observedOutput: { authenticated: true, sessionState: 'active' }, expectedBranchId: 'pending-mfa' }],
    introducedSyntax: ['account.mfaVerified', '&&', '||'],
    syntax: [['account.mfaVerified', 'อ่าน MFA state จาก Server'], ['&&', 'Password และ MFA gate ต้องผ่าน'], ['||', 'MFA ผ่านได้เมื่อไม่บังคับหรือยืนยันแล้ว']],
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
    returns: { type: 'object', displayShape: '{ ok, token }', fields: [{ path: 'result.ok', type: 'boolean' }, { path: 'result.token.used', type: 'boolean' }] },
    branches: [branch('consumed', 'token ถูกประเภท ยังไม่ใช้ และไม่หมดอายุ', '{ ok: true, token: { used: true } }', { 'result.ok': true, 'result.token.used': true }), branch('rejected', 'อย่างน้อยหนึ่งเงื่อนไขไม่ผ่าน', '{ ok: false, token }', { 'result.ok': false })],
    tests: [
      { id: 'valid-reset-token', label: 'consume Reset Token ที่ใช้ได้', args: [{ purpose: 'password-reset', used: false, expiresAt: 5000 }, 4000], expectedBranchId: 'consumed', expected: { ok: true, token: { purpose: 'password-reset', used: true, expiresAt: 5000 } } },
      { id: 'used-reset-token', label: 'ปฏิเสธ Token ที่ใช้แล้ว', args: [{ purpose: 'password-reset', used: true, expiresAt: 5000 }, 4000], expectedBranchId: 'rejected', expected: { ok: false, token: { purpose: 'password-reset', used: true, expiresAt: 5000 } } },
      { id: 'expired-reset-token', label: 'ปฏิเสธ Token ที่หมดอายุ', args: [{ purpose: 'password-reset', used: false, expiresAt: 5000 }, 5000], expectedBranchId: 'rejected', expected: { ok: false, token: { purpose: 'password-reset', used: false, expiresAt: 5000 } } },
    ],
    vulnerabilities: [{ id: 'reuses-reset-token', when: 'Starter ไม่ตรวจ used/expiry และไม่ consume token', caseIds: ['used-reset-token'], observedOutput: { ok: true }, expectedBranchId: 'rejected' }],
    introducedSyntax: ['token.used', 'token.expiresAt', '<', '&&'],
    syntax: [['token.used', 'ตรวจและอัปเดตสถานะใช้ครั้งเดียว'], ['token.expiresAt', 'เวลา expiry จาก Server record'], ['<', 'เวลาปัจจุบันต้องน้อยกว่า expiry'], ['&&', 'purpose, unused และ expiry ต้องผ่านพร้อมกัน']],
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
    introducedSyntax: ['==='],
    syntax: [['===', 'เปรียบเทียบ identity ของผู้ใช้กับ owner โดยไม่แปลงชนิด']],
    previewCaseId: 'other-private-document',
  }),

  'access-2-idor': mission({
    progressionLevel: 'supported',
    functionSignature: 'getAuthorizedDocument(serverIdentity, request, documents)',
    starterCode: `function getAuthorizedDocument(serverIdentity, request, documents) {
  const documentId = String(request.params.documentId) // TODO(document-id-source): อ่าน ID จาก key ที่ Contract ระบุ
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
      edit('document-id-source', 'อ่าน Resource ID จาก route parameter ที่ประกาศ', ['request.params.documentId']),
      edit('document-access', 'ตรวจ public หรือ ownership ก่อนคืน Document', ['serverIdentity.userId', 'request.params.documentId', 'documents[].ownerId']),
    ],
    parameters: [
      parameter('serverIdentity', 'object', 'Server identity', [field('serverIdentity.userId', 'string', 'u2', 'User ID จาก session ที่เชื่อถือได้')]),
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
    introducedSyntax: ['request.params.documentId', 'Array.find()', '||'],
    syntax: [['request.params.documentId', 'อ่าน Resource ID จาก URL ตาม Contract'], ['Array.find()', 'ค้นหา Document ที่มี ID ตรงกัน'], ['||', 'ผ่านได้เมื่อเป็น public หรือเป็นเจ้าของ']],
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
    introducedSyntax: ['serverIdentity.role', 'Array.isArray()', 'Array.includes()'],
    syntax: [['serverIdentity.role', 'Role ต้องมาจาก identity ที่ Server เชื่อถือ'], ['Array.isArray()', 'ตรวจว่ามี permission list ก่อนอ่าน'], ['Array.includes()', 'ตรวจว่า Action อยู่ใน permission list']],
    previewCaseId: 'member-delete-action',
  }),





  'access-4-tenant': mission({
    progressionLevel: 'combined',
    functionSignature: 'filterTenantRecords(serverIdentity, records)',
    starterCode: `function filterTenantRecords(serverIdentity, records) {
  const tenantId = String(serverIdentity.tenantId) // TODO(tenant-source): อ่าน Tenant จาก Server identity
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
      edit('tenant-source', 'ใช้ Tenant จาก Server identity', ['serverIdentity.tenantId']),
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
    introducedSyntax: ['Array.filter()', 'function callback', '==='],
    syntax: [['Array.filter()', 'โครง callback เตรียมไว้แล้วเพื่อโฟกัสที่ Tenant policy'], ['function callback', 'record คือข้อมูลทีละรายการที่ filter ส่งให้'], ['===', 'Tenant ของ Record ต้องตรงกับ Server identity']],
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
    updatedUser.role = String(request.body.role) // TODO(role-field): อ่าน Role จาก field ที่ประกาศ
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
      edit('role-field', 'อ่าน Role หลังผ่าน field-level authorization', ['request.body.role']),
    ],
    parameters: [
      parameter('currentUser', 'object', 'Current server user record', [field('currentUser.role', 'string', 'member', 'Role ปัจจุบันที่ต้องรักษาไว้')]),
      parameter('serverIdentity', 'object', 'Server identity', [field('serverIdentity.role', 'string', 'member', 'Role ของผู้แก้ไขที่ Server ยืนยันแล้ว')]),
      parameter('request', 'object', 'HTTP request', [field('request.body.displayName', 'string', 'Nut', 'Field ที่ผู้ใช้แก้ได้'), field('request.body.bio', 'string', 'Hi', 'Field ที่ผู้ใช้แก้ได้'), field('request.body.role', 'string', 'admin', 'Field ที่ Admin เท่านั้นแก้ได้')]),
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
    introducedSyntax: ['request.body.displayName', 'serverIdentity.role', 'object property assignment'],
    syntax: [['request.body.displayName', 'อ่านเฉพาะ writable field ที่ Contract ระบุ'], ['serverIdentity.role', 'สิทธิ์เปลี่ยน Role ต้องมาจาก Server identity'], ['object property assignment', 'อัปเดต Role หลัง policy ผ่านเท่านั้น']],
    previewCaseId: 'member-profile-update',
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
