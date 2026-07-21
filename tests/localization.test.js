import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'

import * as uiCopyModule from '../src/ui-copy.js'

const { UI_COPY } = uiCopyModule
const getVictoryFeedback = uiCopyModule.getVictoryFeedback ?? (() => 'missing-victory-feedback')
import { finalProject, labs } from '../src/data/course.js'

const thaiText = /[\u0E00-\u0E7F]/
const expectedLabels = [
  'ข้อความที่คล้าย HTML ยังคงเป็นข้อความ', 'ตัวเลขถูกแปลงเป็นข้อความ', 'ข้อความว่างยังคงว่าง',
  'ตัดช่องว่างจากชื่อที่ถูกต้อง', 'ปฏิเสธชื่อที่มีตัวอักษรเดียว', 'ปฏิเสธชื่อที่ยาวเกิน 40 ตัวอักษร',
  'ยอมรับตัวเลขในรูปข้อความ', 'ปฏิเสธอายุที่ต่ำกว่าช่วง', 'ปฏิเสธข้อความที่ปนตัวอักษร', 'ปฏิเสธเลขทศนิยม',
  'ตัด role ที่ถูกปลอมเข้ามา', 'เติม bio ที่หายไป', 'แปลงค่าเป็นข้อความ',
  'แสดงข้อผิดพลาดการตรวจข้อมูลที่รู้จัก', 'แสดงข้อผิดพลาดข้อมูลหายที่รู้จัก', 'ซ่อน stack ภายในระบบ',
  'เข้าสู่ระบบสำเร็จ', 'บัญชีที่ไม่รู้จักใช้ข้อความกลาง', 'รหัสผ่านผิดใช้ข้อความกลาง',
  'ยอมรับ passphrase ที่ยาวพอ', 'ปฏิเสธรหัสผ่านสั้น', 'ปฏิเสธรหัสผ่านต้องห้าม', 'ปฏิเสธรหัสผ่านยาวเกิน 64 ตัวอักษร',
  'ไม่มีการล็อกจึงเข้าสู่ระบบได้', 'การล็อกที่ยังทำงานปิดกั้นการเข้าสู่ระบบ', 'การล็อกหมดอายุจึงเข้าสู่ระบบได้',
  'อุปกรณ์ใหม่ต้องใช้ MFA', 'การกระทำสำคัญต้องใช้ MFA', 'ความเสี่ยงสูงต้องใช้ MFA', 'การใช้งานทั่วไปไม่ต้องใช้ MFA',
  'ล้มเหลวครั้งแรกยังไม่ล็อก', 'ล้มเหลวครั้งที่สี่ยังไม่ล็อก', 'ล้มเหลวครั้งที่ห้าทำให้ถูกล็อก',
  'ผู้ไม่เข้าสู่ระบบอ่านเอกสารสาธารณะได้', 'เจ้าของอ่านเอกสารส่วนตัวได้', 'สมาชิกคนอื่นถูกปฏิเสธ', 'ผู้ดูแลอ่านเอกสารส่วนตัวได้',
  'เจ้าของแก้เอกสารที่ใช้งานอยู่ได้', 'เจ้าของแก้เอกสารที่เก็บถาวรไม่ได้', 'ผู้ใช้อื่นถูกปฏิเสธ', 'ผู้ดูแลแก้เอกสารที่เก็บถาวรได้',
  'สมาชิกดูข้อมูลได้', 'สมาชิกแก้ไขไม่ได้', 'บรรณาธิการแก้ไขได้', 'ผู้ดูแลลบได้', 'role ที่ไม่รู้จักถูกปฏิเสธ',
  'ผู้ไม่เข้าสู่ระบบเห็นเฉพาะข้อมูลสาธารณะ', 'สมาชิกเห็นข้อมูลของตนและข้อมูลสาธารณะ', 'ผู้ดูแลเห็นข้อมูลทั้งหมด',
  'แผนกและระดับสิทธิ์ตรงกัน', 'ระดับสิทธิ์ต่ำถูกปฏิเสธ', 'คนละแผนกถูกปฏิเสธ', 'การกระทำที่ไม่ใช่การดูถูกปฏิเสธ', 'ผู้ดูแลได้รับอนุญาต',
  'Session ใช้งานได้ก่อนหมดอายุ', 'Session หมดอายุที่ขอบเขตเวลา', 'ผู้ไม่ยืนยันตัวตนถูกปฏิเสธ', 'ไม่มี Session จึงถูกปฏิเสธ',
  'Cookie สำหรับ Production', 'Cookie สำหรับเครื่องเรียนรู้',
  'เปลี่ยน Session ID ตอนเข้าสู่ระบบ', 'เปลี่ยน Session ID เมื่อ role เปลี่ยน', 'เปลี่ยน Session ID เมื่อรหัสผ่านเปลี่ยน', 'ไม่เปลี่ยน Session ID เมื่อดูหน้า',
  'ล้าง Session ที่มีข้อมูลครบ', 'คืนรูปแบบสะอาดเสมอ',
  'POST ที่ใช้ Cookie ต้องป้องกัน CSRF', 'delete ตัวพิมพ์เล็กต้องป้องกัน CSRF', 'GET ไม่เปลี่ยนข้อมูล', 'ไม่มีการยืนยันตัวตนด้วย Cookie',
  'ลบข้อมูลลับทั้งหมด', 'เก็บบริบทที่ปลอดภัย',
  'ข้อผิดพลาดการตรวจข้อมูลเป็น 400', 'ไม่พบข้อมูลเป็น 404', 'รายละเอียดภายในยังถูกซ่อน',
  'Origin ตรงกันจึงได้รับอนุญาต', 'suffix ของผู้โจมตีถูกปฏิเสธ', 'scheme ต่างกันถูกปฏิเสธ',
  'ช่องโหว่ระดับวิกฤตปิดกั้นการใช้งาน', 'Package ที่ไม่มีผู้ดูแลต้องตรวจสอบ', 'เวอร์ชันที่ไม่ล็อกต้องตรวจสอบ', 'Package ที่แข็งแรงได้รับอนุญาต',
  'ตัด password และ token', 'ใช้ตัวตนแบบไม่ระบุชื่อ',
  'Session หมดอายุคืน 401', 'สมาชิกดูเอกสารของทีมได้', 'เจ้าของแก้เอกสารส่วนตัวได้', 'สมาชิกคนอื่นแก้ไขไม่ได้', 'เฉพาะผู้ดูแลเท่านั้นที่ลบได้', 'ผู้ดูแลลบได้', 'การกระทำที่ไม่รู้จักถูกปฏิเสธโดยค่าเริ่มต้น',
]

