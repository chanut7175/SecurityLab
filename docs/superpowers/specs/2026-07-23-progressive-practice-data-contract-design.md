# Progressive Practice & Data Contract Design

วันที่: 2026-07-23
สถานะ: Approved design — รอตรวจความสอดคล้องภายในก่อนแตก Implementation Plan
ขอบเขต: Coding Lab 25 ข้อใน 5 เกาะ ไม่รวม Final Boss

## 1. เป้าหมาย

ปรับ Coding Lab ให้ผู้เรียน Web Security ระดับเริ่มต้นได้ฝึกอ่าน data schema และเขียน JavaScript พื้นฐานซ้ำอย่างเป็นขั้น โดยยังใช้เวลาหลักกับ Security decision ไม่ใช่การเดาชื่อ property หรือสร้างฟังก์ชันจากหน้าว่าง

ผู้เรียนต้องตอบได้ทั้งสองคำถาม:

1. ข้อมูลที่ฟังก์ชันได้รับมีอะไร อยู่ที่ path ใด และมี type ใด
2. Security policy ที่ต้อง enforce คืออะไร และ safe/unsafe result ต่างกันอย่างไร

## 2. หลักการที่ล็อกแล้ว

- ใช้แนวทาง **Contract-first Progressive Missions**
- Lab ข้อ 1 ของทุกเกาะยังเป็น Guided Mission
- Lab ข้อ 2–5 ค่อย ๆ ลด scaffold โดยใช้ progression แบบยืดหยุ่น
- เพิ่มความยากผ่าน property access, normalization และ condition ที่เกี่ยวกับ Security decision
- ไม่เพิ่มความยากด้วยการลบ function signature, parameter names, response shape หรือ control flow หลัก
- ทุก key ที่ผู้เรียนต้องพิมพ์ต้องปรากฏใน Data Contract ก่อน Editor
- ไม่มี hidden requirement นอก Data Contract, Explain Box และข้อความโจทย์
- TODO หลายจุดใน Mission เดียวต้องสนับสนุน Security decision เดียวกัน
- Starter ต้อง compile, execute และรัน simulation ได้ครบก่อนแก้
- Data Contract ต้องระบุ safe/unsafe output shape ของทุก branch

## 3. Learner Flow

หน้า Mission เรียงตามลำดับนี้:

1. Story และ Security Objective
2. Browser → Request → Server → Response → Result
3. Full Data Contract
4. Explain Box
5. Sticky Available Data Dock หรือปุ่มเปิด Contract บนมือถือ
6. Editor และ Compile
7. Battle Log
8. Hint, Strategy Scroll และ Guide

ลำดับนี้ทำให้ผู้เรียนเห็น trust boundary และข้อมูลจริงก่อนเขียนโค้ด แล้วจึงเห็นผลจาก Security tests และ simulation หลัง Compile

## 4. Data Contract เป็น Source of Truth

ทุก Mission เพิ่ม `dataContract` ที่มีโครงสร้างตรวจสอบได้ ตัวอย่าง:

```js
dataContract: {
  functionSignature: 'validateProfileRequest(input)',
  parameters: [
    {
      name: 'input',
      type: 'object',
      source: 'JSON request body',
      fields: [
        {
          path: 'input.name',
          type: 'string',
          required: true,
          example: '  Nut  ',
          description: 'ชื่อจาก Profile form'
        },
        {
          path: 'input.age',
          type: 'string | number',
          required: true,
          example: '18',
          description: 'อายุที่ request ส่งมาและยังไม่น่าเชื่อถือ'
        }
      ]
    }
  ],
  returns: {
    type: 'object',
    displayShape: '{ ok, value: { name, age } }',
    fields: [
      { path: 'result.ok', type: 'boolean' },
      { path: 'result.value.name', type: 'string' },
      { path: 'result.value.age', type: 'number' }
    ]
  },
  examples: [
    {
      label: 'ข้อมูลที่จัดรูปแล้วถูกต้อง',
      args: [{ name: '  Nut  ', age: '18' }],
      output: { ok: true, value: { name: 'Nut', age: 18 } }
    }
  ],
  requiredPaths: [
    {
      path: 'input.age',
      editIds: ['profile-age-source'],
      reason: 'ใช้แปลงอายุจาก request ก่อนตรวจ'
    }
  ],
  branches: [
    {
      id: 'accepted',
      when: 'ชื่อและอายุผ่านทุกกฎ',
      safety: 'safe',
      displayShape: '{ ok: true, value: { name, age } }'
    },
    {
      id: 'rejected',
      when: 'อย่างน้อยหนึ่งกฎไม่ผ่าน',
      safety: 'safe',
      displayShape: '{ ok: false, value: { name, age } }'
    },
    {
      id: 'vulnerable-starter',
      when: 'Starter ยอมรับ request ที่ผิดกฎ',
      safety: 'unsafe',
      displayShape: '{ ok: true, value: { name, age } }'
    }
  ]
}
```

### 4.1 Structured Returns

`returns` ไม่ใช้ข้อความอย่างเดียว ต้องมี `type`, `fields` และ `displayShape` เพื่อให้ validator และ UI ใช้ข้อมูลเดียวกัน ข้อมูล nested ใช้ path เต็มเพื่อไม่ให้ผู้เรียนเดาว่า field อยู่ระดับใด

### 4.2 Multiple Parameters

`parameters` เป็น array และ `examples[].args` เรียงตรงกับ function signature จึงรองรับ Mission เช่น:

```js
canReadDocument(user, document)
```

Data Contract ต้องแยก `user.id` และ `document.ownerId` พร้อม source และ type ของแต่ละ parameter

### 4.3 Required Paths

`requiredPaths` ไฮไลต์เฉพาะ property ที่เกี่ยวกับ editable region โดยตรง แต่ fields อื่นยังแสดงเป็น Available Data ได้ ทุก required path ต้อง:

- เริ่มจาก parameter ที่ประกาศไว้
- มี field definition ตรงกัน
- อ้างถึง edit ID ที่มีอยู่จริง
- ปรากฏใน secure solution ของ editable region นั้น
- ไม่บังคับ dynamic property access

## 5. Shared Contract View Model

UI ทั้งสามแบบต้องใช้ Contract view model ตัวเดียวกัน:

```text
dataContract
    ↓ validateDataContract()
    ↓ buildContractViewModel()
    ├── DataContractPanel
    ├── AvailableDataDock
    └── DataContractSheet
```

`buildContractViewModel()` รับ validated contract และคืนข้อมูลที่จัดกลุ่มแล้ว ได้แก่ signature, parameters, available fields, highlighted required paths, examples, return fields และ safe/unsafe branches

ข้อกำหนด:

- ห้าม component ใดอ่านและตีความ raw contract แยกเอง
- ห้ามคัดลอกข้อความ Contract เป็น UI-specific metadata อีกชุด
- View model ต้องไม่มี state ของ UI และต้องทดสอบได้ด้วย pure function
- Desktop, Mobile และ Full Contract ต้องแสดงความหมายเดียวกัน แม้ความละเอียดต่างกัน

## 6. Desktop และ Mobile UI

### 6.1 Full Data Contract

แสดงก่อน Explain Box และ Editor ตลอด ประกอบด้วย:

- function signature
- parameter name, source และ type
- available property paths
- required path พร้อมป้าย `ใช้ใน TODO`
- input/output examples
- structured return fields
- safe/unsafe branch shapes

### 6.2 Desktop Sticky Dock

บน Desktop ใช้ Sticky Available Data Dock เหนือ Editor ไม่เพิ่ม sidebar คอลัมน์ที่สาม เพื่อไม่บีบพื้นที่ Editor และ Battle Log

Dock แสดงข้อมูลย่อ:

```text
AVAILABLE DATA
input.name     string
input.age      string | number

TODO USES
input.age

RETURNS
{ ok, value: { name, age } }
```

### 6.3 Mobile Bottom Sheet

