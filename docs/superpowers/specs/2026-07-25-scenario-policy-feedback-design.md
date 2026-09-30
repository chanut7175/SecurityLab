# Scenario-specific Policy and Simulator Feedback Design

**Date:** 2026-07-25  
**Status:** Approved in conversation  
**Repository:** `C:\Users\chanu\web-security-sandbox`  
**Git constraint:** Implement on `main`; do not stage, commit, or push.

## Goal

Make all 125 Curriculum V3 exercises teach real adaptation. Every exercise must use scenario-specific fields, boundaries, examples, and tests while preserving its parent Security concept. The simulator must clearly show whether the learner's current Backend made the expected decision.

## Scope

This design applies to the complete active V3 course:

- 5 World Map islands
- 25 Security concepts
- 5 exercises per concept
- 125 exercises total
- 24 concepts generated through the shared policy-concept factory
- The custom Rate Limiting concept and its stateful simulator

The change is not complete if only Input Validation, one island, one concept, or only the worked examples are migrated.

## Non-goals

- No real database, account, authentication, or external API.
- No `window.alert()` or blocking result modal for routine experiments.
- No intentionally exploitable server or unsafe browser execution.
- No change to the five-stage learning progression.
- No removal of the rule that syntax-valid but insecure code may run in the mock simulator.

## Current Problem

The policy generator currently accepts one `secureExpression`, one allowed input, and one denied input per concept. It reuses them for all five exercises and changes only the context label.

Input Validation therefore declares `age >= 13`, but its only rejected example also has a one-character name and a string age. A learner can change the policy to `age >= 1`; the rejected example still fails for unrelated reasons, so the incomplete test suite incorrectly reports the policy as secure.

The UI also records a simulation trace without a focused learner-facing pass/fail result. Compile success, Security correctness, and simulation correctness are visually too easy to confuse.

## Chosen Architecture

Use a Hybrid Scenario Policy model:

- Each of the five exercises owns explicit scenario policy data.
- Shared generators continue to create source code, previews, actions, tests, and curriculum records.
- The scenario policy is the single source of truth for learner copy and executable assertions.
- Runtime and simulation infrastructure remain reusable and mock-only.

Writing all 125 exercise records manually would maximize control but create excessive duplication. Algorithmically changing thresholds would be easier but would produce artificial lessons. Explicit scenario data plus shared generators provides content quality and maintainability.

## Scenario Policy Contract

Each exercise scenario declares:

```js
{
  id: 'checkout-input-validation',
  context: 'Checkout Form',
  story: 'ตรวจคำขอสั่งซื้อก่อนส่งเข้าสู่ Mock Order Database',
  fields: [
    { name: 'quantity', type: 'number' },
    { name: 'postalCode', type: 'string' }
  ],
  secureExpression:
    "Number.isInteger(input.quantity) && input.quantity >= 1 && input.quantity <= 10 && typeof input.postalCode === 'string' && input.postalCode.length === 5",
  requirements: [
    { id: 'quantity-range', text: 'quantity ต้องเป็นจำนวนเต็ม 1–10' },
    { id: 'postal-code-length', text: 'postalCode ต้องยาว 5 ตัวอักษร' }
  ],
  cases: [
    {
      id: 'quantity-at-minimum',
      label: 'ค่าที่ขอบล่าง',
      input: { quantity: 1, postalCode: '10110' },
      expectedAllowed: true,
      covers: ['quantity-range'],
      kind: 'boundary-equal',
      previewRole: 'valid'
    },
    {
      id: 'quantity-below-minimum',
      label: 'ต่ำกว่าขอบล่าง',
      input: { quantity: 0, postalCode: '10110' },
      expectedAllowed: false,
      covers: ['quantity-range'],
      kind: 'boundary-below',
      previewRole: 'denied',
      feedback: 'Backend ยอมรับ quantity 0 แต่โจทย์กำหนดค่าต่ำสุด 1'
    }
  ]
}
```

The final names may follow existing repository conventions, but all listed information and relationships are required.

## Contract Coverage Rules

Every exercise must contain:

- At least 2 accepted cases: a meaningful boundary value and a normal valid value.
- At least 4 rejected cases:
  - A boundary violation or concept-equivalent policy violation.
  - A wrong-type value.
  - A missing required value.
  - A concept-specific hostile or bypass attempt.
- Exactly one representative valid preview case.
- Exactly one representative denied preview case.
- Every declared requirement referenced by executable cases through `covers`.
- Every requirement covered by at least one accepted and one rejected assertion when that distinction is meaningful.

For a policy with a minimum and maximum, tests must include below minimum, equal minimum, equal maximum, and above maximum. For allowlists, ownership, roles, headers, cookies, secrets, or lifecycle policies, equivalent allow/deny edges replace numeric boundaries.

Within one concept, all five scenarios must have unique:

- Context and story.
- Field contract.
- Policy expression or structured policy.
- Requirement text and case inputs.

The five exercises still teach the same Security concept, but the learner must adapt the pattern rather than paste the first expression unchanged.

## Generated Exercise Data

The generator derives all of the following from the scenario policy:

- Mission Brief requirements.
- Frontend read-only form fields.
- Backend official solution.
- Worked-example comments.
- Preview request values.
- Valid and denied action descriptors.
- Behavior tests from accepted cases.
- Security tests from rejected cases.
- Result Card expectations and feedback.
- Mock database scenario metadata.

No separate hard-coded copy of a boundary or test input may exist in the Mission Brief, Preview action, or Result Card.

## Five-stage Progression

1. Worked Example: complete secure code with `// WHAT`, `// WHY`, and `// TRY`.
2. Guided Copy: different fields and boundaries with explicit adaptation guidance.
3. Reduced Guidance: different contract with fewer hints.
4. Edge Cases: emphasizes boundary equality, missing values, and fail-closed behavior.
5. Independent Adaptation: new scenario contract without answer-shaped guidance.

Input Validation examples are:

- Profile API: trimmed `name` length at least 2 and integer `age` at least 13.
- Checkout Form: integer `quantity` from 1–10 and five-character `postalCode`.
- Support Ticket: `subject` length at least 5 and `message` length from 20–500.
- Partner Portal: allowlisted `partnerId` and integer `seatCount` from 1–50.
- Developer Console: allowlisted `command` and integer `timeout` from 1–30 seconds.

The other 24 concepts follow the same variation standard. Rate Limiting varies identity, maximum failures, time window, and recovery behavior while retaining its stateful adapter.

## Compile and Completion Semantics

Compile has three independent outcomes:

- `accepted`: syntax and runtime boundary are valid, so the code may become an Active Build.
- `behaviorPassed`: every expected-allowed case returned the complete expected decision.
- `secure`: every expected-denied case returned the complete expected decision.

A syntax-valid build becomes active even when `behaviorPassed` or `secure` is false. This lets the learner experience an insecure implementation.

Exercise completion requires all three:

```js
result.accepted && result.behaviorPassed && result.secure
```

Denying everything must not complete an exercise merely because all Security tests were denied.

## Editor and Active Build State

Editing Backend code marks the source as dirty:

