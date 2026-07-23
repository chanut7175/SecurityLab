# Goal Companion TODO Coach Design

**Date:** 2026-07-23
**Status:** Approved design
**Scope:** Avatar Coach inside all 25 Coding Lab Missions

## 1. Purpose

The Goal Companion currently shows the active Mission title, objective, and Security concept. It does not explain the individual edits the learner must make. Beginner learners can therefore understand the outcome but still be unsure how to start each TODO.

Add a new learner-facing section named **สิ่งที่ต้องทำ** between **เป้าหมาย** and **แนวคิด Security**. It must guide the learner through every declared editable region, show an intentionally unsafe code example, and reduce the amount of direct help as the Mission progresses from Guided to Independent.

The Coach must reinforce the Security decision. It must not become a second solution panel or a JavaScript syntax test.

## 2. Design Principles

1. Mission Contract data remains the source of truth.
2. Every displayed Coach task maps to one stable editable-region ID.
3. Every TODO in the Mission remains visible at every progression level.
4. Later Missions reduce direct hints; they do not hide required work.
5. Unsafe examples are clearly labeled and cannot be copied into the Editor through the Coach.
6. The Coach never reads, grades, or interprets the learner's current code.
7. The feature must preserve the existing 390×844 no-horizontal-overflow contract.

## 3. Source Data

The Coach derives its task list from the active `challenge`:

- `starterCode`: marker order and default unsafe code snippets
- `editableRegions[].id`: stable identity
- `editableRegions[].securityRole`: the Security purpose of each edit
- `editableRegions[].requiredPaths`: relevant Available Data paths
- `progressionLevel`: Guided, Supported, Applied, Combined, or Independent
- optional `coach.edits[editId]`: authored overrides for presentation quality

The Coach must not maintain a second independent TODO list.

### 3.1 Optional metadata

A Mission may provide:

```js
coach: {
  edits: {
    'sort-allowed': {
      unsafeCode: 'const isAllowed = true',
      prompt: 'ถ้าค่านี้เป็น true ตลอด Server จะยอมรับอะไรบ้าง?'
    }
  }
}
```

Rules:

- Keys must reference declared `editableRegions[].id` values.
- `unsafeCode` is display-only text.
- `prompt` is a learner-facing question, not an answer.
- Missing metadata falls back to Contract-derived content.
- Metadata must never redefine `securityRole`, `requiredPaths`, marker order, or the correct Solution.

## 4. Goal Companion Task View Model

Introduce a pure function such as:

```js
buildGoalCompanionTasks(challenge)
```

It returns UI-neutral task records containing:

```js
{
  id,
  number,
  securityRole,
  requiredPaths,
  unsafeCode,
  prompt,
  guidanceLevel
}
```

### 4.1 Marker mapping

1. Read `TODO(edit-id):` markers from `starterCode` in source order.
2. Match each marker to `editableRegions` by exact ID.
3. Use the matching Starter expression or statement as the default `unsafeCode`.
4. Apply an optional `coach.edits[editId]` presentation override.
5. Return tasks in Starter marker order.

The builder must not use array position as identity.

### 4.2 Safe fallback behavior

- No editable regions: return an empty task list and omit the section.
- Unknown or duplicate marker: omit the invalid task from rendering; course validation must report the schema error.
- Missing authored prompt: create a progression-appropriate prompt from `securityRole` and `requiredPaths`.
- Missing snippet: show no code block for that task rather than inventing code.
- Missing or unknown progression level: use the least revealing Independent presentation.

## 5. Progression Behavior

All levels show every TODO number and Security role.

### Guided — Mission 1

- Show the unsafe code.
- Show every relevant property path.
- Explain what must change and why the current behavior is unsafe.
- Use a direct leading question without showing the correct expression.

### Supported — Mission 2

- Show the unsafe code.
- Show relevant property paths.
- Ask which declared value or allowlist should control the decision.
- Do not state the finished condition.

### Applied — Mission 3

- Show the unsafe code and Security role.
- Mention the data category, but do not prescribe the exact condition or API call.
- Ask the learner to identify why the Starter decision is unsafe.

### Combined — Mission 4

- Show the unsafe code and a concise effect of leaving it unchanged.
- Keep each TODO separate while framing them as one Security decision.
- Do not list the recommended operator or method.

### Independent — Mission 5

- Show a compact TODO checklist and the unsafe code.
- State the Security outcome only.
- Do not separately reveal property paths, API names, operators, or the final condition.

Progression changes hint distance, not the number of required tasks.

## 6. Goal Companion UI

The expanded bubble order is:

1. Current Mission header
2. Mission title
3. เป้าหมาย
4. สิ่งที่ต้องทำ
5. แนวคิด Security

Each Coach task renders as an ordered-list item containing:

- `TODO 1`, `TODO 2`, and so on
- Security-role description
- optional relevant-data row based on progression
- visible text label `⚠ ตัวอย่างที่ยังไม่ปลอดภัย`
- display-only `<pre><code>` snippet
- one short guiding question

The unsafe label must be text, not color alone. The section must not contain an Apply, Copy, or Insert button.

## 7. Layout and Accessibility

- The TODO section uses a programmatic heading and `<ol>`.
- Code snippets wrap safely or scroll within their own bounded area.
- The bubble retains its internal vertical scrolling.
- The speech tail remains outside the inner scroller and must not cause horizontal overflow.
- Desktop and mobile preserve readable type sizes already established by the project.
- At 390×844, the companion and its code blocks remain inside the document viewport.
- Collapsed Coach behavior and stored preference remain unchanged.
- Mission changes immediately replace the task list; previous-Mission tasks must not remain in the DOM.

## 8. Validation

Course validation must confirm:

- every `coach.edits` key references a declared editable-region ID;
- every rendered marker has a matching editable region;
- marker order remains stable;
- authored `unsafeCode` and `prompt`, when present, are non-empty strings;
- Coach metadata does not introduce a fifth editable region or alter progression rules.

Validation errors prevent invalid curriculum data from being treated as a complete course.

## 9. Testing Strategy

### Unit tests

- Build ordered tasks from marker IDs rather than array position.
- Use Starter snippets when no override exists.
- Apply an authored override without changing Contract fields.
- Verify the five progression presentations.
- Verify empty, duplicate, unknown-marker, and unknown-progression fallbacks.

### Component tests

- Render content in the order Objective → TODO Coach → Security Concept.
- Render all TODOs with the unsafe label and display-only code.
- Omit the section for Missions without editable regions.
- Replace all task content when the active Mission changes.
- Preserve collapsed-state behavior.

### Portfolio and schema tests

- Audit all 25 Missions.
- Verify stable edit-ID mapping and valid optional overrides.
- Verify each Mission receives the correct progression treatment.

### Layout and browser acceptance

- Preserve bubble scroll and speech-tail overflow behavior.
- Check Desktop and 390×844 Mobile.
- Check both Light and Night themes.
- Confirm no document-level horizontal overflow.
- Confirm no Coach control can insert the unsafe example into the Editor.

## 10. Non-Goals

- No automatic analysis of learner code.
- No adaptive AI hints.
- No new XP, completion, or persistence behavior.
- No changes to Solutions or Security tests.
- No duplication of the full Data Contract inside the Coach.
- No executable or directly applicable unsafe code controls.