ที่ viewport แคบ ปุ่ม `ดู Data Contract` อยู่ใกล้ Editor และเปิด bottom sheet ที่ใช้ Contract view model เดียวกัน

Focus management ต้องมี behavior ที่แน่นอน:

1. เปิด sheet แล้ว focus ไปยัง heading หรือ close button ภายใน dialog
2. `Tab` และ `Shift+Tab` วนอยู่ใน sheet
3. `Escape`, close button และ backdrop ปิด sheet ได้
4. ระหว่างเปิด sheet พื้นหลังไม่รับ focus และ document body ไม่ scroll
5. เมื่อปิด focus กลับไปยัง trigger เดิม
6. เมื่อเปลี่ยน Mission ขณะ sheet เปิด ระบบปิด sheet และคืนสภาพ body ก่อน render Mission ใหม่
7. รองรับ `prefers-reduced-motion`
8. ที่ 390×844 ต้องไม่มี horizontal page overflow หรือข้อมูล key ถูกตัด

Required path และ safe/unsafe state ต้องใช้ข้อความหรือไอคอนร่วมกับสีเสมอ

## 7. Progressive Practice Model

Progression เริ่มใหม่ในทุกเกาะและเป็น **guidance** ไม่ใช่ quota ตายตัว:

| Mission | ระดับ | ช่วง TODO | เป้าหมาย |
| --- | --- | ---: | --- |
| ข้อ 1 | Guided | 1 | Security condition จุดเดียว |
| ข้อ 2 | Supported Practice | 1–2 | property access หรือ normalization ร่วมกับ policy |
| ข้อ 3 | Applied Practice | 2 | อ่าน schema และประกอบ Security condition |
| ข้อ 4 | Combined Practice | 2–3 | ใช้ข้อมูลมากกว่าหนึ่ง field เพื่อ enforce policy |
| ข้อ 5 | Independent Practice | 3–4 | property access, normalization, condition และ response assignment |

### 7.1 Progression Exception

จำนวน TODO ต่ำกว่าหรือสูงกว่าช่วงได้เฉพาะเมื่อมี `progressionRationale` ที่:

- ระบุเหตุผลด้าน Security หรือ cognitive load
- ยืนยันว่าไม่มีการเพิ่ม JavaScript เทียมเพื่อให้ครบจำนวน
- ยืนยันว่า TODO ทั้งหมดยังเป็น Security decision เดียวกัน
- ผ่านการตรวจจาก course validator

จำนวน TODO สูงสุดยังคงเป็น 4 และ Guided Mission ต้องมี 1 TODO เท่านั้น

### 7.2 Starter Rules

- function signature, parameter names, control flow หลัก และ response shape ให้ครบ
- mock lookup, array method callback และ policy structure ที่ไม่ใช่จุดเรียนต้อง prefill
- Starter ต้อง parse, execute และรันทุก simulation branch โดยไม่เกิด syntax error
- Starter ต้องแสดง observable unsafe result อย่างน้อยหนึ่งกรณี
- TODO ทุกจุดเป็นบรรทัดสั้นและระบุ action ชัดเจน
- syntax ที่ผู้เรียนต้องพิมพ์ต้องอยู่ใน Explain Box
- ไม่มี hidden requirement นอก Contract/Explain Box/โจทย์

## 8. Semantic Editable-Region Validation

การตรวจ Solution diff ต้องตรวจเฉพาะส่วน TODO แบบ semantic ไม่ใช้จำนวนบรรทัดหรือ raw text diff

แต่ละ TODO มี stable edit ID และ metadata:

```js
editableRegions: [
  {
    id: 'profile-age-source',
    kind: 'expression',
    securityRole: 'อ่านอายุจาก untrusted request',
    requiredPaths: ['input.age']
  }
]
```

Validator ใช้ JavaScript parser ที่รองรับ source range และ comments เพื่อ:

1. จับ TODO marker กับ syntax node ที่เล็กที่สุดตาม `kind`
2. เปรียบเทียบ normalized syntax tree ของ Starter และ Solution
3. อนุญาตความต่างเฉพาะ node ที่ผูกกับ edit ID
4. ไม่ถือ whitespace, formatting หรือ comments เป็น semantic change
5. ปฏิเสธ Solution ที่เปลี่ยน function signature, control flow หรือ code นอก editable regions
6. ตรวจว่า Solution ไม่มี unresolved TODO และทุก edit ID ถูกแก้ครบ

Implementation Plan ต้องระบุ parser dependency อย่างชัดเจน ห้ามพึ่ง transitive dependency โดยไม่ประกาศ

## 9. Dynamic Property Access

Contract diagnostics รองรับ:

- dot access: `input.age`
- literal bracket access: `input['age']`
- nested access: `request.body.email`

กรณี dynamic access เช่น:

```js
input[key]
```

กำหนด behavior ดังนี้:

- static diagnostics ไม่เดาว่า `key` มีค่าอะไร
- Battle Log แจ้งว่า path นี้ตรวจล่วงหน้าไม่ได้ และแสดง available fields ของ root parameter
- runner ยัง compile และ execute ตามปกติ
- runtime failure หรือ `undefined` ยังแสดงจาก tests/simulation
- Beginner solution และ TODO ห้ามบังคับ dynamic property access
- `requiredPaths` ห้ามใช้ wildcard หรือ computed segment

Unknown static path เช่น `input.old` เป็น diagnostic warning ไม่ block runner หากโค้ดยังรันได้

## 10. Compile และ Feedback Pipeline

เมื่อกด Compile ระบบทำงานตามลำดับ:

1. **Data Contract Check** — ตรวจ static property paths เทียบกับ contract
2. **JavaScript Check** — แยก syntax/runtime error จาก Security failure
3. **Security Tests** — แสดงผล policy branch ทีละกรณี
4. **Simulation Result** — อัปเดต Browser → Result จากโค้ดที่รันจริง

ตัวอย่าง unknown-key feedback:

```text
DATA CONTRACT: ไม่พบ input.old
ค่าที่ใช้ได้ใน Mission นี้:
• input.name
• input.age

input.old ให้ค่า undefined
ตรวจ Input Contract แล้วเลือก field ที่ตรงกับข้อมูลอายุ
```

ระบบไม่แก้ key ให้อัตโนมัติและไม่เปิดเฉลย

## 11. Security Flow และ Branch Contract

Request Inspector แสดง payload ตัวอย่างเมื่อมี HTTP request:

```json
{
  "method": "PATCH",
  "url": "/api/profile",
  "body": {
    "name": "  Nut  ",
    "age": "18"
  }
}
```

Data Contract ยังคงเป็นแหล่งอธิบายหลัก เพราะบาง Mission ใช้ Cookie, Session, configuration หรือหลาย parameters แทน HTTP body

ทุก simulation case ต้อง map ไปยัง branch ID ใน contract และ actual output ต้องเทียบกับ branch shape ที่คาดไว้ได้ Starter และ Solution ใช้ simulation ชุดเดียวกันเพื่อแสดง Before/After ที่ตรวจสอบได้

## 12. Blueprint ทั้ง 25 Missions

### 12.1 เกาะ 1 — Untrusted Input

| Mission | TODO | Learner work |
| --- | ---: | --- |
| Profile Validation | 1 | รวม `nameIsValid` และ `ageIsValid` |
| Sort Allowlist | 1–2 | อ่าน `request.query.sort` และตรวจ allowlist |
| XSS Safe Sink | 2 | อ่าน untrusted `response.comment` และเลือก text sink แทน HTML sink |
| Parameterized SQL | 2–3 | อ่าน email, normalize เพื่อ consistency และแยก SQL text ออกจาก values |
| Path Traversal | 3–4 | อ่าน filename, normalize, ตรวจ containment policy และคืน safe path |

Parameterized SQL ต้องย้ำว่า parameterization ไม่ใช่ sanitization การ normalize string ไม่ทำให้การนำ string ไปต่อ SQL ปลอดภัย

