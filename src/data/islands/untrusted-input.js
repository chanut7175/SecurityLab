import { guideStep, labExercise, quizQuestion } from './helpers.js'

const steps = (...items) => items.map((item, index) => guideStep(
  `${index + 1}. ${item[0]}`,
  item[1],
  item[2],
  item[3],
  item[4],
))

const untrustedInputIsland = {
  id: 'untrusted-input',
  number: 1,
  icon: '🧭',
  title: 'Untrusted Input',
  biome: 'input',
  worldName: 'Untrusted Input',
  subtitle: 'ข้อมูลทุกชิ้นต้องผ่านด่านก่อนเข้า Server',
  description: 'ตามรอยข้อมูลจาก Browser ถึง Server แล้วเลือก Validation, Encoding และ Parameterization ให้ถูกจุด',
  overview: 'ผู้เรียนแยกให้ออกว่าข้อมูลมาจากไหน ต้องจัดรูปเมื่อไร ตรวจด้วยกฎใด และนำไปใช้ใน output context อย่างปลอดภัยอย่างไร',
  color: '#7c5cff',
  softColor: '#eeeaff',
  skills: ['Validation', 'XSS', 'Injection'],
  theory: {
    summary: 'จัดรูปก่อนตรวจ ใช้ allowlist และป้องกันตามจุดที่ข้อมูลถูกนำไปใช้',
    sections: [
      { id: 'request-flow', title: 'Browser → Request → Backend → Response', body: ['Frontend ช่วยให้ใช้งานสะดวก แต่ผู้โจมตีส่ง request ตรงได้', 'Backend จึงต้องตรวจข้อมูลทุก request ก่อนใช้หรือบันทึก'] },
      { id: 'never-trust', title: 'Never Trust Input', body: ['URL, header, cookie, form และ JSON body ล้วนแก้ไขได้', 'ให้ถือว่าข้อมูลยังไม่น่าเชื่อถือจนกว่าจะผ่านกฎของระบบ'] },
      { id: 'three-controls', title: 'Validation vs Sanitization vs Encoding', body: ['Validation ตัดสินว่าค่าตรงกฎหรือไม่', 'Sanitization ใช้เมื่อตั้งใจอนุญาตเนื้อหาบางส่วน', 'Encoding หรือ safe rendering ป้องกันตาม output context เช่น HTML'] },
      { id: 'allowlist', title: 'Allowlist', body: ['ระบุค่าที่ระบบรองรับอย่างชัดเจน แทนการไล่หาค่าร้ายทีละแบบ', 'ค่าที่ไม่รู้จักควรถูกปฏิเสธหรือใช้ค่าเริ่มต้นที่ปลอดภัย'] },
      { id: 'normalization', title: 'Normalization', body: ['จัดรูป เช่น trim และ lowercase ก่อนตรวจ', 'ค่าที่ตรวจและค่าที่นำไปใช้ต้องเป็นค่าเดียวกัน'] },
    ],
  },
  commonMistakes: [
    { id: 'frontend-only', title: 'ตรวจเฉพาะ Frontend', explanation: 'ผู้โจมตีข้ามหน้าเว็บแล้วยิง API ตรงได้' },
    { id: 'blacklist', title: 'ใช้ Blacklist อย่างเดียว', explanation: 'รูปแบบ input ที่หลบกฎมีมากกว่ารายการที่คาดไว้เสมอ' },
    { id: 'validate-before-normalize', title: 'ตรวจแล้วค่อยจัดรูป', explanation: 'ค่าที่ใช้งานจริงอาจไม่ใช่ค่าที่ผ่านการตรวจ' },
    { id: 'sanitize-everything', title: 'Sanitize ทุกอย่างแบบเดียว', explanation: 'การป้องกัน XSS ต้องสัมพันธ์กับ context ที่นำข้อมูลไปแสดง' },
    { id: 'query-concatenation', title: 'ต่อ SQL ด้วย String', explanation: 'ข้อมูลอาจเปลี่ยนโครงสร้าง query ต้องแยก query template จาก parameters' },
  ],
  quiz: [
    quizQuestion('input-quiz-1', 'เหตุใด Backend ต้องตรวจข้อมูลซ้ำแม้ Frontend ตรวจแล้ว?',
      { text: 'ผู้ใช้สามารถส่ง API request โดยไม่ผ่าน Frontend', feedback: 'ถูกต้อง Frontend ไม่ใช่ trust boundary' },
      [
        { text: 'เพราะ CSS อาจโหลดช้า', feedback: 'ความเร็ว CSS ไม่เกี่ยวกับความน่าเชื่อถือของ request' },
        { text: 'เพราะ Browser ไม่มี JavaScript', feedback: 'Browser มี JavaScript แต่ผู้ใช้ยังแก้ request ได้' },
        { text: 'เพื่อให้ response มีขนาดใหญ่ขึ้น', feedback: 'การตรวจข้อมูลไม่ได้มีเป้าหมายเพิ่มขนาด response' },
      ], 'Backend ต้อง enforce กฎกับ request ทุกครั้ง'),
    quizQuestion('input-quiz-2', 'ควรทำอะไรกับชื่อก่อนตรวจความยาว?',
      { text: 'แปลงเป็น string และ trim ก่อน', feedback: 'ถูกต้อง ค่าที่ตรวจจะตรงกับค่าที่ใช้จริง' },
      [
        { text: 'เข้ารหัส Base64', feedback: 'Base64 ไม่ใช่ validation หรือ encryption' },
        { text: 'นำไปต่อ SQL ก่อน', feedback: 'การต่อ SQL เพิ่มความเสี่ยง Injection' },
        { text: 'ตรวจเฉพาะใน CSS', feedback: 'CSS ไม่ได้ enforce business rule' },
      ], 'Normalization ต้องเกิดก่อน validation'),
    quizQuestion('input-quiz-3', 'วิธีใดเหมาะกับการแสดง comment เป็นข้อความธรรมดาใน Browser?',
      { text: 'ใช้ React text rendering หรือ textContent', feedback: 'ถูกต้อง ข้อมูลจะไม่ถูกตีความเป็น HTML' },
      [
        { text: 'ใช้ innerHTML โดยตรง', feedback: 'innerHTML เป็น XSS sink เมื่อรับข้อมูลที่ไม่น่าเชื่อถือ' },
        { text: 'ลบเฉพาะคำว่า script', feedback: 'Blacklist เลี่ยงได้หลายรูปแบบ' },
        { text: 'ใช้ eval', feedback: 'eval เปลี่ยนข้อมูลให้เป็นโค้ดและอันตรายกว่าเดิม' },
      ], 'Plain text ควรเข้า safe text sink ไม่ใช่ HTML sink'),
    quizQuestion('input-quiz-4', 'ข้อใดป้องกัน SQL Injection ได้ตรงจุด?',
      { text: 'แยก query template ออกจาก parameters', feedback: 'ถูกต้อง Driver จะไม่ตีความ parameter เป็น SQL syntax' },
      [
        { text: 'ต่อ email ลงใน SQL string', feedback: 'ข้อมูลสามารถเปลี่ยนโครงสร้าง query ได้' },
        { text: 'ซ่อนช่องกรอก email', feedback: 'ยิง API ตรงได้' },
        { text: 'ใช้ CORS', feedback: 'CORS ไม่ได้เปลี่ยนวิธีสร้าง SQL query' },
      ], 'Parameterized query แยก code ออกจาก data'),
    quizQuestion('input-quiz-5', 'ชื่อไฟล์ใดควรถูกปฏิเสธในพื้นที่ดาวน์โหลด?',
      { text: '../secret.txt', feedback: 'ถูกต้อง เครื่องหมาย .. พยายามออกจาก directory ที่อนุญาต' },
      [
        { text: 'guide.pdf', feedback: 'เป็นชื่อไฟล์ธรรมดาใน directory ที่กำหนด' },
        { text: 'avatar.png', feedback: 'เป็นชื่อไฟล์ธรรมดา' },
        { text: 'manual-2026.txt', feedback: 'ขีดกลางไม่ทำให้ traversal' },
      ], 'Path Traversal ใช้ separator หรือ .. เพื่อออกจากพื้นที่ที่กำหนด'),
  ],
  exercises: [
    labExercise({
      id: 'input-1-validation', title: 'ตรวจ Profile Request', difficulty: 1, example: true, layer: 'server', concept: 'Normalize then validate',
      story: 'หน้า Profile ส่งชื่อและอายุมาให้ API แต่ request ถูกแก้ไขได้ก่อนถึง Server',
      objective: 'ตรวจชื่อและอายุจาก Profile Request ให้อยู่ในรูปแบบมาตรฐาน และยอมรับเฉพาะชื่อ 2–40 ตัวกับอายุจำนวนเต็ม 13–120',
      functionName: 'validateProfileRequest',
      starterCode: `function validateProfileRequest(input) {
  const name = String(input.name).trim()
  const age = Number(input.age)
  const nameIsValid = name.length >= 2 && name.length <= 40
  const ageIsValid = Number.isInteger(age) && age >= 13 && age <= 120
  const ok = true // TODO: รวมผลตรวจชื่อและอายุด้วย &&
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
      explanation: 'Server ใช้ค่าที่ normalize แล้วทั้งในการตรวจและผลลัพธ์ จึงไม่มีช่องว่างระหว่างค่าที่ผ่านกฎกับค่าที่นำไปใช้',
      syntax: [['&&', 'ทุกกฎต้องผ่านพร้อมกัน']],
      hints: ['จัดรูปชื่อและอายุก่อน', 'ตรวจทั้ง type และ range'],
      learningContract: {
        securityDecision: 'รวมผลตรวจชื่อและอายุด้วย &&', editablePoints: 1, starterCompleteness: 'guided', introducedSyntax: ['&&'],
        insecureBehavior: 'Starter ยอมรับ profile แม้ชื่อหรืออายุไม่ผ่านกฎ',
        secureBehavior: 'Profile ผ่านเมื่อชื่อและอายุผ่านพร้อมกัน',
      },
      tests: [
        { label: 'ยอมรับข้อมูลที่จัดรูปแล้วถูกต้อง', args: [{ name: '  Nut  ', age: '18' }], expected: { ok: true, value: { name: 'Nut', age: 18 } } },
        { label: 'ปฏิเสธชื่อสั้นและอายุต่ำ', args: [{ name: ' A ', age: 12 }], expected: { ok: false, value: { name: 'A', age: 12 } } },
        { label: 'ปฏิเสธอายุที่ไม่ใช่จำนวนเต็ม', args: [{ name: 'Mira', age: '18.5' }], expected: { ok: false, value: { name: 'Mira', age: 18.5 } } },
      ],
      beforeYouCode: { input: 'Object ที่มี name และ age จาก JSON body', output: '{ ok, value: { name, age } }', example: '{ name: "  Nut  ", age: "18" } → ok true' },
      guideSteps: steps(
        ['อ่านค่าอย่างปลอดภัย', 'รองรับ input ที่ไม่มี field', 'input?.name ?? ""', 'request อาจไม่ครบ', 'ไม่มี exception เมื่อ name หาย'],
        ['จัดรูปชื่อ', 'แปลงเป็น string แล้ว trim', 'String(...).trim()', 'ตรวจค่าที่จะใช้จริง', 'name ไม่มีช่องว่างหัวท้าย'],
        ['แปลงอายุ', 'ใช้ Number โดยไม่ตัดข้อความปน', 'Number(input?.age)', '18x ต้องไม่กลายเป็น 18', 'age เป็น number หรือ NaN'],
        ['ตรวจทุกกฎ', 'รวม length, integer และ range', 'a && b && c', 'ทุกเงื่อนไขเป็นข้อบังคับ', 'ok เป็น boolean'],
        ['คืนค่าที่จัดรูป', 'ส่ง name และ age ชุดเดียวกับที่ตรวจ', '{ ok, value }', 'ลดช่องว่างระหว่าง validation กับ use', 'output ตรง contract'],
      ),
      simulation: { kind: 'profile-request', browser: { form: 'Profile' }, request: { method: 'PATCH', url: '/api/profile' }, server: { control: 'validation' }, response: { safeStatus: 200, unsafeStatus: 400 }, preview: { args: [{ name: '  Nut  ', age: '18' }], expected: { ok: true, value: { name: 'Nut', age: 18 } } } },
    }),
    labExercise({
      id: 'input-2-allowlist', title: 'รับเฉพาะ Sort ที่รองรับ', difficulty: 1, layer: 'server', concept: 'Allowlist',
      story: 'หน้ารายการส่ง sort ผ่าน query string และ Server รองรับเพียงสามค่า', objective: 'คืน newest, oldest หรือ popular เท่านั้น และใช้ newest เมื่อไม่รู้จัก', functionName: 'allowlistedSort',
      starterCode: `function allowlistedSort(value) {
  const allowed = ['newest', 'oldest', 'popular']
  const normalized = String(value).toLowerCase()
  const isAllowed = true // TODO: ตรวจ normalized ด้วย allowed.includes()

  if (isAllowed) {
    return normalized
  }

  return 'newest'
}`,
      solution: `function allowlistedSort(value) {
  const allowed = ['newest', 'oldest', 'popular']
  const normalized = String(value).toLowerCase()
  const isAllowed = allowed.includes(normalized)

  if (isAllowed) {
    return normalized
  }

  return 'newest'
}`,
      explanation: 'Allowlist ทำให้ค่าที่ไม่อยู่ใน contract ไม่ไหลต่อไปยัง query หรือ business logic', syntax: [['Array.includes()', 'ตรวจว่าค่าอยู่ในรายการที่อนุญาตหรือไม่']], hints: ['สร้างรายการค่าที่รองรับ', 'ใช้ fallback ที่ปลอดภัย'],
      learningContract: {
        securityDecision: 'รับเฉพาะค่า sort ที่อยู่ใน allowlist', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['Array.includes()'],
        insecureBehavior: 'Starter ส่งค่า sort ที่ผู้ใช้กำหนดต่อไปทุกค่า',
        secureBehavior: 'Server คืนเฉพาะ sort ใน allowlist หรือ newest',
      },
      tests: [
        { label: 'ยอมรับการเรียงยอดนิยม', args: ['popular'], expected: 'popular' },
        { label: 'จัดรูปตัวพิมพ์ใหญ่ก่อนตรวจ', args: ['OLDEST'], expected: 'oldest' },
        { label: 'ปฏิเสธค่าที่คล้ายคำสั่ง', args: ['name; DROP TABLE users'], expected: 'newest' },
      ],
      beforeYouCode: { input: 'query parameter sort', output: 'หนึ่งใน newest, oldest, popular', example: 'POPULAR → popular' },
      guideSteps: steps(
        ['กำหนด Allowlist', 'ระบุสามค่าที่รองรับ', "['newest', 'oldest', 'popular']", 'contract ต้องชัดเจน', 'มีเพียงสามค่า'],
        ['จัดรูปค่า', 'แปลงเป็น string และ lowercase', 'String(value ?? "").toLowerCase()', 'ลดรูปแบบซ้ำ', 'normalized คาดเดาได้'],
        ['ตรวจสมาชิก', 'ใช้ includes กับ allowlist', 'allowed.includes(normalized)', 'ไม่ใช้ blacklist', 'ได้ boolean'],
        ['กำหนด Fallback', 'ค่าที่ไม่รู้จักใช้ newest', "condition ? value : 'newest'", 'ไม่ส่งค่าดิบต่อ', 'ค่าร้ายถูกแทน'],
        ['คืนค่าปลอดภัย', 'คืนเฉพาะค่าจาก policy', 'return', 'downstream เชื่อ contract ได้', 'output อยู่ใน allowlist'],
      ),
      simulation: { kind: 'sort-query', browser: { control: 'Sort menu' }, request: { method: 'GET', url: '/api/posts?sort=popular' }, server: { control: 'allowlist' }, response: { body: 'sorted posts' }, preview: { args: ['name; DROP TABLE users'], expected: 'newest' } },
    }),
    labExercise({
      id: 'input-3-xss', title: 'แสดง Comment เป็นข้อความ', difficulty: 2, layer: 'browser', concept: 'Safe text sink',
      story: 'Comment API ส่งข้อความกลับมา Browser ต้องแสดงโดยไม่ตีความเป็น HTML', objective: 'แสดง Comment เป็นข้อความธรรมดาโดยไม่ตีความข้อมูลผู้ใช้เป็น HTML และรักษาข้อความเดิมไว้', functionName: 'renderCommentText',
      starterCode: `function renderCommentText(value) {
  const sink = 'innerHTML' // TODO: เปลี่ยนเป็น safe text sink
  return { sink, text: String(value) }
}`,
      solution: `function renderCommentText(value) {
  const sink = 'textContent'
  return { sink, text: String(value) }
}`,
      explanation: 'Sink คือจุดที่เขียนข้อมูลลงหน้าเว็บ innerHTML จะตีความข้อมูลเป็น HTML แต่ textContent จะแสดงข้อมูลเป็นข้อความและรักษาเครื่องหมาย < กับ > ไว้', syntax: [['Sink', 'จุดที่นำข้อมูลที่ยังไม่น่าเชื่อถือไปเขียนหรือแสดงผล'], ['innerHTML', 'Browser ตีความข้อมูลเป็นโครงสร้าง HTML'], ['textContent', 'Browser แสดงข้อมูลเป็นข้อความโดยไม่ตีความเป็น HTML']], hints: ['ไม่ต้องลบเครื่องหมาย < และ >', 'เปลี่ยน sink ไม่ใช่เปลี่ยนเนื้อหา'],
      learningContract: {
        securityDecision: 'แสดง comment ด้วย safe text sink', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['textContent'],
        insecureBehavior: 'Browser ตีความ comment เป็น HTML ผ่าน innerHTML',
        secureBehavior: 'Browser แสดง comment เป็นข้อความผ่าน textContent',
      },
      tests: [
        { label: 'ข้อความคล้าย Script ยังคงเป็นข้อความ', args: ['<script>alert(1)</script>'], expected: { sink: 'textContent', text: '<script>alert(1)</script>' } },
        { label: 'HTML tag ไม่ถูกสั่งให้ render', args: ['<b>Hello</b>'], expected: { sink: 'textContent', text: '<b>Hello</b>' } },
        { label: 'ตัวเลขถูกแปลงเป็นข้อความ', args: [42], expected: { sink: 'textContent', text: '42' } },
      ],
      beforeYouCode: { input: 'ข้อความ Comment จาก API', output: 'descriptor ของ safe text sink', example: '<b>Hello</b> → แสดง tag เป็นข้อความ' },
      guideSteps: steps(
        ['ระบุ Output Context', 'โจทย์ต้องการ plain text', 'textContent', 'การป้องกันขึ้นกับ context', 'ไม่ต้องรองรับ rich HTML'],
        ['เลือก Safe Sink', 'กำหนด sink เป็น textContent', "sink: 'textContent'", 'Browser ไม่ parse HTML', 'sink ถูกต้อง'],
        ['รักษาข้อมูล', 'แปลงค่าเป็น string', 'String(value)', 'ผู้ใช้ยังเห็นข้อความเดิม', 'tag ไม่ถูกลบ'],
        ['หลีกเลี่ยง innerHTML', 'ไม่สร้าง HTML execution path', 'ไม่ใช้ innerHTML', 'ลด XSS', 'ไม่มี HTML sink'],
        ['คืน Descriptor', 'ส่ง sink และ text', '{ sink, text }', 'simulation แสดงผลได้ปลอดภัย', 'output ครบสอง field'],
      ),
      simulation: { kind: 'xss', browser: { component: 'CommentList', unsafeSink: 'innerHTML', safeSink: 'textContent' }, request: { method: 'GET', url: '/api/comments' }, server: { responseType: 'JSON' }, response: { comment: '<script>alert(1)</script>' }, preview: { args: ['<script>alert(1)</script>'], expected: { sink: 'textContent', text: '<script>alert(1)</script>' } } },
    }),
    labExercise({
      id: 'input-4-sql', title: 'แยก SQL ออกจากข้อมูล', difficulty: 2, layer: 'server', concept: 'Parameterized query',
      story: 'Login lookup ต้องค้น email โดยไม่ต่อ input เข้า query', objective: 'ทำให้ข้อมูล Email ไม่สามารถเปลี่ยนโครงสร้าง SQL ที่ Server ใช้ค้นหาได้', functionName: 'buildUserLookup',
      starterCode: `function buildUserLookup(email) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const text = 'SELECT id, email FROM users WHERE email = ' + normalizedEmail // TODO: ใช้ ? placeholder
  const values = [] // TODO: แยก email ไปไว้ใน values
  return { text, values }
}`,
      solution: `function buildUserLookup(email) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const text = 'SELECT id, email FROM users WHERE email = ?'
  const values = [normalizedEmail]
  return { text, values }
}`,
      explanation: 'Database driver ผูก values แยกจาก SQL text ข้อมูลจึงไม่เปลี่ยนโครงสร้าง SQL template', syntax: [['SQL Template', 'SELECT id, email FROM users WHERE email = ?'], ['? placeholder', 'ตำแหน่งที่ database driver จะผูกหนึ่ง value'], ['Values', '["nut@example.com"]']], hints: ['SQL string ต้องคงที่', 'เก็บ email ใน values array'],
      learningContract: {
        securityDecision: 'แยก SQL template ออกจากข้อมูล', editablePoints: 2, starterCompleteness: 'practice', introducedSyntax: ['? placeholder', 'Values'],
        insecureBehavior: 'Starter ต่อ email เข้า SQL text โดยตรง',
        secureBehavior: 'SQL template คงที่และ email อยู่ใน values',
      },
      tests: [
        { label: 'แยก Email ปกติออกจาก SQL Text', args: [' NUT@EXAMPLE.COM '], expected: { text: 'SELECT id, email FROM users WHERE email = ?', values: ['nut@example.com'] } },
        { label: 'ข้อมูลคล้าย SQL ไม่เปลี่ยน Template', args: ["x' OR 1=1 --"], expected: { text: 'SELECT id, email FROM users WHERE email = ?', values: ["x' or 1=1 --"] } },
      ],
      beforeYouCode: { input: 'email จาก request', output: '{ text, values }', example: 'nut@example.com → SQL template + values' },
      guideSteps: steps(
        ['จัดรูป Email', 'trim และ lowercase', 'String(...).trim().toLowerCase()', 'lookup ใช้รูปแบบเดียว', 'ได้ normalizedEmail'],
        ['ตรึง Query', 'เขียน SQL โดยไม่มี input ต่อท้าย', 'WHERE email = ?', 'โครงสร้าง query คงที่', 'มี placeholder'],
        ['สร้าง Values', 'ใส่ email ใน array', 'values: [normalizedEmail]', 'แยก data จาก code', 'values มีหนึ่งค่า'],
        ['คืนสองส่วน', 'ส่ง text และ values', '{ text, values }', 'adapter ผูกค่าได้', 'contract ครบ'],
        ['ตรวจ Input ร้าย', 'template ต้องไม่เปลี่ยน', "x' OR 1=1 --", 'value ไม่เป็น SQL syntax', 'ข้อมูลอยู่เฉพาะ values'],
      ),
      simulation: { kind: 'sql', browser: { form: 'Login email' }, request: { method: 'POST', url: '/api/login' }, server: { adapter: 'mock database' }, response: { fields: ['id', 'email'] }, preview: { args: ["x' OR 1=1 --"], expected: { text: 'SELECT id, email FROM users WHERE email = ?', values: ["x' or 1=1 --"] } } },
    }),
    labExercise({
      id: 'input-5-path', title: 'จำกัดไฟล์ให้อยู่ในพื้นที่ดาวน์โหลด', difficulty: 2, layer: 'server', concept: 'Path traversal prevention',
      story: 'Download API รับชื่อไฟล์ แต่ต้องห้ามออกจาก directory ที่กำหนด', objective: 'อนุญาตเฉพาะชื่อไฟล์ที่อยู่ในพื้นที่ดาวน์โหลด และปฏิเสธชื่อที่พยายามออกนอกพื้นที่ด้วย .., / หรือ \\', functionName: 'resolveDownloadPath',
      starterCode: `function resolveDownloadPath(base, requested) {
  const root = String(base)
  const filename = String(requested)
  const containsTraversal = filename.includes('..')
  const containsSeparator = filename.includes('/') || filename.includes('\\\\')
  const isSafe = true // TODO: ปฏิเสธ traversal, separator และชื่อว่าง

  if (isSafe) {
    return { ok: true, path: root + '/' + filename }
  }

  return { ok: false, path: null }
}`,
      solution: `function resolveDownloadPath(base, requested) {
  const root = String(base)
  const filename = String(requested)
  const containsTraversal = filename.includes('..')
  const containsSeparator = filename.includes('/') || filename.includes('\\\\')
  const isSafe = filename.length > 0 && !containsTraversal && !containsSeparator

  if (isSafe) {
    return { ok: true, path: root + '/' + filename }
  }

  return { ok: false, path: null }
}`,
      explanation: 'การปฏิเสธชื่อว่าง, .., /, \\ และ absolute path มีเป้าหมายเดียวกัน คือให้ไฟล์อยู่ในพื้นที่ดาวน์โหลดที่ Server อนุญาต ระบบจริงควรใช้ path library, resolve แล้วตรวจ containment และใช้ allowlist ของไฟล์ที่เข้าถึงได้', syntax: [['Path Traversal', 'การใช้ชื่ออย่าง ../secret.txt เพื่อพยายามออกจาก directory ที่อนุญาต'], ['Folder separator', 'เครื่องหมาย / และ \\ ใช้แบ่ง folder ใน path'], ['Containment', 'ไฟล์ที่ร้องขอต้องอยู่ภายใน /srv/downloads'], ['filename.length > 0', 'ตรวจว่าชื่อไฟล์ไม่ว่าง'], ['&&', 'ทุกกฎความปลอดภัยต้องผ่านพร้อมกัน'], ['!', 'กลับค่าเพื่อปฏิเสธ pattern อันตราย']], hints: ['ปฏิเสธทั้ง / และ backslash', 'ห้าม .. ทุกตำแหน่ง'],
      learningContract: {
        securityDecision: 'ปฏิเสธชื่อไฟล์ที่ออกนอก download root', editablePoints: 1, starterCompleteness: 'practice', introducedSyntax: ['filename.length > 0', '&&', '!'],
        insecureBehavior: 'Starter ยอมรับชื่อไฟล์ที่ออกนอก download root',
        secureBehavior: 'ชื่อไฟล์ที่มี traversal หรือ separator ถูกปฏิเสธ',
      },
      tests: [
        { label: 'ยอมรับชื่อไฟล์ในพื้นที่ดาวน์โหลด', args: ['/srv/downloads', 'guide.pdf'], expected: { ok: true, path: '/srv/downloads/guide.pdf' } },
        { label: 'ปฏิเสธการย้อน Directory', args: ['/srv/downloads', '../secret.txt'], expected: { ok: false, path: null } },
        { label: 'ปฏิเสธ Path แบบ Windows', args: ['/srv/downloads', '..\\secret.txt'], expected: { ok: false, path: null } },
        { label: 'ปฏิเสธ Absolute Path', args: ['/srv/downloads', '/etc/passwd'], expected: { ok: false, path: null } },
      ],
      beforeYouCode: { input: 'base directory และชื่อไฟล์จาก URL', output: '{ ok, path }', example: '../secret.txt → ปฏิเสธ' },
      guideSteps: steps(
        ['จัดรูป Root', 'ลบ slash ท้ายหนึ่งตัว', "endsWith('/') และ slice(0, -1)", 'ป้องกัน slash ซ้ำ', 'root พร้อมต่อชื่อ'],
        ['อ่าน Filename', 'แปลงค่าที่รับเป็น string', 'String(requested ?? "")', 'ไม่ให้ null ทำให้พัง', 'filename คาดเดาได้'],
        ['ปฏิเสธ Traversal', 'ห้าม .. และ separators', "!filename.includes('..')", 'ไม่ให้ออกจาก root', 'safe เป็น false สำหรับ path'],
        ['ประกอบเมื่อปลอดภัย', 'ต่อ root กับ basename เท่านั้น', "root + '/' + filename", 'ไม่ประกอบ input ที่ไม่ผ่าน', 'ได้ path ภายใน root'],
        ['คืนผลปฏิเสธ', 'ใช้ path null เมื่อไม่ปลอดภัย', '{ ok: false, path: null }', 'downstream ไม่เปิดไฟล์', 'ผลลัพธ์ชัดเจน'],
      ),
      simulation: { kind: 'path', browser: { link: 'Download attachment' }, request: { method: 'GET', url: '/api/download?file=../secret.txt' }, server: { root: '/srv/downloads' }, response: { safeStatus: 200, unsafeStatus: 400 }, preview: { args: ['/srv/downloads', '../secret.txt'], expected: { ok: false, path: null } } },
    }),
  ],
}

const coachStepIds = {
  'input-1-validation': ['prepare-input', 'combine-validation', 'check-name', 'check-age', 'return-profile'],
  'input-2-allowlist': ['define-allowlist', 'normalize-sort', 'check-allowlist', 'fallback-sort', 'return-sort'],
  'input-3-xss': ['identify-context', 'choose-text-sink', 'preserve-text', 'avoid-html', 'return-descriptor'],
  'input-4-sql': ['read-email', 'normalize-email', 'separate-template', 'separate-values', 'return-query'],
  'input-5-path': ['normalize-root', 'read-filename', 'reject-traversal', 'build-safe-path', 'return-rejection'],
}

untrustedInputIsland.exercises.forEach((exercise) => {
  exercise.guide.steps = exercise.guide.steps.map((step, index) => ({
    ...step,
    id: coachStepIds[exercise.id][index],
    syntaxMeaning: `ใช้ ${step.syntax} เพื่อทำตามขั้นตอนนี้ แล้วสังเกตผลตาม checkpoint`,
  }))
})

const profileMission = untrustedInputIsland.exercises[0]
profileMission.guide.steps[0].instruction = 'โค้ดอ่าน name และ age เตรียมไว้แล้ว ไม่ต้องแก้ส่วนนี้'
profileMission.guide.steps[0].syntaxMeaning = 'String(input.name).trim() และ Number(input.age) จัดรูปค่าก่อนตรวจ; ส่วนนี้เตรียมไว้แล้ว'
profileMission.guide.steps[1].editablePointId = 'profile-validity'
profileMission.guide.steps[1].instruction = 'แก้ TODO ให้ name และ age ต้องผ่านพร้อมกัน'
profileMission.guide.steps[1].syntax = 'nameIsValid && ageIsValid'
profileMission.guide.steps[1].syntaxMeaning = '&& รับค่า boolean สองค่าและคืน true เมื่อทั้งคู่เป็น true'
profileMission.tests[1].guideStepId = 'combine-validation'

const allowlistMission = untrustedInputIsland.exercises[1]
allowlistMission.guide.steps[2].syntaxMeaning = 'allowed.includes(normalized) รับรายการและค่า; คืน true เมื่อพบค่า และ false เมื่อไม่พบ'

export { untrustedInputIsland }