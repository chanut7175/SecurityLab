# Beginner Security Decision Labs Design

วันที่: 2026-07-22
สถานะ: Approved
ขอบเขต: Coding Lab 25 ข้อใน 5 เกาะ (ไม่รวม Final Boss)

## 1. เป้าหมาย

หลักสูตรนี้สอน Web Security แก่ผู้เรียนที่เพิ่งรู้ JavaScript พื้นฐาน ได้แก่ `function`, `const`, `if`, array, object และ `return` ผู้เรียนต้องใช้เวลาไปกับการตัดสินใจด้าน Security ไม่ใช่การประกอบ syntax หลายชนิดเพื่อสร้างฟังก์ชันใหม่ทั้งก้อน

ผลลัพธ์ที่ต้องการคือผู้เรียนสามารถอธิบายได้ว่า “Security control ที่ขาดคืออะไร และเหตุใดจึงต้องอยู่ตรงนี้” แม้ยังเขียน JavaScript ขั้นสูงไม่ได้

## 2. ปัญหาปัจจุบันจากโค้ดจริง

- `practiceStarter()` ใน `src/data/islands/helpers.js` แทน body ของ Practice Lab ทั้ง 20 ข้อด้วย TODO 5 บรรทัดและ `return null` ทำให้ผู้เรียนต้องเขียน solution ใหม่เกือบทั้งหมด
- Guided Mission ทั้ง 5 ข้อใช้ starter ที่เท่ากับ solution แทบทั้งหมด ไม่มี Security decision ให้ผู้เรียนลงมือ
- `validateCourseGuides()` ผูกจำนวน Guide Steps เข้ากับจำนวน TODO ทั้งที่คำอธิบายหนึ่งภารกิจอาจมีหลายขั้น แต่จุดแก้ควรมีเพียง 1–2 จุด
- Solution ปัจจุบันมี `??`, `?.`, ternary, nested ternary, spread, recursion, `reduce()` และ method chaining โดยไม่มี progression ที่ชัดเจน
- `syntax` metadata อธิบาย syntax ไม่ครบทุกอย่างที่ solution บังคับใช้
- Guide บางเกาะใช้ข้อความ `why` และ `checkpoint` ซ้ำทั่วไป จึงไม่ช่วยผู้เรียนตัดสินใจว่าต้องแก้อะไร

Beginner-agent ตรวจทั้ง 25 ข้อแบบ read-only และยืนยันว่าคำถามหลักของผู้เรียนปัจจุบันจะเป็น “ต้องสร้างฟังก์ชันนี้อย่างไร” แทน “Security policy ที่ขาดคืออะไร”

## 3. Learning Contract กลาง

### 3.1 Guided Mission

- เป็น Lab ข้อแรกของทุกเกาะ
- Starter Code สมบูรณ์ 70–90%
- มี TODO ที่แก้จริงหนึ่งจุดเท่านั้น
- จุดแก้เป็น Security decision หนึ่งอย่าง เช่น ownership equality หรือ `httpOnly: true`
- Starter ต้องเป็น JavaScript ที่รันได้ก่อนแก้ และแสดงผลล้มเหลวหรือพฤติกรรมไม่ปลอดภัยที่สังเกตได้

### 3.2 Practice Mission

- เป็น Lab ข้อ 2–5 ของทุกเกาะ
- Starter Code สมบูรณ์ 60–80%
- มี TODO หนึ่งจุดเป็นค่าเริ่มต้น และไม่เกินสองจุดเมื่อ control ต้องแก้สองส่วนที่แยกกันจริง
- ผู้เรียนไม่ต้องสร้าง function, response shape, mock lookup หรือ normalization pipeline ใหม่เอง
- Starter ต้องรันได้ก่อนแก้ เพื่อให้ผู้เรียนเปรียบเทียบ Before/After จาก tests และ simulation ได้

### 3.3 Readable-first Solution

Solution ทุกข้อใช้รูปแบบตรงไปตรงมา:

```js
if (condition) {
  return allowedResult
}

return safeFallback
```

