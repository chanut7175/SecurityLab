# Input Validation Exercises 1–5 Design

## Scope

ปรับเฉพาะ Secure Lab เกาะ `Untrusted Input & Injection` หัวข้อ `Input Validation`
Exercises 1–5 รวมถึงข้อมูลหลักสูตร ตัวสร้าง Exercise, evaluator/runtime cases,
Mission Brief, Hint/Solution, Request Inspector, Mini Summary และ automated tests
ที่เกี่ยวข้อง

ไม่แก้ SQL Injection, XSS, Path Traversal, Safe File Upload, layout/style ที่ไม่เกี่ยวข้อง,
warning เดิมของ Vite WebSocket/React SSR หรือ behavior ของ topic อื่น

ห้าม stage, commit หรือ push ไฟล์ใด ๆ

## Architecture

`createPolicyConcept` ยังคงเป็น generator กลางของ policy concepts และรักษา default
behavior เดิมให้ topic อื่น แต่เพิ่ม override ที่กำหนดได้ต่อ concept/per exercise สำหรับ:

- scenario และ business goal
- threat และ protected asset
- learner-facing rules และระดับการเปิดเผย internal policy
- hint/strategy/solution explanation
- starter source และ official solution
- accept/reject examples
- success criteria
- expected decision result รวมถึง reject status
- runtime/edge cases ผ่าน scenario policy
- summary content ระดับ concept

Input Validation จะส่ง metadata ครบทั้งห้าข้อผ่าน scenario definitions หรือ metadata
ที่จับคู่กับแต่ละ scenario โดย evaluator ยังคงใช้ `secureExpression` ภายใน แต่
learner-facing contract จะไม่สร้างหรือ render expression นี้ใน Exercises 3–5

## Exercise Progression

### Exercise 1 — Worked Example

- Context: Profile API
- แสดง scenario, business goal, threat และ asset ตามโจทย์
- Starter และ Official Solution เป็นโค้ดเดียวกันและสมบูรณ์ 100%
- Policy ตรวจ `name` เป็น string ก่อนเรียก `trim()`, ความยาวอย่างน้อย 2,
  `age` เป็นจำนวนเต็มและไม่น้อยกว่า 13
- ไม่ใช้ `Boolean(...)`, optional chaining, nullish coalescing หรือ ternary ซ้อน
- ปฏิเสธด้วย `{ allowed: false, status: 400, reason: 'DENIED' }`
- Hint อธิบาย short-circuit ของ `&&` ได้เต็ม
- Runtime cases ครอบคลุม accept/reject, missing name, non-string name,
  non-integer age และ policy ที่ถูกเปลี่ยนเป็น `true`

### Exercise 2 — Guided Copy

- Context: Checkout Form
- Starter ใช้ `const allowed = true` พร้อม TODO ที่ชี้ให้ใช้ pattern จากข้อ 1
- Official Solution ตรวจ quantity เป็น integer ช่วง 1–10 และ postalCode เป็น
  string ตัวเลข 5 หลักพอดี
- Hint อธิบายแนวคิด regex `^`, `\d`, `{5}`, `$` และ `.test(...)` โดยไม่แสดง
  expression ทั้งชุดใน Mission Brief
- Runtime cases ครบ boundary, wrong type, malformed postal code และ missing field
- Request/Inspector แสดง quantity ที่ Backend ได้รับเป็น JSON number

### Exercise 3 — Reduced Guidance

- Context: Support Ticket
- Mission Brief แสดงเฉพาะชนิดข้อมูลและกฎความยาวหลัง trim:
  subject 5–100 และ message 20–500
- Starter ใช้ `const allowed = true` พร้อม TODO เชิง business rule ไม่เฉลย syntax
- Official Solution ตรวจ type ก่อน trim และตรวจทั้ง min/max ของทั้งสอง field
- Hint ชี้ลำดับการคิด ไม่ให้ expression สำเร็จรูป
- Runtime cases ครบค่าขอบบน/ขอบล่าง, whitespace-only, missing และ wrong type
- หาก check feedback เดิมแสดงผลราย case ให้ label ระบุ field ที่ไม่ผ่าน

### Exercise 4 — Edge Cases

- Context: Partner Portal
- Mission Brief อธิบาย exact allowlist `partner-a`, `partner-b` และช่วง seatCount
  1–50 โดยไม่แสดง `includes(...)`
- ห้าม trim หรือเปลี่ยน lowercase โดยอัตโนมัติ
- Starter ใช้ `const allowed = true` และ comment ภาษาไทยที่ไม่เฉลย syntax
- Official Solution ใช้ตัวแปร `allowedPartners` และ `includes`
- Runtime cases ต้องยืนยัน:
  - `partner-a`, `partner-b` ผ่าน
  - `partner-c`, `PARTNER-A`, `"partner-a "`, empty และ missing ไม่ผ่าน
  - seatCount 1 และ 50 ผ่าน
  - 0, 51, 1.5, `"5"` และ missing ไม่ผ่าน
  - ทุก reject case คืน 400 โดยไม่ throw

### Exercise 5 — Independent Adaptation

- Context: Developer Console
- Mission Brief ย้ำว่า developer tool ยังเป็น Client input
- แสดง allowlist `status`, `health`, `version` และ timeout 1–30 เป็น business rules
  เท่านั้น
