# Thai Lab Check Feedback Design

## Goal

Make every learner-visible result in the mission run panel Thai, actionable, and derived from each exercise's declared policy instead of generic engineering labels.

## UI language

- `Syntax Check` becomes `1. ตรวจไวยากรณ์โค้ด`.
- `Runtime & Sandbox Check` becomes `2. ตรวจการรันโค้ด`.
- `Behavior Tests` becomes `3. ทดสอบกรณีที่ต้องอนุญาต`.
- `Security Tests` becomes `4. ทดสอบกรณีที่ต้องปฏิเสธ`.
- Secure status becomes `โค้ดนี้ผ่านเงื่อนไขความปลอดภัย`.
- Failure status begins with `ต้องแก้:` and states the concrete learner requirement.

## Policy metadata

Each Scenario Policy requirement has a Thai learner-facing sentence. Test labels are derived from the case label plus its requirement text; generated labels such as `Regression accepted boundary` are never rendered. Existing case labels must be Thai.

## Failure feedback

For a failed test, show the expected decision (`ต้องอนุญาต` / `ต้องปฏิเสธ`) and a short requirement explanation. The simulator Result Card retains request, expected decision, actual decision, and mock-database effect.

## Scope

Apply to all V3 labs through shared `LabChecks`, Scenario Policy generator, and custom Rate Limiting descriptors. Do not translate source code identifiers or standard security terms such as CSRF/CSP.

## Verification

Automated tests assert there are no learner-visible generic English stage labels or generated regression labels, and that a failed condition presents a Thai corrective message.