XSS Explain Box ต้องระบุว่า `response.comment` เป็น untrusted text และเป้าหมายคือแสดงเป็นข้อความ ไม่ใช่ HTML เพื่อให้ผู้เรียนเข้าใจ sink decision ไม่ใช่จำชื่อ `textContent`

### 12.2 เกาะ 2 — Authentication

| Mission | TODO | Learner work |
| --- | ---: | --- |
| Password Verification | 1 | เปรียบเทียบ digest หลัง policy ผ่าน |
| Generic Login Error | 1–2 | อ่านสถานะและเลือก generic failure |
| Rate Limiting | 2 | อ่าน attempts และสร้าง limit condition |
| MFA Gate | 2–3 | อ่าน MFA state และตัดสิน session state |
| Reset Token | 3–4 | ตรวจ unused/expiry, รวม `canReset` และ consume token |

Reset Token prefill `purposeIsValid` และ control flow หลัก เพื่อให้สี่ TODO ยังอยู่ใต้ decision เดียวว่า token ใช้รีเซ็ตรหัสผ่านได้หรือไม่

### 12.3 เกาะ 3 — Authorization & Access Control

| Mission | TODO | Learner work |
| --- | ---: | --- |
| Ownership | 1 | เทียบ `user.id` กับ `document.ownerId` |
| IDOR/BOLA | 1–2 | อ่าน resource และ enforce ownership ก่อน response |
| Permission Policy | 2 | อ่าน trusted role และตรวจ action ใน permissions |
| Tenant Isolation | 2–3 | อ่าน Server tenant และเติม tenant comparison ใน callback ที่เตรียมไว้ |
| Mass Assignment | 3–4 | อ่าน safe fields, ตรวจสิทธิ์เปลี่ยน role และกำหนด role เมื่ออนุญาต |

Tenant Isolation ต้อง prefill `records.filter(function (record) { ... })` เพื่อไม่ทดสอบ syntax ของ `filter`

Mass Assignment นิยาม decision เดียวว่า Server คัดลอกเฉพาะ field ที่ผู้ใช้มีสิทธิ์แก้ Starter ต้อง prefill `updatedUser`, normal writable fields และ role-preserving default ไม่ให้ผู้เรียนสร้าง dynamic object เอง

### 12.4 เกาะ 4 — Session, Cookie & CSRF

| Mission | TODO | Learner work |
| --- | ---: | --- |
| Cookie Flags | 1 | ตั้ง `httpOnly: true` |
| Session Rotation | 1–2 | ตรวจ security event และคืน state ที่สั่งสร้าง Session ID ใหม่ |
| Session Expiration | 2 | สร้าง idle/absolute booleans และรวม policy |
| CSRF Token | 2–3 | อ่าน header/session token และเปรียบเทียบ |
| Logout Revocation | 3 | สร้าง logout state transition ตาม contract |

Session Rotation ต้องแสดงผลว่า `login`, `password-change` และ `privilege-change` สร้าง Session ID ใหม่ ส่วน `page-view` ไม่ rotate ห้ามจบที่ boolean ที่ไม่มีความหมายต่อ session state

Logout ล็อก response state เป็น:

```js
{
  revoked: true,
  sessionId: null,
  user: null
}
```

ผู้เรียนไม่ต้องเดาระหว่าง `null`, `undefined` หรือ empty string

### 12.5 เกาะ 5 — Secure Configuration

| Mission | TODO | Learner work |
| --- | ---: | --- |
| Safe Secret Lookup | 1 | ตรวจ secret name กับ allowlist ก่อนอ่าน configuration |
| Safe Public Error | 1–2 | อ่าน error code และคืน generic public response |
| Safe Audit Event | 2 | อ่าน safe fields และเลือก object ที่อนุญาตให้ log |
| CSP Policy | 2–3 | อ่าน nonce, กำหนด `object-src` และเติม directive ใน template |
| CORS Allowlist | 3–4 | อ่าน origin, exact-match allowlist และเลือก prepared response shape |

Safe Secret Lookup ต้องสื่อว่าความเสี่ยงคือการเลือก configuration key ตาม untrusted input ไม่ใช่การตรวจความแข็งแรงของค่า secret