- Starter มีเพียง `const allowed = true` ไม่มี TODO/expression ที่เฉลย syntax
- Official Solution ใช้ตัวแปร `allowedCommands`, exact allowlist, integer และ range
- Hint เป็น checklist แนวคิด ไม่ให้ syntax สำเร็จรูป
- Runtime cases ครบ allowed commands, exact-match failures, timeout boundaries,
  wrong type และ missing fields
- Invalid action ใช้ `{ command: 'restart', timeoutSeconds: 0 }` เพื่อแสดงว่า
  Frontend restriction ถูกข้ามได้ แต่ Backend ยังคืน 400 DENIED

## Learner Contract and Mission Brief

แต่ละ Exercise ต้องมี:

- Mission Brief และ scenario
- business goal
- threat และ asset เฉพาะบริบท
- input field names/types และ required state
- learner-facing validation rules
- accept/reject examples
- success criteria
- starter code, official solution และ hint

`secureExpression` เป็น internal evaluator metadata ไม่ใช่ learner-facing content
โดย default เดิมของ topic อื่นยังคงทำงานเหมือนเดิม ส่วน Input Validation กำหนด
visibility ต่อ Exercise:

- Exercise 1 อนุญาตให้เห็น policy เต็มผ่าน worked-example code
- Exercise 2 ให้ guided rules/regex support แต่ไม่วาง solution เต็มใน Mission Brief
- Exercises 3–5 ไม่ใส่ JavaScript expression เช่น `typeof`, `trim().length`,
  `Number.isInteger`, `includes` หรือ regex เต็มใน learner contract/rules

## Runtime, Inspector, and Mock Database

- Validation reject status override เป็น 400 เฉพาะ Input Validation Exercises 1–5
- Starter, solution, behavior tests, security tests, simulation response และ checks
  ใช้ expected status เดียวกัน
- Actions ส่ง request object เดียวกับที่ Backend ได้รับ จึงรักษาชนิด number ใน
  Request Inspector; tests จะยืนยัน `quantity` และ numeric fields ไม่ถูก stringify
- Invalid request ไม่เปลี่ยน mock database
- Mock database มีเฉพาะ fictional training data
- Inspector และผลการรันยังว่างก่อนผู้เรียนกดรัน
- Frontend tab ยัง read-only และ Backend tab ยัง editable
- Hint/Solution toggle ใช้ reducer และ component เดิม

## Mini Summary

เพิ่ม metadata `summary` ระดับ Input Validation concept และ render เป็น section
ขนาดเล็กใต้ Exercise 5 ใน `V3ConceptPage` เมื่อ:

- exercise ปัจจุบันคือ Exercise 5 และ
- `progress.completed` มี id ของ Exercise 5

Summary ใช้ component/pattern และ class ที่มีอยู่ ไม่สร้าง route/page ใหม่ เนื้อหาประกอบด้วย:

- Frontend validation ช่วย UX แต่ข้ามได้
- Backend ต้อง validate ทุก request และเป็น security boundary สุดท้าย
- Mini Challenge request `{ command: 'restart', timeoutSeconds: 0 }`
- Expected result: 400 DENIED เพราะ command ไม่อยู่ใน allowlist และ timeout
  อยู่นอกช่วง 1–30
- Flow: Browser → ข้าม Frontend → Request → Backend Validation →
  Response 400 DENIED → Mock Database ไม่เปลี่ยนแปลง

## Testing Strategy

ใช้ TDD โดยเพิ่ม/ปรับ tests ให้ fail จาก implementation ปัจจุบันก่อน แล้วจึงแก้
production code เท่าที่จำเป็น

Targeted coverage:

- course มี Input Validation 5 exercises และ stage labels ถูกต้อง
- metadata/contract/content ครบทุก Exercise
- ไม่มี stale Profile asset ใน Exercises 2–5
- Exercises 3–5 ไม่ expose secure JavaScript expression
- Exercise 1 starter เท่ากับ solution; Exercises 2–5 starter ใช้
  `const allowed = true`
- official solutions ผ่าน syntax/runtime/behavior/security checksและ reject ด้วย 400
- boundary, missing field และ wrong-type casesครบตามโจทย์
- Exercise 5 invalid action พิสูจน์ Frontend bypass และ Backend denial
- Request Inspector รักษาชนิด number
- summary ซ่อนก่อน Exercise 5 ผ่าน และแสดง content ครบหลังผ่าน
- Inspector/result ว่างก่อน run, editor permissions และ Hint/Solution toggle ไม่ถดถอย

Verification:

1. รัน targeted tests ของ Input Validation, learner contract, policy generator,
   runtime, inspector, mission brief และ summary
2. รัน full relevant suite และ `npm test`
3. รัน `npm run lint`
4. รัน `npm run build`

warning เดิมเรื่อง Vite WebSocket port และ React SSR ให้รายงานใน final report
โดยไม่แก้นอก scope

## Acceptance Criteria

- Requirements ของ Input Validation Exercises 1–5 ใน prompt ครบทั้ง content,
  code, runtime, edge cases และ tests
- ไม่มี status 403 ใน validation flow ทั้งห้าข้อ
- ไม่มี internal expression หลุดใน Mission Brief ของ Exercises 3–5
- ไม่มี Profile context/asset หลุดไป Exercises 2–5
- ทุก invalid/missing/wrong-type case ปฏิเสธโดยไม่ throw
- topic อื่นยังใช้ default generator behavior เดิม
- Mini Summary visibility และเนื้อหาตรงตาม progress
- Tests, lint และ build ผ่าน หรือรายงานข้อจำกัดจริงโดยไม่ปิดบัง
