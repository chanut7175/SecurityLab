import { islandGuides } from './islands/index.js'

function s(title, instruction, syntax, why, checkpoint) {
  return { title, instruction, syntax, why, checkpoint }
}

function g(mode, beforeYouCode, steps) {
  return { mode, beforeYouCode, steps }
}

const legacyCourseGuides = {
  '1-1': g('walkthrough', {
    input: 'รับ input ได้ทุกชนิด เช่น ข้อความ ตัวเลข หรือข้อความที่หน้าตาเหมือน HTML',
    output: 'คืนค่าเดิมในรูป string เพื่อให้ส่วนแสดงผลนำไปใช้เป็นข้อมูล ไม่ใช่คำสั่ง',
    example: '<b>Hello</b> → "<b>Hello</b>"',
  }, [
    s('รู้จัก parameter input', 'ดูคำว่า input ในวงเล็บของฟังก์ชัน ค่านี้คือข้อมูลที่ผู้เรียกส่งเข้ามา', 'function renderSafeText(input)', 'เราต้องรู้ว่าข้อมูลภายนอกเข้าระบบตรงไหนก่อนจะป้องกันได้', 'เมื่อเรียก renderSafeText(42) ค่า input จะเป็น 42'),
    s('แปลงค่าให้เป็นข้อความ', 'ใช้ String(input) เพื่อให้ผลลัพธ์มีชนิดเป็น string เสมอ', 'String(input)', 'ชนิดข้อมูลที่แน่นอนทำให้ส่วนแสดงผลจัดการค่าได้คาดเดาง่าย', 'String(42) ให้ค่า "42"'),
    s('ส่งผลลัพธ์กลับ', 'วางค่าที่แปลงแล้วหลังคำสั่ง return', 'return String(input)', 'ฟังก์ชันต้องส่งคำตอบกลับไปให้โค้ดส่วนที่เรียกใช้', 'renderSafeText("Hi") ได้ "Hi"'),
    s('สังเกตว่าไม่มีการรัน HTML', 'ตรวจว่าโค้ดไม่ได้ใช้ innerHTML หรือคำสั่ง execute ใด ๆ', 'ข้อความ ≠ โค้ด', 'การเก็บ input เป็นข้อความลดโอกาสที่ข้อมูลผู้ใช้จะกลายเป็นคำสั่ง', 'ข้อความ <b>Hello</b> ยังมี < และ > ครบ'),
    s('กด Compile & Test', 'ลองรันตัวอย่างแล้วอ่านผลของ input ทั้งสามแบบ', '▶ Compile & Test', 'ผลทดสอบยืนยันว่าฟังก์ชันรักษาข้อมูลและชนิดผลลัพธ์ได้', 'HTML-like text ตัวเลข และข้อความว่างผ่านทั้งหมด'),
  ]),
  '1-2': g('practice', {
    input: 'รับ value ซึ่งอาจเป็นชื่อที่มีช่องว่างหัวท้ายหรือเป็นค่าชนิดอื่น',
    output: 'คืน { ok, value } โดย value เป็นชื่อที่จัดรูปแล้ว และ ok บอกว่าความยาวอยู่ในช่วง 2–40 หรือไม่',
    example: '"  Mira  " → { ok: true, value: "Mira" }',
  }, [
    s('สร้างตัวแปร normalized', 'ประกาศ const ชื่อ normalized เพื่อเก็บค่าที่จะใช้ตรวจและส่งกลับ', 'const normalized = ...', 'การใช้ค่ากลางค่าเดียวป้องกันการตรวจค่าหนึ่งแต่บันทึกอีกค่าหนึ่ง', 'มีตัวแปร normalized ภายในฟังก์ชัน'),
    s('แปลง value เป็น string', 'ใส่ String(value) ทางขวาของเครื่องหมายเท่ากับ', 'String(value)', 'input อาจเป็นตัวเลข การแปลงก่อนทำให้เรียก string method ได้', 'value 7 กลายเป็น "7"'),
    s('ตัดช่องว่างหัวท้าย', 'ต่อ .trim() หลัง String(value)', 'String(value).trim()', 'กฎความยาวควรตรวจชื่อจริง ไม่ควรนับช่องว่างหัวท้าย', '"  Mira  " กลายเป็น "Mira"'),
    s('ตรวจช่วงความยาว', 'สร้าง const ok แล้วเชื่อม >= 2 กับ <= 40 ด้วย &&', 'const ok = length >= 2 && length <= 40', 'ชื่อต้องผ่านทั้งค่าต่ำสุดและค่าสูงสุด', 'ชื่อ 1 ตัวเป็น false ส่วน 2–40 ตัวเป็น true'),
    s('คืน object ตามสัญญา', 'คืน ok พร้อม value ที่ชี้ไปยัง normalized', 'return { ok, value: normalized }', 'ผู้เรียกต้องได้ทั้งผลตรวจและค่าที่จัดรูปแล้ว', 'output มี key ok และ value ครบ'),
  ]),
  '1-3': g('practice', {
    input: 'รับ value ซึ่งอาจเป็นตัวเลขหรือข้อความ เช่น "18", 12 หรือ "18x"',
    output: 'คืน true เฉพาะจำนวนเต็มตั้งแต่ 13 ถึง 120',
    example: '"18" → true, "18x" → false',
  }, [
    s('สร้างตัวแปร age', 'ประกาศ const age เพื่อเก็บค่าตัวเลขหลังการแปลง', 'const age = ...', 'ชื่อที่ชัดช่วยแยก input ดิบจากค่าที่พร้อมตรวจ', 'ภายในฟังก์ชันมีตัวแปร age'),
    s('แปลงด้วย Number', 'ใช้ Number(value) แทน parseInt', 'Number(value)', 'Number ทำให้ข้อความปนตัวเลขอย่าง "18x" เป็น NaN แทนการรับบางส่วน', '"18" เป็น 18 แต่ "18x" เป็น NaN'),
    s('ยืนยันว่าเป็นจำนวนเต็ม', 'เรียก Number.isInteger(age)', 'Number.isInteger(age)', 'ช่วงอายุไม่ควรรับทศนิยม และ NaN ต้องไม่ผ่าน', '18 ผ่าน ส่วน 18.5 และ NaN ไม่ผ่าน'),
    s('ตรวจขอบเขตอายุ', 'เพิ่มเงื่อนไข age >= 13 และ age <= 120', 'age >= 13 && age <= 120', 'validation ต้องตรวจ business range หลังตรวจชนิด', '13 และ 120 ผ่าน แต่ 12 และ 121 ไม่ผ่าน'),
    s('คืนผลรวมทุกเงื่อนไข', 'เชื่อม integer และช่วงด้วย && แล้ว return', 'return isInteger && inRange', 'ถ้าเงื่อนไขใดไม่ผ่าน คำตอบต้องเป็น false', 'ผลลัพธ์สุดท้ายเป็น boolean'),
  ]),
  '1-4': g('practice', {
    input: 'รับ object โปรไฟล์ที่อาจมี displayName, bio และ field แปลกปลอมอย่าง role',
    output: 'คืน object ใหม่ที่มีเพียง displayName และ bio ในรูป string',
    example: '{ displayName: "Mira", role: "admin" } → { displayName: "Mira", bio: "" }',
  }, [
    s('สร้าง object ใหม่', 'เริ่ม return ด้วยวงเล็บปีกกาใหม่ ห้าม return input เดิม', 'return { ... }', 'object ใหม่เป็น allowlist ที่กำหนด field ได้ชัด', 'output ไม่ใช่ object ก้อนเดิม'),
    s('เลือกรับ displayName', 'กำหนด key displayName และอ่านเฉพาะ input.displayName', 'displayName: String(input.displayName ?? "")', 'การเลือก field ทีละตัวป้องกัน mass assignment', 'displayName เป็น string เสมอ'),
    s('เลือกรับ bio', 'ทำแบบเดียวกันกับ bio และใช้ค่าว่างเมื่อไม่มี', 'bio: String(input.bio ?? "")', 'fallback ทำให้ shape ของ output คงที่', 'เมื่อไม่มี bio จะได้ bio: ""'),
    s('ไม่คัดลอก role', 'อย่าใช้ spread operator กับ input และอย่าเพิ่ม key role', 'ไม่ใช้ { ...input }', 'ผู้ใช้ต้องไม่ยกระดับสิทธิ์ด้วย field ที่ UI ไม่แสดง', 'แม้ input มี role แต่ output ไม่มี'),
    s('ตรวจ object สอง field', 'ปิด object และตรวจว่ามีเพียง field ที่อนุญาต', 'Object.keys(result)', 'allowlist ตรวจสอบง่ายกว่าการลบ field ต้องห้ามภายหลัง', 'test forged role ผ่านโดย role หายไป'),
  ]),
  '1-5': g('practice', {
    input: 'รับ error ที่อาจมี code, message, stack หรือข้อมูลระบบภายใน',
    output: 'คืนข้อความภาษาไทยจาก allowlist หรือข้อความกลาง',
    example: '{ code: "DB_DOWN", message: "password=secret" } → "เกิดข้อผิดพลาด กรุณาลองใหม่"',
  }, [
    s('สร้างตารางข้อความสาธารณะ', 'ประกาศ object messages ภายในฟังก์ชัน', 'const messages = { ... }', 'การแยก public message ควบคุมข้อมูลที่เปิดเผยได้', 'messages มีเฉพาะ code ที่อนุญาต'),
    s('เพิ่ม code ที่รู้จัก', 'ใส่ VALIDATION_FAILED และ NOT_FOUND พร้อมข้อความผู้ใช้', 'VALIDATION_FAILED: "ข้อมูลไม่ถูกต้อง"', 'เฉพาะกรณีที่ออกแบบไว้แล้วจึงควรแสดงรายละเอียด', 'ค้นหา known code แล้วได้ข้อความไทย'),
    s('อ่าน code อย่างปลอดภัย', 'ใช้ error?.code เพื่อรองรับ error ที่ไม่มีค่า', 'messages[error?.code]', 'optional chaining ป้องกันฟังก์ชันพังขณะจัดการ error', 'เมื่อไม่มี error ค่า lookup เป็น undefined'),
    s('กำหนด fallback', 'ใช้ ?? ตามด้วยข้อความกลางที่ไม่เผยระบบ', 'knownMessage ?? "เกิดข้อผิดพลาด กรุณาลองใหม่"', 'unknown error อาจมี secret หรือ stack จึงต้อง fail safely', 'DB_DOWN ได้ข้อความกลาง'),
    s('คืนเฉพาะข้อความที่เลือก', 'return ผลจาก allowlist/fallback โดยไม่แตะ message หรือ stack', 'return publicMessage', 'การไม่อ่านรายละเอียดลับลดโอกาสหลุดทาง response', 'output ไม่มี password, SQL หรือ path'),
  ]),
  '2-1': g('walkthrough', {
    input: 'รับ boolean accountExists และ passwordMatches จากระบบจำลอง',
    output: 'คืน object ผลยืนยันตัวตน โดยทุก failure ใช้ข้อความเดียวกัน',
    example: 'true, true → { ok: true, message: "เข้าสู่ระบบสำเร็จ" }',
  }, [
    s('อ่าน input สองค่า', 'accountExists บอกว่ามีบัญชี และ passwordMatches บอกว่ารหัสตรง', 'function authenticationResult(accountExists, passwordMatches)', 'แยกความหมาย input ช่วยอ่านเงื่อนไขได้ถูก', 'ทั้งสองค่าเป็น boolean'),
    s('ยืนยันว่าทั้งคู่เป็น true', 'ใช้ === true กับทั้งสองค่าและเชื่อมด้วย &&', 'accountExists === true && passwordMatches === true', 'authentication สำเร็จเมื่อหลักฐานครบทุกส่วน', 'ถ้าค่าใด false ผลเป็น false'),
    s('รวมข้อความ failure', 'ทุกกรณีล้มเหลวคืนข้อความกลางเดียวกัน', '"ข้อมูลเข้าสู่ระบบไม่ถูกต้อง"', 'ไม่บอกผู้โจมตีว่าบัญชีมีอยู่จริงหรือไม่', 'false,true และ true,false ได้ข้อความเดียวกัน'),
    s('สร้าง response สำเร็จ', 'เมื่อ authenticated เป็น true ให้คืน ok true', '{ ok: true, message: "เข้าสู่ระบบสำเร็จ" }', 'ผู้เรียกได้ response shape ที่คาดเดาได้', 'true,true ได้ ok: true'),
    s('กด Compile เปรียบเทียบ', 'อ่าน test สามสถานการณ์และสังเกต failure message', '▶ Compile & Test', 'ตัวอย่างนี้เน้นป้องกัน account enumeration', 'ทุก failure มีข้อความเดียวกัน'),
  ]),
  '2-2': g('practice', {
    input: 'รับ password และ array blocked ที่เก็บรหัสผ่านต้องห้าม',
    output: 'คืน true เมื่อเป็น string ยาว 15–64 และไม่อยู่ใน blocklist',
    example: '"this-is-a-long-passphrase", [] → true',
  }, [
    s('ตรวจชนิด password', 'เริ่มด้วย typeof password === "string"', 'typeof password === "string"', 'ต้องตรวจชนิดก่อนอ่าน length หรือเรียก method', 'ค่าที่ไม่ใช่ string ได้ false'),
    s('ตรวจช่วงความยาว', 'กำหนด length ตั้งแต่ 15 ถึง 64', 'length >= 15 && length <= 64', 'passphrase ยาวต้านการเดา และเพดานควบคุม input ผิดปกติ', '15 และ 64 ผ่านข้อนี้'),
    s('จัดรูปเพื่อเทียบ', 'สร้างค่าตัวพิมพ์เล็กด้วย toLowerCase()', 'password.toLowerCase()', 'จับค่าต้องห้ามแม้เปลี่ยนตัวพิมพ์ใหญ่เล็ก', '"PASSWORD" กลายเป็น "password"'),
    s('ตรวจว่าไม่ถูก block', 'ใช้ blocked.includes แล้วกลับผลด้วย !', '!blocked.includes(normalized)', 'รหัสผ่านพบบ่อยไม่ควรผ่านแม้ยาวพอ', 'ค่าที่อยู่ในรายการทำให้เงื่อนไข false'),
    s('รวมเงื่อนไข', 'เชื่อม type, length และ blocklist ด้วย &&', 'return isString && validLength && notBlocked', 'ต้องผ่านทุกกฎพร้อมกัน', 'output เป็น boolean เท่านั้น'),
  ]),
  '2-3': g('practice', {
    input: 'รับ state ที่อาจมี lockedUntil และ now เป็น timestamp ปัจจุบัน',
    output: 'คืน true เมื่อยังลอง login ได้ และ false ขณะยังล็อก',
    example: '{ lockedUntil: 5000 }, 3000 → false',
  }, [
    s('ตรวจว่ามี state', 'ใช้ guard ก่อนอ่าน property', 'if (!state) ...', 'ป้องกันการอ่าน property จาก undefined', 'ฟังก์ชันไม่ throw เมื่อ state หาย'),
    s('อ่าน lockedUntil', 'เก็บ state.lockedUntil ในตัวแปร', 'const lockedUntil = state.lockedUntil', 'ชื่อชัดช่วยไม่สับสนกับ now', 'ค่าเป็น timestamp หรือค่าว่าง'),
    s('อนุญาตเมื่อไม่มี lock', 'ถ้า lockedUntil ไม่มีค่า ให้คืน true', 'if (!lockedUntil) return true', 'บัญชีปกติไม่ควรถูกปฏิเสธ', 'state ที่ไม่ล็อกผ่านทันที'),
    s('เปรียบเทียบเวลา', 'อนุญาตเมื่อ now >= lockedUntil', 'now >= lockedUntil', 'เวลาเท่ากำหนดถือว่าล็อกสิ้นสุด', 'ก่อนกำหนด false ถึงกำหนด true'),
    s('คืน boolean', 'return ผลเปรียบเทียบโดยตรง', 'return now >= lockedUntil', 'ผู้เรียกตัดสินต่อจากค่าที่แน่นอน', 'ทุกเส้นทางคืน true/false'),
  ]),
  '2-4': g('practice', {
    input: 'รับ context ที่มี riskScore, newDevice และ privilegedAction',
    output: 'คืน true เมื่อมีความเสี่ยงอย่างน้อยหนึ่งข้อที่ต้องขอ MFA',
    example: '{ riskScore: 80, newDevice: false, privilegedAction: false } → true',
  }, [
    s('อ่านคะแนนความเสี่ยง', 'สร้างเงื่อนไข riskScore >= 70', 'context.riskScore >= 70', 'เกณฑ์ต้องรวมค่า 70 ตามนโยบาย', 'คะแนน 70 ขึ้นไปเป็น true'),
    s('ตรวจอุปกรณ์ใหม่', 'เปรียบเทียบ newDevice กับ true', 'context.newDevice === true', 'อุปกรณ์ใหม่ควรยืนยันตัวตนเพิ่ม', 'เฉพาะ boolean true จึงผ่าน'),
    s('ตรวจ action สำคัญ', 'เปรียบเทียบ privilegedAction กับ true', 'context.privilegedAction === true', 'งานที่เพิ่มสิทธิ์ต้องมีหลักฐานเพิ่ม', 'action สำคัญเป็น true'),
    s('รวมด้วย OR', 'เชื่อมสามเงื่อนไขด้วย ||', 'highRisk || newDevice || privilegedAction', 'MFA ทำงานเมื่อพบสัญญาณใดสัญญาณหนึ่ง', 'มี true หนึ่งค่าก็ได้ true'),
    s('คืนคำตัดสิน', 'return expression ที่รวมแล้ว', 'return needsMfa', 'ผล boolean นำไปบังคับ MFA ต่อได้', 'ไม่มีความเสี่ยงทั้งสามได้ false'),
  ]),
  '2-5': g('practice', {
    input: 'รับ attempts เดิมและ timestamp now',
    output: 'คืน state ใหม่ที่เพิ่ม attempts และตั้ง lockedUntil 5 นาทีเมื่อครบ 5 ครั้ง',
    example: '4, 1000 → { attempts: 5, lockedUntil: 301000 }',
  }, [
    s('คำนวณจำนวนครั้งใหม่', 'สร้าง nextAttempts จาก attempts + 1', 'const nextAttempts = attempts + 1', 'ต้องตัดสินจากจำนวนหลัง failure ปัจจุบัน', 'attempts 4 ทำให้ nextAttempts 5'),
    s('ใช้ค่าเดียวกัน', 'ใช้ nextAttempts ทั้งตรวจ threshold และใส่ output', 'nextAttempts', 'ลดโอกาสใช้เลขคนละค่าระหว่างเงื่อนไขกับ state', 'output ตรงกับค่าที่ใช้ตัดสิน'),
    s('ตรวจ threshold', 'สร้างเงื่อนไข nextAttempts >= 5', 'nextAttempts >= 5', 'ต้องล็อกทันทีเมื่อถึงเกณฑ์', 'ครั้งที่ 5 ทำให้เงื่อนไข true'),
    s('คำนวณเวลาหมดล็อก', 'เมื่อถึงเกณฑ์ ใช้ now + 300000', 'now + 300000', 'ห้านาทีเท่ากับ 300000 milliseconds', 'now 1000 ได้ 301000'),
    s('ใช้ null เมื่อไม่ล็อก', 'ถ้ายังไม่ถึงเกณฑ์ให้ lockedUntil เป็น null', 'condition ? timestamp : null', 'null สื่อชัดว่าไม่มีเวลาล็อก', 'ต่ำกว่า 5 ได้ null'),
    s('คืน state ใหม่', 'สร้าง object attempts และ lockedUntil โดยไม่แก้ค่าเดิม', 'return { attempts: nextAttempts, lockedUntil }', 'immutable state ตรวจสอบง่าย', 'output มีสอง key ตามสัญญา'),
  ]),
  '3-1': g('walkthrough', {
    input: 'รับ user และ document ที่มี id, role และ ownerId',
    output: 'คืน true เฉพาะเจ้าของเอกสารหรือ admin',
    example: '{ id: "u1", role: "member" }, { ownerId: "u1" } → true',
  }, [
    s('ปฏิเสธข้อมูลที่ขาด', 'ดู guard ที่คืน false เมื่อไม่มี user หรือ document', 'if (!user || !document) return false', 'authorization ที่ข้อมูลไม่ครบต้อง fail closed', 'input ที่ขาดได้ false ทันที'),
    s('ตรวจบทบาท admin', 'เปรียบเทียบ user.role กับ "admin" แบบเข้มงวด', 'user.role === "admin"', 'admin เป็นกฎอนุญาตที่ชัดเจน ไม่ใช่ค่า truthy ทั่วไป', 'role admin ทำให้ isAdmin true'),
    s('ตรวจความเป็นเจ้าของ', 'เทียบ user.id กับ document.ownerId', 'user.id === document.ownerId', 'สิทธิ์เจ้าของต้องผูกกับ resource ปัจจุบัน', 'id ตรงกันทำให้ isOwner true'),
    s('รวมกฎอนุญาต', 'ใช้ || ระหว่าง isAdmin และ isOwner', 'isAdmin || isOwner', 'ผ่านได้เมื่อเข้าเงื่อนไขใดเงื่อนไขหนึ่งที่นโยบายระบุ', 'สมาชิกคนอื่นได้ false'),
    s('กด Compile อ่านเคส deny', 'สังเกต test ที่ไม่มี document และสมาชิกคนอื่น', '▶ Compile & Test', 'authorization ที่ดีต้องทดสอบ denial paths ด้วย', 'ทุกเคสที่ไม่เข้า policy ถูกปฏิเสธ'),
  ]),
  '3-2': g('practice', {
    input: 'รับ user และ document พร้อม ownerId และ status',
    output: 'คืน true เมื่อ admin หรือเจ้าของกำลังแก้เอกสารที่ไม่ archived',
    example: 'owner + { status: "draft" } → true',
  }, [
    s('guard ข้อมูลสำคัญ', 'คืน false เมื่อ user หรือ document ไม่มี', 'if (!user || !document) return false', 'ข้อมูลไม่ครบไม่ควรได้รับสิทธิ์', 'missing input ได้ false'),
    s('อนุญาต admin', 'ตรวจ role admin เป็นกฎแรก', 'if (user.role === "admin") return true', 'ทำให้ policy อ่านจากสิทธิ์สูงสุดลงมา', 'admin ผ่านโดยไม่ขึ้นกับ owner'),
    s('ตรวจเจ้าของ', 'เปรียบเทียบ user.id กับ ownerId', 'user.id === document.ownerId', 'สมาชิกทั่วไปแก้ได้เฉพาะ resource ของตัวเอง', 'id ไม่ตรงทำให้ false'),
    s('ตรวจสถานะเอกสาร', 'ยืนยันว่า status ไม่ใช่ archived', 'document.status !== "archived"', 'เอกสารปิดแล้วไม่ควรถูกแก้ผ่านทางปกติ', 'owner ของ draft ผ่าน แต่ archived ไม่ผ่าน'),
    s('รวม owner และ status', 'ใช้ && แล้วคืนผล โดยเคสอื่นเป็น false', 'return isOwner && isEditable', 'ต้องผ่านทั้งความเป็นเจ้าของและสถานะ', 'สมาชิกอื่นหรือ archived ได้ false'),
  ]),
  '3-3': g('practice', {
    input: 'รับ user ที่มี role และ action ที่ต้องการทำ',
    output: 'คืน boolean จาก permission map และปฏิเสธ role/action ที่ไม่รู้จัก',
    example: '{ role: "editor" }, "edit" → true',
  }, [
    s('สร้าง permissions map', 'กำหนด object ที่ key เป็น role และ value เป็น array action', 'const permissions = { ... }', 'policy รวมอยู่จุดเดียว อ่านและตรวจสอบง่าย', 'แต่ละ role มีรายการ action ชัดเจน'),
    s('เลือกรายการตาม role', 'อ่าน permissions[user?.role]', 'permissions[user?.role]', 'optional chaining รองรับ user ที่หายโดยไม่ throw', 'role ไม่รู้จักได้ undefined'),
    s('ตรวจ action ในรายการ', 'เรียก includes(action) เมื่อรายการมีอยู่', 'allowedActions?.includes(action)', 'exact membership ป้องกันการเดาจากชื่อ action คล้ายกัน', 'action ตรงรายการได้ true'),
    s('ปฏิเสธค่าไม่รู้จัก', 'ต่อ ?? false ท้าย expression', 'result ?? false', 'authorization ต้อง deny by default', 'missing role/action ได้ false'),
    s('คืน boolean เดียว', 'return ผลจาก lookup โดยไม่คืน array', 'return allowed ?? false', 'ผู้เรียกต้องได้คำตัดสิน ไม่ใช่รายละเอียด policy', 'output เป็น true/false'),
  ]),
  '3-4': g('practice', {
    input: 'รับ user และ records ที่มี visibility กับ ownerId',
    output: 'คืน array ใหม่ที่มีเฉพาะ record ที่ user มองเห็นได้',
    example: 'guest + [public, private] → [public]',
  }, [
    s('เริ่มด้วย filter', 'เรียก records.filter และรับ record ใน callback', 'records.filter((record) => ...)', 'filter สร้างรายการใหม่โดยไม่แก้ array ต้นฉบับ', 'จำนวน output ไม่เกิน input'),
    s('อนุญาต public ก่อน', 'ถ้า visibility เป็น public ให้ callback คืน true', 'record.visibility === "public"', 'ข้อมูลสาธารณะไม่ต้องพึ่ง identity', 'guest ยังเห็น public'),
    s('ตรวจว่ามี user', 'ก่อนอ่าน id หรือ role ต้องยืนยัน user', 'user && (...)', 'guest ต้องไม่ทำให้ callback throw', 'private record กับ guest ได้ false'),
    s('ตรวจ owner หรือ admin', 'เทียบ ownerId และ role ภายในวงเล็บ', 'isOwner || isAdmin', 'private data ผ่านได้เฉพาะกฎที่กำหนด', 'เจ้าของ/admin เห็น private'),
    s('คืน predicate', 'รวม public กับ private policy แล้วคืน boolean', 'return isPublic || canSeePrivate', 'filter ใช้ boolean ของแต่ละ record ในการตัดสิน', 'output ไม่มี record ที่ไม่ได้รับสิทธิ์'),
  ]),
  '3-5': g('practice', {
    input: 'รับ user, resource และ action พร้อม department/clearance',
    output: 'คืน true เมื่อ admin หรือสมาชิกที่ตรง attributes ขอ view เท่านั้น',
    example: 'same department + sufficient clearance + "view" → true',
  }, [
    s('guard input', 'ปฏิเสธเมื่อ user, resource หรือ action ขาด', 'if (!user || !resource || !action) return false', 'ABAC ต้องมี attributes ครบก่อนตัดสิน', 'ข้อมูลขาดได้ false'),
    s('ให้ admin ผ่านอย่างชัดเจน', 'ตรวจ role admin ก่อนกฎสมาชิก', 'if (user.role === "admin") return true', 'กฎพิเศษควรเขียนตรงไปตรงมา', 'admin ได้ true'),
    s('จำกัด action', 'สมาชิกทั่วไปทำได้เฉพาะ view', 'if (action !== "view") return false', 'deny action อื่นก่อนตรวจ attributes', 'edit/delete ของสมาชิกเป็น false'),
    s('เทียบ department', 'ยืนยันว่า user.department ตรง resource.department', 'user.department === resource.department', 'ขอบเขตองค์กรเป็นส่วนหนึ่งของ policy', 'department ต่างกันไม่ผ่าน'),
    s('เทียบ clearance แล้วคืนผล', 'ยืนยัน clearance มากกว่าหรือเท่ากับ requiredClearance และเชื่อมด้วย &&', 'sameDepartment && enoughClearance', 'ต้องผ่าน attributes ทุกข้อพร้อมกัน', 'ผลสุดท้ายเป็น deny by default'),
  ]),
  '4-1': g('walkthrough', {
    input: 'รับ session และ now เป็น timestamp ปัจจุบัน',
    output: 'คืน true เมื่อ session authenticated และยังไม่หมดอายุ',
    example: '{ authenticated: true, expiresAt: 5000 }, 3000 → true',
  }, [
    s('ตรวจว่ามี session', 'Boolean expression เริ่มจาก session ที่มีค่า', 'Boolean(session && ...)', 'session ที่หายต้องไม่ทำให้เกิด exception', 'null session ได้ false'),
    s('ตรวจ authenticated', 'เปรียบเทียบกับ true แบบเข้มงวด', 'session.authenticated === true', 'ไม่ยอมรับ string "true" หรือค่าที่ truthy', 'เฉพาะ boolean true ผ่าน'),
    s('ตรวจชนิด expiry', 'ใช้ Number.isFinite กับ expiresAt', 'Number.isFinite(session.expiresAt)', 'timestamp ต้องเป็นตัวเลขจริง ไม่ใช่ NaN/Infinity', 'expiry ผิดชนิดได้ false'),
    s('เปรียบเทียบเวลาก่อนหมดอายุ', 'ใช้ now < expiresAt', 'now < session.expiresAt', 'ที่เวลาเท่ากัน session ถือว่าหมดอายุแล้ว', 'ก่อน expiry true; เท่าหรือเกิน false'),
    s('กด Compile ดูขอบเขต', 'อ่าน test ที่ now เท่ากับ expiresAt', '▶ Compile & Test', 'boundary test ป้องกัน session อยู่เกินเวลาหนึ่งช่วง', 'เคสเวลาเท่ากันต้องไม่ผ่าน'),
  ]),
  '4-2': g('practice', {
    input: 'รับ isProduction เป็น boolean',
    output: 'คืน cookie options ที่มี httpOnly, secure, sameSite และ path',
    example: 'true → { httpOnly: true, secure: true, sameSite: "Strict", path: "/" }',
  }, [
    s('สร้าง options object', 'return object ใหม่ที่มี flag ชัดเจน', 'return { ... }', 'configuration แบบ explicit ลดค่าที่หลุดหาย', 'output เป็น object ใหม่'),
    s('ตั้ง httpOnly', 'กำหนด httpOnly: true', 'httpOnly: true', 'ช่วยไม่ให้ JavaScript ฝั่งหน้าเว็บอ่าน session cookie', 'flag นี้ true ทุก environment'),
    s('ตั้ง Secure ตาม environment', 'ให้ secure true เฉพาะ isProduction === true', 'secure: isProduction === true', 'production ต้องส่ง cookie ผ่าน HTTPS', 'false ใน dev และ true ใน production'),
    s('ตั้ง SameSite และ path', 'เพิ่ม sameSite: "Strict" และ path: "/"', 'sameSite: "Strict", path: "/"', 'ลด cross-site request และกำหนดขอบเขต cookie ให้ชัด', 'output มีสี่ key ครบ'),
  ]),
  '4-3': g('practice', {
    input: 'รับชื่อ event ที่อาจเปลี่ยนระดับสิทธิ์',
    output: 'คืน true เฉพาะ event ที่ต้อง rotate session ID',
    example: '"role_changed" → true, "profile_viewed" → false',
  }, [
    s('สร้าง event allowlist', 'ประกาศ array ของเหตุการณ์ที่สำคัญ', 'const rotationEvents = [...]', 'allowlist ทำให้ unknown event ไม่ถูกอนุญาตโดยบังเอิญ', 'array มีเฉพาะ event ที่ออกแบบไว้'),
    s('ใส่เหตุการณ์เปลี่ยน privilege', 'เพิ่ม login_success, mfa_verified และ role_changed', '["login_success", "mfa_verified", "role_changed"]', 'จุดเปลี่ยน identity/สิทธิ์ควรเปลี่ยน session ID', 'สาม event นี้อยู่ในรายการ'),
    s('ตรวจด้วย includes', 'เรียก rotationEvents.includes(event)', 'rotationEvents.includes(event)', 'exact match อ่านง่ายและคืน boolean', 'event ตรงรายการได้ true'),
    s('คืน unknown เป็น false', 'return ผลจาก includes โดยตรง', 'return rotationEvents.includes(event)', 'deny-by-default ใช้กับ event ที่ไม่รู้จัก', 'profile_viewed ได้ false'),
  ]),
  '4-4': g('practice', {
    input: 'รับ session state เดิมที่อาจมี sessionId และ user',
    output: 'คืน state ใหม่ที่ล้าง identity และหมดอายุแน่นอน',
    example: '{ sessionId: "abc", user: { id: "u1" } } → sessionId/user เป็น null',
  }, [
    s('สร้าง object ใหม่', 'อย่า spread session เดิม ให้กำหนดค่าที่ต้องเหลือเอง', 'return { ...safeLogoutState }', 'ลดโอกาสคง field ลับหรือสถานะเก่าที่ลืมล้าง', 'output ไม่คัดลอกค่าก้อนเดิม'),
    s('ล้าง sessionId', 'กำหนด sessionId เป็น null', 'sessionId: null', 'identifier เดิมต้องใช้ต่อไม่ได้หลัง logout', 'output ไม่มี ID ที่ active'),
    s('ล้าง user และ auth flag', 'กำหนด user: null และ authenticated: false', 'user: null, authenticated: false', 'หน้าเว็บต้องไม่เหลือ identity หรือสถานะ login', 'ทั้ง user และ auth ถูกล้าง'),
    s('บังคับหมดอายุ', 'กำหนด expiresAt เป็น 0 แล้วคืน object', 'expiresAt: 0', 'แม้ส่วนอื่นตรวจเวลา session ก็ไม่ผ่าน', 'ผลลัพธ์มีสี่ค่าปลอดภัยครบ'),
  ]),
  '4-5': g('practice', {
    input: 'รับ HTTP method และ usesCookieAuth',
    output: 'คืน true เมื่อใช้ cookie auth กับ method ที่เปลี่ยน state',
    example: '"post", true → true; "GET", true → false',
  }, [
    s('จัดรูป method', 'แปลง method เป็น string ตัวพิมพ์ใหญ่', 'String(method).toUpperCase()', 'รองรับ post/POST โดยใช้นโยบายเดียวกัน', '"post" กลายเป็น "POST"'),
    s('สร้าง unsafe allowlist', 'กำหนด POST, PUT, PATCH และ DELETE', 'const unsafeMethods = [...]', 'ระบุ method เปลี่ยน state แทนการเดาจากทุกค่าที่ไม่ใช่ GET', 'array มีสี่ method'),
    s('ตรวจ cookie auth', 'ยืนยัน usesCookieAuth === true', 'usesCookieAuth === true', 'CSRF เกี่ยวข้องเมื่อ browser แนบ credential อัตโนมัติ', 'token flow ที่ไม่ใช้ cookie ได้ false'),
    s('ตรวจ method', 'ใช้ unsafeMethods.includes(normalizedMethod)', 'unsafeMethods.includes(normalizedMethod)', 'exact match ป้องกันชื่อ method แปลกปลอม', 'GET false ส่วน POST true'),
    s('รวมสองเงื่อนไข', 'เชื่อม cookie auth และ unsafe method ด้วย &&', 'return usesCookie && unsafeMethod', 'ต้องมีทั้งสองปัจจัยจึงต้องใช้ CSRF protection', 'output เป็น boolean'),
  ]),
  '5-1': g('walkthrough', {
    input: 'รับ event log ที่อาจมี password และ token',
    output: 'คืน object ใหม่ที่ตัดข้อมูลลับออก',
    example: '{ action: "login", password: "x", token: "y" } → { action: "login" }',
  }, [
    s('แยก field ลับ', 'ใช้ destructuring ดึง password และ token ออกจาก event', 'const { password, token, ...safeFields } = event', 'field ที่ถูกแยกจะไม่อยู่ใน rest object', 'safeFields ไม่มี password/token'),
    s('เก็บ field ที่เหลือ', 'rest syntax รวม property อื่นไว้ใน safeFields', '...safeFields', 'ช่วยรักษาข้อมูล log ที่จำเป็นโดยไม่เลือก secret', 'action และ metadata ปลอดภัยยังอยู่'),
    s('ไม่ใช้งานตัวแปรลับ', 'อย่านำ password หรือ token ไปสร้าง object ใหม่', 'ไม่ return { password, token }', 'ข้อมูลที่ไม่จำเป็นไม่ควรผ่าน pipeline ต่อ', 'secret ไม่ปรากฏใน output'),
    s('คืน safeFields', 'return object ที่ลดข้อมูลแล้ว', 'return safeFields', 'redaction ต้องเกิดก่อนส่งเข้า log sink', 'ผลลัพธ์เป็น object ใหม่'),
    s('กด Compile ตรวจ secret', 'อ่าน test ที่ตรวจทั้ง password และ token', '▶ Compile & Test', 'test ยืนยันว่าค่าลับไม่หลงเหลือ', 'output มีเฉพาะ field ที่ปลอดภัย'),
  ]),
  '5-2': g('practice', {
    input: 'รับ internal error ที่อาจมี code, message และ stack',
    output: 'คืน object สาธารณะที่มี status และ code เท่านั้น',
    example: '{ code: "DB_DOWN", message: "secret" } → { status: 500, code: "INTERNAL_ERROR" }',
  }, [
    s('อ่าน public code อย่างปลอดภัย', 'ใช้ error?.code โดยไม่อ่าน message/stack', 'const code = error?.code', 'code ที่ออกแบบไว้ควบคุมได้ แต่ข้อความภายในควบคุมไม่ได้', 'missing error ไม่ทำให้ throw'),
    s('จับคู่ error ที่รู้จัก', 'ใช้ early return กับ VALIDATION_FAILED และ NOT_FOUND', 'if (code === "...") return { ... }', 'known failure ควรให้ status ที่ผู้เรียกจัดการได้', 'known code ได้ response เฉพาะ'),
    s('สร้าง generic response', 'เมื่อไม่รู้จักให้ status 500 และ INTERNAL_ERROR', '{ status: 500, code: "INTERNAL_ERROR" }', 'ซ่อนรายละเอียด infrastructure และ secret', 'DB_DOWN ไม่ปรากฏใน output'),
    s('ห้ามส่ง message/stack', 'อย่า spread error และอย่าเพิ่มสอง field นี้', 'ไม่ใช้ { ...error }', 'safe failure ลด information disclosure', 'output มีเพียง status/code'),
  ]),
  '5-3': g('practice', {
    input: 'รับ origin เต็มรูปแบบและ array allowlist',
    output: 'คืน true เฉพาะ origin ที่ตรงสมาชิกในรายการทั้งก้อน',
    example: '"https://app.example.com" ใน allowlist → true',
  }, [
    s('ใช้ allowlist ที่ระบบให้', 'ไม่สร้างกฎ wildcard เพิ่มเอง', 'allowlist', 'รายการที่อนุมัติแล้วเป็น source of truth', 'ค่าเป็น array ของ origin เต็ม'),
    s('เทียบ string ทั้งก้อน', 'ส่ง origin เข้า includes โดยตรง', 'allowlist.includes(origin)', 'origin ต้องรวม scheme, host และ port ตรงกัน', 'subdomain คล้ายกันไม่ผ่าน'),
    s('หลีกเลี่ยง substring', 'อย่าใช้ includes บน origin หรือ endsWith กับ domain', 'ไม่ใช้ origin.includes("example.com")', 'โดเมนผู้โจมตีอาจมีคำที่ดูคล้ายโดเมนจริง', 'evil-example.com ได้ false'),
    s('คืน boolean', 'return ผลจาก array.includes', 'return allowlist.includes(origin)', 'unknown origin ถูกปฏิเสธโดย default', 'ผลเป็น true/false เท่านั้น'),
  ]),
  '5-4': g('practice', {
    input: 'รับข้อมูล package ที่มี criticalVulnerabilities, maintained และ needsReview',
    output: 'คืน "block", "review" หรือ "allow" ตามลำดับความสำคัญ',
    example: '{ criticalVulnerabilities: 1 } → "block"',
  }, [
    s('ตรวจ critical ก่อน', 'ถ้าจำนวนช่องโหว่ critical มากกว่า 0 ให้คืน block', 'if (critical > 0) return "block"', 'ความเสี่ยงสูงสุดต้องหยุดก่อนกฎที่เบากว่า', 'critical หนึ่งรายการได้ block'),
    s('จบการตัดสินใจ block ทันที', 'ใช้ early return ไม่ให้ไหลไป review', 'return "block"', 'ลำดับ policy ต้องคงที่แม้ package เข้าได้หลายเงื่อนไข', 'critical + needsReview ยังคง block'),
    s('ตรวจเหตุผล review', 'รวม !maintained หรือ needsReview ด้วย ||', '!pkg.maintained || pkg.needsReview', 'package ไม่ดูแลหรือข้อมูลไม่ชัดต้องให้คนตรวจ', 'มีเหตุผลใดเหตุผลหนึ่งได้ review'),
    s('ใช้ allow เป็นค่า default', 'เมื่อไม่เข้า block/review ให้คืน allow', 'return "allow"', 'ทำให้ทุกเส้นทางมีผลลัพธ์ที่แน่นอน', 'package ปลอดภัยและดูแลอยู่ได้ allow'),
  ]),
  '5-5': g('practice', {
    input: 'รับ raw security event ที่อาจมี field เกินจำเป็น',
    output: 'คืน event ใหม่ที่มีเพียง type, userId, ip และ timestamp',
    example: '{ type: "LOGIN", ip: "1.2.3.4", secret: "x" } → object สี่ fieldโดยไม่มี secret',
  }, [
    s('สร้าง object ใหม่', 'ห้าม spread event ให้เริ่มจาก object ว่างตาม schema', 'return { ...allowedFields }', 'allowlist ลดข้อมูลส่วนเกินและ secret ใน log', 'output ไม่ใช่ raw event'),
    s('เลือก type และ ip', 'คัดลอก event.type กับ event.ip เท่านั้น', 'type: event.type, ip: event.ip', 'สอง field นี้ช่วยจำแนกเหตุการณ์และแหล่งที่มา', 'output มี type/ip'),
    s('กำหนด userId fallback', 'ใช้ event.userId ?? "anonymous"', 'userId: event.userId ?? "anonymous"', 'เหตุการณ์ guest ยังมี identity label ที่คาดเดาได้', 'missing userId ได้ anonymous'),
    s('เลือก timestamp จากระบบ', 'คัดลอก event.timestamp โดยไม่สร้างเวลาใหม่', 'timestamp: event.timestamp', 'timestamp ต้นทางช่วยรักษาลำดับเหตุการณ์', 'ค่า output ตรง input'),
    s('ตรวจว่ามีสี่ field', 'คืน object และไม่เพิ่ม field อื่น', 'Object.keys(result).length === 4', 'schema เล็กช่วย privacy และทำ audit ได้สม่ำเสมอ', 'secret หรือ metadata เกินจำเป็นหายไป'),
  ]),
  'final-project': g('practice', {
    input: 'รับ request ที่รวม session, now, user, document และ action',
    output: 'คืน { allowed, status, reason } หลังตรวจทุกชั้นและปฏิเสธค่าที่ไม่รู้จัก',
    example: 'expired session + delete → { allowed: false, status: 401, reason: "AUTH_REQUIRED" }',
  }, [
    s('แยกข้อมูลจาก request', 'destructure session, now, user, document และ action', 'const { session, now, user, document, action } = request', 'ชื่อแยกทำให้ policy หลายชั้นอ่านตามลำดับได้', 'ตัวแปรที่ต้องใช้มีครบห้ากลุ่ม'),
    s('คำนวณ sessionActive', 'ตรวจ authenticated, finite expiresAt และ now < expiresAt', 'const sessionActive = authenticated && validExpiry && notExpired', 'ต้อง authenticate ก่อน authorize ทุก action', 'session หมดอายุทำให้ false'),
    s('คืน 401 เมื่อไม่มี authentication', 'ใช้ early return AUTH_REQUIRED เมื่อ sessionActive เป็น false', 'if (!sessionActive) return { status: 401, ... }', 'แยก unauthenticated จาก forbidden อย่างชัดเจนโดยไม่เผยข้อมูลเอกสาร', 'expired/missing session จบที่ 401'),
    s('ตรวจ request และ action allowlist', 'ปฏิเสธเมื่อ user/document ขาด หรือ action ไม่ใช่ view/edit/delete', '["view", "edit", "delete"].includes(action)', 'unknown input ต้อง fail closed ก่อนเข้ากฎสิทธิ์', 'action แปลกได้ 403'),
    s('สร้างตัวแปรบทบาท', 'คำนวณ isAdmin และ isOwner แยกกัน', 'const isAdmin = ...; const isOwner = ...', 'ตัวแปรชื่อชัดช่วยลดความผิดพลาดใน policy ที่ซับซ้อน', 'ค่าทั้งคู่เป็น boolean'),
    s('บังคับกฎแต่ละ action', 'view ใช้ team/owner/admin, edit ใช้ owner/admin, delete ใช้ admin', 'if (action === "view" && ...)', 'สิทธิ์ต้องผูกกับ action ไม่ใช่ตรวจ role ครั้งเดียวแล้วให้ทุกอย่าง', 'แต่ละ action ผ่านเฉพาะเงื่อนไขของตัวเอง'),
    s('ปิดท้ายด้วย deny by default', 'คืน FORBIDDEN 403 เมื่อไม่เข้า allow rule ใด', 'return { allowed: false, status: 403, reason: "FORBIDDEN" }', 'เส้นทางใหม่หรือเคสที่ลืมกำหนดจะไม่ถูกอนุญาต', 'ทุก request มี response shape เดียวกัน'),
  ]),
}
export const courseGuides = {
  ...islandGuides,
  'final-project': legacyCourseGuides['final-project'],
}