CSP prefill nonce handling, directive structure และ `.join('; ')` ห้ามให้ผู้เรียนแต่ง policy string จากศูนย์

CORS prefill allowed/denied header shapes และ Explain Box ต้องระบุว่า CORS ควบคุมว่า Browser origin ใดอ่าน response ได้ แต่ไม่แทน Authentication หรือ Authorization

## 13. Validation และ Tests

เพิ่ม automated coverage ต่อไปนี้:

1. มี Data Contract ที่ valid ครบ 25 Missions
2. function signature และ parameter order ตรงกับ Starter, Solution และ examples
3. structured returns และ safe/unsafe branch shapes ครบ
4. required paths อ้าง field และ edit ID ที่มีอยู่จริง
5. Full Panel, Sticky Dock และ Mobile Sheet ใช้ Contract view model เดียวกัน
6. Guided มี 1 TODO; Practice อยู่ใน guidance หรือมี valid `progressionRationale`
7. Starter compile, execute และ simulation ทำงานครบทุกข้อ
8. Starter มี observable unsafe result อย่างน้อยหนึ่งกรณี
9. Solution ผ่าน Security tests ทั้งหมด
10. Semantic AST diff เปลี่ยนเฉพาะ editable regions
11. TODO ทั้งหมดใน Mission สนับสนุน Security decision เดียว
12. Explain Box ครอบคลุม syntax ที่ learner ต้องพิมพ์
13. Unknown dot/literal-bracket path แสดง diagnostic ที่ถูกต้อง
14. Dynamic property access ใช้ behavior ตามหัวข้อ 9
15. Sticky behavior, dialog focus trap, Escape, backdrop, focus restore และ body cleanup ผ่าน tests
16. Light/Night และ viewport 390×844 ไม่มี horizontal page overflow
17. Beginner-agent audit แบบ read-only ผ่าน 25/25
18. Full tests, ESLint, production build และ `git diff --check` ผ่าน

## 14. Migration Strategy

1. เพิ่ม data model, validator, view model และ tests ก่อนเปลี่ยน UI
2. เพิ่ม Full Contract, Desktop Dock และ Mobile Sheet โดยใช้ view model เดียวกัน
3. เพิ่ม contract diagnostics และ Battle Log feedback
4. ย้าย Mission ทีละเกาะ พร้อม focused tests
5. ตรวจ progression exception และ semantic editable regions ทุกครั้ง
6. รัน portfolio contract, full suite และ beginner-agent audit
7. ตรวจ learner flow จริงทั้งสอง theme และ viewport แคบ

Exercise IDs, XP keys และ progress identity ต้องคงเดิมระหว่าง migration

## 15. Non-goals

- ไม่เพิ่มเกาะ 6–7
- ไม่เปลี่ยน Final Boss
- ไม่เพิ่ม Database หรือ persistence model ใหม่
- ไม่ทำ autocomplete หรือ IDE เต็มรูปแบบ
- ไม่แก้ key ให้อัตโนมัติ
- ไม่บังคับ dynamic property access ใน Beginner Lab
- ไม่รื้อ Theory/Quiz ยกเว้นข้อความที่จำเป็นให้ตรงกับ SQL, XSS, CORS และ Mission ที่เปลี่ยนชื่อ

## 16. Definition of Done

งานเสร็จเมื่อผู้เรียนสามารถ:

- ระบุได้ว่าข้อมูลมาจาก parameter และ property ใดโดยไม่เดาชื่อ key
- เขียน property access, normalization และ condition ตาม progression
- อธิบาย Security decision เดียวของแต่ละ Mission ได้
- แยก Data Contract error, JavaScript error และ Security failure ออกจากกัน
- เห็น safe/unsafe behavior จาก simulation และ Battle Log
- เปิดดู Contract ใกล้ Editor ได้ทั้ง Desktop และ Mobile

พร้อมกับที่ระบบผ่าน acceptance tests ในหัวข้อ 13 ครบทุกข้อ