กติกาเพิ่มเติม:

- ตั้งชื่อตัวแปรตามความหมาย เช่น `isAllowed`, `isOwner`, `tokenMatches`
- ใส่วงเล็บปีกกากับ `if`
- หลีกเลี่ยง ternary และ nested ternary
- หลีกเลี่ยง `??`, `?.`, destructuring, spread, recursion และ `reduce()` หากไม่ใช่หัวข้อที่ตั้งใจสอน
- แยก boolean expression ยาวเป็นตัวแปรที่มีชื่อ
- ใช้ method chaining ได้เมื่อจำเป็นและไม่เกินขั้นที่ผู้เรียนอ่านตามได้ เช่น `String(value).toLowerCase()` พร้อม Explain Box

## 4. Learner Flow ต่อหนึ่ง Lab

1. อ่าน Story และ Security Objective
2. ดู Before/After simulation ของพฤติกรรมที่ไม่ปลอดภัย
3. อ่าน Explain Box เฉพาะ syntax ที่ต้องแก้
4. แก้ TODO 1–2 จุดในโค้ดที่เตรียมไว้
5. กด Compile & Test
6. อ่าน Battle Log ที่เชื่อมผล test กับ Security rule
7. เปิด Hint หรือ Solution เมื่อจำเป็น

Guide อธิบาย mental model ได้หลายขั้น แต่ Guide Steps จะไม่ถูกแปลงเป็น TODO อีกต่อไป

## 5. Security Decision Matrix

### เกาะ 1: Untrusted Input

| Lab | Security decision ที่ผู้เรียนแก้ | ส่วนที่ระบบเตรียมให้ |
| --- | --- | --- |
| 1. Profile Validation | รวม `nameIsValid && ageIsValid` | อ่าน input, normalize, type/range checks และ response shape |
| 2. Sort Allowlist | ใช้ `allowed.includes(normalized)` | allowlist, normalization, readable `if` และ safe fallback |
| 3. XSS Safe Sink | เปลี่ยน sink จาก `innerHTML` เป็น `textContent` | comment value และ descriptor shape |
| 4. Parameterized SQL | แยก placeholder และ params ไม่ให้ input เข้า SQL template | normalized email และ query adapter shape |
| 5. Path Traversal | ปฏิเสธ traversal/separator ก่อนประกอบ path | parsing, root handling และ rejected response |

### เกาะ 2: Authentication

| Lab | Security decision ที่ผู้เรียนแก้ | ส่วนที่ระบบเตรียมให้ |
| --- | --- | --- |
| 1. Password Verification | เปรียบเทียบ stored digest กับ candidate digest | algorithm/type/empty checks และ early returns |
| 2. Generic Login Error | ใช้ failure response เดียวกัน | success branch, status และ response object |
| 3. Login Rate Limit | ตรวจ `attempts >= maxAttempts` | time window, retry calculation และ response branches |
| 4. MFA Gate | ห้าม active session เมื่อ MFA ยังไม่ผ่าน | password guards และ readable state responses |
| 5. Reset Token Single-use | ปฏิเสธ token ที่ `used === true` | purpose/expiry checks และ consumed result |

### เกาะ 3: Authorization & Access Control

| Lab | Security decision ที่ผู้เรียนแก้ | ส่วนที่ระบบเตรียมให้ |
| --- | --- | --- |
| 1. Ownership | เปรียบเทียบ `user.id === document.ownerId` | missing/public/anonymous guards |
| 2. IDOR/BOLA | ปฏิเสธก่อนคืน document เมื่อ ownership ไม่ผ่าน | resource lookup และ 404/403/200 response shapes |
| 3. Permission Policy | ตรวจ action ด้วย permission allowlist | policy map, trusted server role และ unknown-role guard |
| 4. Tenant Isolation | เทียบ record tenant กับ `serverUser.tenantId` | trusted tenant guard และ prefilled filter structure |
| 5. Mass Assignment | อนุญาต role field เฉพาะ trusted Admin | normal writable fields, role allowlist และ result object |

