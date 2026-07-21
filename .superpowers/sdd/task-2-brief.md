### Task 2: Thai Compile/Test Copy and Test Labels

**Files:**
- Create: `src/ui-copy.js`
- Create: `tests/localization.test.js`
- Modify: `src/App.jsx`
- Modify: `src/data/course.js`
- Modify: `tests/course-guides.test.js`

**Interfaces:**
- Produce a frozen `UI_COPY` object used by output/status/runner controls.
- Every `activity.tests[].label` must contain at least one Thai code point.
- Existing test objects retain `{ label, args, expected }`; runner protocol must not change.

- [ ] **Step 1: Write failing localization tests**

Create `tests/localization.test.js` with two tests:
1. every value in `UI_COPY` contains Thai text;
2. every test label across 25 exercises and the final project contains Thai text.

- [ ] **Step 2: Confirm RED**

Run `node tests/localization.test.js`; expected failure because `src/ui-copy.js` is missing.

- [ ] **Step 3: Add the Thai copy source**

Create `src/ui-copy.js` exporting a frozen object with these exact keys and Thai values:
`outputTitle`, `allPass`, `checkCode`, `expected`, `received`, `compileError`, `running`, `emptyOutput`, `runMission`, `runningMission`, `reset`, `missionCleared`, `testsPassed`, `nextMission`.

Required values:
- outputTitle: ผลการรันและทดสอบ
- allPass: ผ่านทั้งหมด
- checkCode: ตรวจโค้ดอีกครั้ง
- expected: ค่าที่ควรได้
- received: ค่าที่ได้รับ
- compileError: คอมไพล์ไม่สำเร็จ
- running: กำลังคอมไพล์และรันชุดทดสอบ...
- emptyOutput: กดรันภารกิจเพื่อดูผลลัพธ์ตรงนี้
- runMission: รันภารกิจ
- runningMission: กำลังรัน...
- reset: เริ่มโค้ดใหม่
- missionCleared: ภารกิจสำเร็จ
- testsPassed: ผ่านชุดทดสอบทั้งหมดแล้ว!
- nextMission: ภารกิจถัดไป

- [ ] **Step 4: Translate every data-level test label**

Translate every `tests[].label` in `src/data/course.js` to clear Thai in the existing activity/test order. Preserve every `args`, `expected`, solution string, test count, and test order exactly. Coverage spans Lab 1-1 through 5-5 and `final-project`; labels should describe the original behavior accurately, including pass/reject/security outcomes.

- [ ] **Step 5: Use `UI_COPY` in existing output and controls**

Import `UI_COPY` in `src/App.jsx` and replace learner-facing runner strings only: output title, pass/fail status, expected/received labels, compile-error title, run/running button text. Do not restructure the UI yet; later tasks handle that.

- [ ] **Step 6: Extend the course regression**

Add a regression test to `tests/course-guides.test.js` that iterates all exercises plus the final project and asserts every test label matches `/[\u0E00-\u0E7F]/`.

- [ ] **Step 7: Verify Task 2**

Run:
- `node tests/localization.test.js` — expected 2/2 pass.
- `node tests/course-guides.test.js` — all guide, official-solution, and Thai-label tests pass.
- full `npm test` once before reporting.

Checkpoint: the existing interface and all runner test names are Thai without changing runner semantics.

Global constraints:
- Every compile/test status and every learner-facing test-case label is Thai.
- Preserve runner data contracts and official solution behavior.
- Do not initialize Git, commit, or touch files outside this task.
