import { defineScenarioPolicy } from '../../scenario-policy.js'

const make = (id, context, story, fields, secureExpression, text, accepted, rejected) => defineScenarioPolicy({
  id, context, story, fields, secureExpression,
  requirements: [{ id: 'policy', text }],
  accepted,
  rejected,
})

export const inputValidationScenarios = [
  make('input-validation-1', 'Profile API', 'ตรวจชื่อและอายุของโปรไฟล์', [
    { name: 'name', type: 'string' }, { name: 'age', type: 'number' },
  ], "typeof input.name === 'string' && input.name.trim().length >= 2 && Number.isInteger(input.age) && input.age >= 13", 'name ต้องยาวอย่างน้อย 2 และ age ต้องเป็นจำนวนเต็มตั้งแต่ 13',
  [{ label: 'โปรไฟล์ปกติ', kind: 'normal-valid', input: { name: 'Mock Learner', age: 20 } }, { label: 'อายุขอบล่าง', kind: 'boundary-equal', input: { name: 'Jo', age: 13 } }],
  [{ label: 'อายุต่ำกว่าขอบ', kind: 'boundary-below', input: { name: 'Jo', age: 12 } }, { label: 'age เป็นข้อความ', kind: 'wrong-type', input: { name: 'Jo', age: '13' } }, { label: 'ไม่มี age', kind: 'missing-field', input: { name: 'Jo' } }, { label: 'ชื่อสั้นเกิน', kind: 'policy-bypass', input: { name: 'X', age: 20 } }]),
  make('input-validation-2', 'Checkout Form', 'ตรวจจำนวนสินค้าและรหัสไปรษณีย์', [
    { name: 'quantity', type: 'number' }, { name: 'postalCode', type: 'string' },
  ], "Number.isInteger(input.quantity) && input.quantity >= 1 && input.quantity <= 10 && typeof input.postalCode === 'string' && /^\\d{5}$/.test(input.postalCode)", 'quantity ต้องเป็นจำนวนเต็ม 1–10 และ postalCode ต้องมีตัวเลข 5 หลัก',
  [{ label: 'คำสั่งซื้อปกติ', kind: 'normal-valid', input: { quantity: 2, postalCode: '10110' } }, { label: 'จำนวนขอบล่าง', kind: 'boundary-equal', input: { quantity: 1, postalCode: '10110' } }],
  [{ label: 'จำนวนเป็นศูนย์', kind: 'boundary-below', input: { quantity: 0, postalCode: '10110' } }, { label: 'จำนวนเป็นข้อความ', kind: 'wrong-type', input: { quantity: '2', postalCode: '10110' } }, { label: 'ไม่มีรหัสไปรษณีย์', kind: 'missing-field', input: { quantity: 2 } }, { label: 'เกินจำนวนที่อนุญาต', kind: 'policy-bypass', input: { quantity: 11, postalCode: '10110' } }]),
  make('input-validation-3', 'Support Ticket', 'ตรวจหัวข้อและข้อความแจ้งปัญหา', [
    { name: 'subject', type: 'string' }, { name: 'message', type: 'string' },
  ], "typeof input.subject === 'string' && input.subject.trim().length >= 5 && typeof input.message === 'string' && input.message.trim().length >= 20 && input.message.length <= 500", 'subject ต้องยาวอย่างน้อย 5 และ message ต้องยาว 20–500 ตัวอักษร',
  [{ label: 'Ticket ปกติ', kind: 'normal-valid', input: { subject: 'Login issue', message: 'I cannot sign in after resetting my password.' } }, { label: 'ข้อความขอบล่าง', kind: 'boundary-equal', input: { subject: 'Help!', message: '12345678901234567890' } }],
  [{ label: 'ข้อความสั้นเกิน', kind: 'boundary-below', input: { subject: 'Help!', message: 'too short' } }, { label: 'message ไม่ใช่ข้อความ', kind: 'wrong-type', input: { subject: 'Help!', message: 20 } }, { label: 'ไม่มี subject', kind: 'missing-field', input: { message: '12345678901234567890' } }, { label: 'ข้อความยาวเกิน', kind: 'policy-bypass', input: { subject: 'Help!', message: 'x'.repeat(501) } }]),
  make('input-validation-4', 'Partner Portal', 'ตรวจ partnerId และจำนวนที่นั่ง', [
    { name: 'partnerId', type: 'string' }, { name: 'seatCount', type: 'number' },
  ], "['partner-a', 'partner-b'].includes(input.partnerId) && Number.isInteger(input.seatCount) && input.seatCount >= 1 && input.seatCount <= 50", 'partnerId ต้องอยู่ใน allowlist และ seatCount ต้องเป็นจำนวนเต็ม 1–50',
  [{ label: 'Partner ที่อนุญาต', kind: 'normal-valid', input: { partnerId: 'partner-a', seatCount: 5 } }, { label: 'ที่นั่งขอบล่าง', kind: 'boundary-equal', input: { partnerId: 'partner-b', seatCount: 1 } }],
  [{ label: 'ที่นั่งเป็นศูนย์', kind: 'boundary-below', input: { partnerId: 'partner-a', seatCount: 0 } }, { label: 'จำนวนที่นั่งเป็นข้อความ', kind: 'wrong-type', input: { partnerId: 'partner-a', seatCount: '5' } }, { label: 'ไม่มี partnerId', kind: 'missing-field', input: { seatCount: 5 } }, { label: 'partner นอก allowlist', kind: 'policy-bypass', input: { partnerId: 'partner-root', seatCount: 5 } }]),
  make('input-validation-5', 'Developer Console', 'ตรวจคำสั่งและเวลาหมดอายุ', [
    { name: 'command', type: 'string' }, { name: 'timeoutSeconds', type: 'number' },
  ], "['status', 'health', 'version'].includes(input.command) && Number.isInteger(input.timeoutSeconds) && input.timeoutSeconds >= 1 && input.timeoutSeconds <= 30", 'command ต้องอยู่ใน allowlist และ timeoutSeconds ต้องเป็นจำนวนเต็ม 1–30',
  [{ label: 'คำสั่ง health', kind: 'normal-valid', input: { command: 'health', timeoutSeconds: 5 } }, { label: 'timeout ขอบล่าง', kind: 'boundary-equal', input: { command: 'status', timeoutSeconds: 1 } }],
  [{ label: 'timeout เป็นศูนย์', kind: 'boundary-below', input: { command: 'health', timeoutSeconds: 0 } }, { label: 'timeout เป็นข้อความ', kind: 'wrong-type', input: { command: 'health', timeoutSeconds: '5' } }, { label: 'ไม่มี command', kind: 'missing-field', input: { timeoutSeconds: 5 } }, { label: 'คำสั่งอันตราย', kind: 'policy-bypass', input: { command: 'delete-all', timeoutSeconds: 5 } }]),
]
