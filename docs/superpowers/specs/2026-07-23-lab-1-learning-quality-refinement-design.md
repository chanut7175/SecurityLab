# Lab 1 Learning Quality Refinement Design

**Date:** 2026-07-23
**Status:** Approved design
**Scope:** Secure Lab, Island 1, Missions 1–5

## 1. Purpose

Refine Island 1 curriculum wording so beginners understand each Security decision instead of copying API names or decoding unexplained terminology.

This change updates curriculum data and regression tests only. It does not redesign the interface or change the lesson architecture.

## 2. Locked Constraints

- Preserve Story → Data Contract → Explain Box → Available Data → Starter → Battle Log.
- Do not modify React components, CSS, page structure, or data-flow architecture.
- Preserve all current Security concepts.
- Preserve every Mission's difficulty, progression level, TODO count, function signature, control flow, and XP identity.
- Preserve the existing Starter/Solution behavior except for the `params` to `values` terminology cleanup in legacy Mission 4 curriculum data.
- Keep one primary Security decision per Mission.
- Goals describe desired behavior and do not expose answer APIs or property names.
- Explain Box and Data Contract may introduce implementation details.
- Change only Island 1 curriculum data and regression tests.

## 3. Goal Policy

A Goal states what safe behavior the learner must achieve. It must not reveal the exact property, operator, placeholder, return syntax, or API that completes the Mission.

### Mission 1

Replace the implementation-oriented Goal with:

> ตรวจชื่อและอายุจาก Profile Request ให้อยู่ในรูปแบบมาตรฐาน และยอมรับเฉพาะชื่อ 2–40 ตัวกับอายุจำนวนเต็ม 13–120

The Goal must not mention `trim`, `Number`, or `{ ok, value }`.

### Mission 2

Keep the existing behavior-oriented Goal:

> คืน newest, oldest หรือ popular เท่านั้น และใช้ newest เมื่อไม่รู้จัก

### Mission 3

Use:

> แสดง Comment เป็นข้อความธรรมดาโดยไม่ตีความข้อมูลผู้ใช้เป็น HTML และรักษาข้อความเดิมไว้

The Goal must not mention `textContent`.

### Mission 4

Use:

> ทำให้ข้อมูล Email ไม่สามารถเปลี่ยนโครงสร้าง SQL ที่ Server ใช้ค้นหาได้

The Goal must not mention `?`, `params`, `values`, or a return property.

### Mission 5

Use:

> อนุญาตเฉพาะชื่อไฟล์ที่อยู่ในพื้นที่ดาวน์โหลด และปฏิเสธชื่อที่พยายามออกนอกพื้นที่ด้วย `..`, `/` หรือ `\`

The Goal must not assume the learner already knows the word separator.

## 4. Mission 3 — Safe Text Sink

Keep the existing two TODOs and Applied progression.

The Explain Box introduces concepts in this order:

1. `response.comment`: untrusted text from the API.
2. `Sink`: the place where untrusted data is written or rendered.
3. `innerHTML`: tells the Browser to interpret the value as HTML structure.
4. `textContent`: tells the Browser to render the value as text, so `<` and `>` remain ordinary characters.

The learner must understand the decision:

- `innerHTML` changes text into HTML interpretation.
- `textContent` preserves the original comment as text.
- Safety comes from choosing a sink that matches the required output context, not from memorizing an API name.

The Data Contract remains the discoverable source for `response.comment` and the safe output branch containing `textContent`.

## 5. Mission 4 — Parameterized Query

Keep the existing three TODOs and Combined progression.

Use `values` as the only collection term throughout Mission 4:

```js
{
  text,
  values
}
```

Replace every `params` occurrence in Mission 4 curriculum data, including legacy and non-runtime fields in `src/data/islands/untrusted-input.js`, not only the active progressive override.

The rule applies to:

- Goal
- Starter and Solution curriculum source
- Return Contract and Data Contract
- Explain Box
- examples
- tests
- hints, learning contracts, guide steps, simulation data, and other Mission-owned legacy copy

The Explain Box shows the separation visually through content:

```text
SQL Template
SELECT id, email FROM users WHERE email = ?

Values
["nut@example.com"]
```

It also explains that `?` is the position where the database driver binds one value.

Remove `Parameterization is not Sanitization` from Mission 4. Do not add Sanitization or another Security topic elsewhere in Island 1 during this change.

The single Security decision remains: SQL text and values travel as separate parts.

## 6. Mission 5 — Path Traversal

Keep the existing four TODOs, function shape, control flow, and Independent progression.

Add these Explain Box concepts:

- `Path Traversal`: using a name such as `../secret.txt` to try to escape the allowed directory.
- `Folder separator`: `/` and `\`, the characters used to divide folders in a path.
- `Containment`: the requested file must stay inside the Server-approved `/srv/downloads` directory.

Connect every check to one policy:

> Rejecting `..`, `/`, `\`, absolute paths, and empty names all enforces the same rule: the file must remain inside the allowed download directory.

Add both cases to Data Contract examples:

```text
ยอมรับ: guide.pdf → /srv/downloads/guide.pdf
ปฏิเสธ: ../secret.txt → path = null
```

Use those explicit mappings as Security Test labels so the existing Battle Log displays both outcomes after a run. Do not modify Battle Log or Result components.

## 7. Regression Tests

Tests must verify:

- Mission 1 Goal excludes implementation details.
- Mission 3 Goal excludes `textContent`.
- Mission 3 Explain Box defines Sink, `innerHTML`, and `textContent` and distinguishes HTML interpretation from text rendering.
- Mission 4 serialized curriculum data contains no case-insensitive `params`.
- Mission 4 legacy source owned by the Mission contains no `params`.
- Mission 4 consistently returns `{ text, values }` in Starter, Solution, contracts, examples, and tests.
- Mission 4 contains no `Parameterization is not Sanitization`.
- Mission 4 Explain Box presents SQL Template, placeholder, and Values separately.
- Mission 5 Goal names `..`, `/`, and `\` without unexplained separator terminology.
- Mission 5 Explain Box defines Path Traversal, Folder separator, and Containment.
- Mission 5 Data Contract includes accepted and rejected examples.
- Mission 5 Security Test labels show both explicit mappings.
- All five official Solutions, schema validation, editable-region validation, TODO counts, difficulty values, and progression levels remain valid.

Run:

```powershell
npm test
npm run lint
npm run build
```

Existing tests that assert superseded wording may be updated to the locked curriculum behavior. Do not remove validation or reduce coverage.

## 8. Non-Goals

- No UI redesign.
- No React or CSS changes.
- No new component or metadata schema.
- No changes outside Island 1 curriculum data and its regression tests.
- No new Security topic.
- No difficulty, progression, TODO-count, or control-flow changes.
