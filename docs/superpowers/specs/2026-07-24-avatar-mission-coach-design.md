# Avatar Mission Coach Design

**Date:** 2026-07-24  
**Status:** Approved design; awaiting written-spec review  
**Scope:** Beginner learning flow across all Secure Quest lab missions

## 1. Purpose

Make the existing left-side Avatar the learner's primary in-the-moment coach. A beginner must be able to see what to do next, which JavaScript syntax to use, why it is the right security decision, and where to edit without repeatedly scrolling between explanation and editor.

The design preserves the existing **GUIDE** button as the full, reviewable mission guide. The Avatar Coach is a short, actionable companion; GUIDE is the complete reference.

## 2. Learner outcome

For every mission, a learner with little JavaScript background can answer:

1. What should I change now?
2. Which syntax should I use here?
3. What goes into that syntax and what result comes out?
4. Why does this protect the system?
5. If a test fails, which learning step should I revisit?

The intended loop is:

`read one step → jump to its TODO → edit → run → revisit the relevant step if needed`

The UI must never require a learner to infer an API name that is being taught for the first time.

## 3. Existing roles retained

| Surface | Role after this change |
| --- | --- |
| Avatar / Goal Companion | Primary Mission Coach; one actionable step at a time beside the editor. |
| GUIDE button and modal | Full mission reference: input, output, example, and all guide steps. |
| Explain Box | Quick reference for concepts and syntax; supports the Coach but does not replace it. |
| Data Contract / Available Data | Source of truth for fields, shapes, and expected results. |
| Battle Log | Test result plus one non-spoiling route back to the relevant Coach step. |

No new floating widget or persistent card is introduced.

## 4. Mission Coach behavior

### 4.1 Current-step card

The Avatar bubble shows one step only, with these fields in this order:

1. Progress: `ขั้น N จาก M · TODO N`
2. Plain-language instruction: what to do now.
3. Syntax callout: the exact syntax or code pattern to use.
4. Meaning: what values it receives and what it returns or changes.
5. Security reason: why this decision is safe in this mission.
6. Checkpoint: a small observable expectation.
7. Controls: previous step, `พาไป TODO N`, next step, and `ดู GUIDE เต็ม`.

Example copy for an allowlist mission:

> **ทำตอนนี้:** ตรวจว่าค่าที่ผู้ใช้ส่งมาอยู่ในรายการที่ระบบอนุญาตไหม  
> **ใช้โค้ดนี้:** `allowed.includes(normalized)`  
> **มันทำงานอย่างไร:** ส่งรายการ `allowed` และค่าที่จัดรูปแล้วเข้าไป ถ้าเจอจะได้ `true`; ถ้าไม่เจอจะได้ `false`  
> **ทำไมต้องใช้:** เราต้องการยอมรับเฉพาะค่าที่ระบบรู้จัก ไม่ปล่อยค่าที่ผู้ใช้ตั้งเองไปใช้ต่อ

Copy must name new syntax directly. It must introduce technical Thai/English terms naturally on first use; no unexplained terms such as “sink”, “fallback”, or “normalize” may be the only explanation.

### 4.2 Navigation and focus

- The first step is selected on entering or changing a mission.
- Moving between steps is learner-controlled; typing, testing, and passing must not auto-advance it.
- `พาไป TODO N` moves focus to the matching editable TODO region in the editor without discarding the draft.
- The call-to-action is rendered only when the guide step has an actual matching editable TODO.
- If a guided example contains prepared non-editable setup, copy must say it is already prepared. Guide, starter, and Coach must agree on what may be changed.

### 4.3 Desktop and mobile

- Desktop: keep the Avatar in its existing fixed lower-left position. Its bubble is readable beside, not inside, the editor and remains collapsible.
- Mobile: Avatar remains the existing floating trigger. The opened bubble is compact, scrolls internally when needed, and can be minimized immediately. It must not obscure Run, bottom navigation, or test output.
- The Coach must meet the existing 390 × 844 no-overflow requirement and reduced-motion behavior.

## 5. GUIDE behavior

GUIDE remains a full-screen/modal learning reference. It includes the mission's input, output, example, and every step. It is intentionally not the primary tool for the edit loop because it correctly behaves as an accessible modal and pauses interaction with the editor.

The Coach has a `ดู GUIDE เต็ม` action for learners who want a broader explanation or to revisit a previous step. This preserves the full guide's value without forcing a context switch for each edit.

## 6. Test-to-step feedback

Each security test may identify one related Coach step. On a failed test, Battle Log shows one short next action below that test:

> ลองกลับไปดูขั้น 2: ตรวจค่าจาก allowlist  
> Test นี้กำลังเช็กว่าค่าที่ไม่อยู่ในรายการถูกปฏิเสธ

The action selects that Coach step. It does not inject code, reveal the full solution, or skip directly to an answer. If a test has no reliable one-step mapping, Battle Log keeps the existing expected/received output without invented advice.

## 7. Curriculum data contract

Guide/Coach data needs stable links instead of relying on display order alone:

- `stepId`: stable identifier for a guide step.
- `editablePointId`: optional matching TODO/editable-region identifier.
- `syntax`: exact code or pattern being taught.
- `syntaxMeaning`: plain description of input and output/effect.
- `why`: mission-specific security reason.
- `checkpoint`: learner-visible expected outcome.
- Each test may include `guideStepId` only where the connection is unambiguous.

The existing course validation must ensure:

- every `editablePointId` exists once in the mission's editable regions;
- any `guideStepId` used by a test exists in that mission;
- every mission introduces its declared syntax through understandable Coach/Guide data;
- starter code, Guide scope, Coach scope, and actual editable points agree.

## 8. Known correction before rollout

`input-1-validation` currently conflicts: the guide teaches optional field access (`input?.name ?? ""`) while its starter says to edit only the existing TODO and reads `input.name`/`input.age` directly.

Before enabling Coach links, resolve this by choosing one explicit lesson contract:

- prepared safe access: keep it non-editable and explain that setup is already provided; or
- taught safe access: add a real editable TODO and a missing-field test.

Do not publish a guide step that asks the learner to make an edit the editor says not to make.

## 9. Rollout

1. Correct the guide/starter/editable-region contract for Lab 1.
2. Build the Avatar Coach and test-to-step links for Island 1 as a pilot.
3. Review it using the beginner persona: first edit, first syntax encounter, failed test, GUIDE fallback, desktop, and 390 × 844 mobile.
4. Apply the validated data contract and writing rules to the remaining islands.

## 10. Acceptance criteria

- Every new syntax is explicitly named in the Coach, with plain input/output meaning and a mission-specific reason.
- A learner can move from the Coach to the matching TODO without manual document searching.
- GUIDE still opens the complete guide and remains accessible.
- Failed mapped tests identify a relevant step without revealing a solution.
- The Coach does not auto-advance or overwrite editor content.
- All Coach links point only to real guide steps and editable TODOs.
- Layout remains usable at desktop and 390 × 844 mobile with no document-level horizontal overflow.
- Existing accessibility, focus restoration, reduced-motion, theme, draft persistence, runner, and security restrictions remain intact.

## 11. Verification

Add focused tests for data-link validation, Coach navigation, focus/jump behavior, GUIDE fallback, mapped failure feedback, copy contracts, collapsed/mobile layout, and regression protection for Lab 1's agreed editing scope. Run:

```powershell
npm test
npm run lint
npm run build
```

Manual learner checks must use plain-language prompts: identify the next edit, explain the shown syntax in their own words, intentionally fail a mapped test, follow the recovery action, and complete the mission without applying the full solution.