### เกาะ 4: Session, Cookie & CSRF

| Lab | Security decision ที่ผู้เรียนแก้ | ส่วนที่ระบบเตรียมให้ |
| --- | --- | --- |
| 1. Cookie Flags | ตั้ง `httpOnly: true` | Secure, SameSite และ Path ที่อธิบายแยกหน้าที่ |
| 2. Session Rotation | ตรวจ event จาก security-event allowlist | event list และ readable return |
| 3. Session Expiration | บังคับทั้ง idle และ absolute deadline | authenticated/revoked guards และ time booleans |
| 4. CSRF Token | เปรียบเทียบ header token กับ session token | safe-method และ cookie-auth flow |
| 5. Logout Revocation | ทำ server session ให้ `revoked: true` | canonical cleared session state |

### เกาะ 5: Secure Configuration

| Lab | Security decision ที่ผู้เรียนแก้ | ส่วนที่ระบบเตรียมให้ |
| --- | --- | --- |
| 1. Configured Secret | ยอมรับเฉพาะชื่อใน allowlist และไม่มี hardcoded fallback | config guards และ success/error shape |
| 2. Safe Public Error | ใช้ generic response สำหรับ unknown internal error | public mapping และ readable lookup flow |
| 3. Safe Audit Event | เลือกเฉพาะ safe fields แทน copy arbitrary details | canonical event shape; ตัด recursion/`reduce()` ออกจากโจทย์ |
| 4. CSP Policy | เติม CSP directive หนึ่ง control | nonce preparation และ headers อื่นที่ไม่ใช่จุดเรียน |
| 5. CORS Allowlist | exact-match origin กับ allowlist | allowed/denied header shapes และ `Vary: Origin` |

## 6. Syntax Progression

- เกาะ 1: `const`, `if`, array, `includes()`, comparison และ `return`
- เกาะ 2: boolean variables, `&&`, `!` และ time comparison โดยแยกเป็นบรรทัด
- เกาะ 3: object property, dynamic policy lookup และ callback structure ที่ prefill ให้
- เกาะ 4: รวม boolean policy หลายค่าโดยตั้งชื่อตัวแปรก่อน
- เกาะ 5: configuration lookup และ browser-policy strings โดยโครงสร้างยากถูก prefill

Syntax ใหม่ต้องมี Explain Box ที่ประกอบด้วย:

- syntax สั้นที่ใช้จริง
- ความหมายภาษาไทยหนึ่งประโยค
- input/output example หนึ่งตัวอย่าง
- เหตุผลว่าทำไม syntax นี้ช่วย Security decision ของข้อนี้

## 7. Data Model และ Helper

`labExercise()` จะใช้ `config.starterCode` โดยตรงทั้ง Guided และ Practice และยกเลิกการสร้าง function เปล่าจาก `practiceStarter()`

แต่ละ exercise จะมี learning contract ที่ตรวจสอบได้ เช่น:

```js
learningContract: {
  securityDecision: 'รับเฉพาะค่าใน sort allowlist',
  editablePoints: 1,
  starterCompleteness: 'practice',
  introducedSyntax: ['Array.includes()']
}
```

`guide.steps` ยังคงใช้สอน mental model แต่ validator จะไม่บังคับให้จำนวน steps เท่ากับ TODO markers

`syntax` เดิมจะเป็นแหล่งข้อมูลของ Explain Box เพื่อลดการเพิ่ม model ซ้ำซ้อน โดยข้อความบน UI เปลี่ยนจาก “Syntax Lens” เป็น “Explain Box · JavaScript ที่ใช้วันนี้”

## 8. Starter และ TODO Design

- Starter ทุกข้อ parse และ execute ได้ก่อนผู้เรียนแก้
- TODO ระบุ action ที่เฉพาะเจาะจง เช่น `แทนที่ true ด้วยการตรวจ allowlist`
- ไม่ใช้ placeholder ที่ทำให้ syntax error เช่น `if (/* TODO */)`
- ใช้ค่าที่ตั้งใจให้ test ล้มเหลว เช่น:

```js
const isAllowed = true // TODO: ตรวจ normalized กับ allowed

if (isAllowed) {
  return normalized
}

return 'newest'
```

วิธีนี้ทำให้ผู้เรียนเห็นว่าระบบเดิมยอมรับ input ร้าย ก่อนแก้เป็น policy ที่ถูกต้อง

## 9. Guide, Hint และ Solution Alignment

- Objective ระบุ Security outcome ไม่ระบุเพียง output shape
- Hint แรกชี้ trust boundary หรือ policy
- Hint สุดท้ายชี้ syntax ที่ใช้ได้ แต่ไม่แจกทั้ง solution
- Guide checkpoint อ้างพฤติกรรม test จริง ไม่ใช้ข้อความซ้ำทั่วไป
- Solution ใช้โครงสร้างเดียวกับ Starter และเปลี่ยนเฉพาะ TODO
- Strategy Scroll อธิบาย “ทำไม control นี้หยุดปัญหา” ก่อนแสดง code

## 10. Validation และ Tests

เพิ่มหรือปรับ tests ให้ตรวจ:

1. มี Lab 25 ข้อและ official solution ผ่าน functional tests เดิม/ใหม่
2. Guided Mission มี TODO หนึ่งจุด
3. Practice Mission มี TODO หนึ่งหรือสองจุด
4. Starter ทุกข้อ compile และ execute โดยยังมีอย่างน้อยหนึ่ง security test ที่ไม่ผ่าน
5. Starter และ solution มี function signature และโครงสร้างหลักตรงกัน
6. `learningContract.editablePoints` ตรงกับ TODO markers
7. Explain Box ครอบคลุม syntax ที่ผู้เรียนต้องพิมพ์
8. Solution ไม่มี banned beginner syntax โดยไม่ได้ประกาศเป็น intentionally introduced syntax
9. Guide Steps ไม่ถูกบังคับให้มีจำนวนเท่ากับ TODO
10. Before/After simulation สื่อผลของ Security control เดียวกับ tests

## 11. การย้ายข้อมูล

1. ปรับ helper และ validator contract
2. แปลงทีละเกาะ พร้อม tests ของเกาะนั้น
3. ปรับ Explain Box UI/copy โดยไม่เปลี่ยน layout หลัก
4. รัน course schema, guide, runner และ island-specific tests
5. รัน full test suite, lint และ production build
6. ทดสอบหน้า Lab จริงทั้ง Light/Night และ viewport แคบ

## 12. Non-goals

- ไม่เพิ่มเกาะ 6–7
- ไม่เปลี่ยน Theory หรือ Quiz เว้นแต่ข้อความต้องอ้าง Lab ที่แก้
- ไม่ปรับ Final Boss ในรอบนี้
- ไม่เพิ่มฐานข้อมูลหรือระบบเก็บ progress ใหม่
- ไม่สอน JavaScript ขั้นสูงเป็นเป้าหมายของ Lab

## 13. ความเสี่ยงและการลดความเสี่ยง

- Lab อาจง่ายจนเดาคำตอบได้: ใช้ Before/After tests และให้ผู้เรียนอธิบายผลผ่าน Guide/feedback
- การตรวจ completeness ด้วยเปอร์เซ็นต์อาจเปราะ: ใช้ระดับ Guided/Practice ร่วมกับ TODO count และ localized diff แทนการนับตัวอักษรอย่างเดียว
- Starter ที่ตั้งใจไม่ปลอดภัยอาจถูกเข้าใจว่าเป็นตัวอย่างแนะนำ: ติดป้าย “Vulnerable Starter” และอธิบายผลล้มเหลวใน Battle Log
- การลด Audit Log recursion อาจดูไม่ครอบคลุม production: ระบุชัดว่า Lab สอน safe-field allowlist และอธิบาย production schema/redaction engine ใน Theory ไม่ให้ผู้เรียนสร้าง engine เอง