test('every UI copy value contains Thai text', () => {
  for (const value of Object.values(UI_COPY)) {
    assert.match(value, thaiText)
  }
})

test('every exercise and Final Project test label contains Thai text', () => {
  const activities = [...labs.flatMap((lab) => lab.exercises), finalProject]

  for (const activity of activities) {
    for (const testCase of activity.tests) {
      assert.match(testCase.label, thaiText, `${activity.id}: ${testCase.label}`)
    }
  }
})
test('uses the approved activity-ordered Thai test labels', () => {
  const activities = [...labs.flatMap((lab) => lab.exercises), finalProject]
  const actualLabels = activities.flatMap((activity) => activity.tests.map((testCase) => testCase.label))

  assert.deepEqual(actualLabels, expectedLabels)
})
test('distinguishes a new reward from an already-cleared rerun', () => {
  assert.equal(getVictoryFeedback(true, false), 'รับ +100 XP')
  assert.equal(getVictoryFeedback(true, true), 'รับ +500 XP')
  assert.equal(getVictoryFeedback(false, false), 'ภารกิจนี้ผ่านแล้ว — รอบนี้ไม่ได้รับ XP เพิ่ม')
  assert.equal(getVictoryFeedback(false, true), 'ภารกิจนี้ผ่านแล้ว — รอบนี้ไม่ได้รับ XP เพิ่ม')

  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /newlyCompleted:\s*!isComplete/)
  assert.match(app, /getVictoryFeedback\(result\.newlyCompleted, project\)/)
})