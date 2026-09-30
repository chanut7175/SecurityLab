# Learner Data Contracts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Make every V3 Lab tell a beginner the exact backend input contract, decision rules, and mock examples required to solve the mission.

**Architecture:** Store a learner-facing contract alongside each Scenario Policy so the policy and visible explanation use the same source data. Generate contracts for the 23 policy concepts from their secure policy definition and provide scenario-specific contracts for Input Validation and Rate Limiting. Render the contract in Mission Brief and enforce completeness in schema/audit tests.

**Tech Stack:** React, JavaScript, Vite, Node test runner.

## Global Constraints

- Cover all 125 V3 exercises, using mock data only.
- Show exact field types, required fields, comparison boundaries, allowlist values, normalization, backend function signature, return shape, and accepted/rejected examples.
- Do not make App Preview form fields editable in this phase.
- Do not stage, commit, or push any changes.

---

### Task 1: Define and validate learner contracts

**Files:**
- Modify: `src/data/curriculum-v3/scenario-policy.js`
- Modify: `src/data/curriculum-v3/schema.js`
- Test: `tests/learner-contract.test.js`

**Interfaces:**
- Produces `scenarioPolicy.learnerContract` with `functionSignature`, `returnShape`, `inputs`, `rules`, `acceptedExample`, and `rejectedExample`.

- [x] **Step 1: Write failing tests** for a missing learner contract and an incomplete allowlist rule.
- [x] **Step 2: Run the test** and confirm the schema/audit does not yet require it.
- [x] **Step 3: Implement validation** for a complete contract and add schema enforcement.
- [x] **Step 4: Run the test** and confirm contract validation passes.

### Task 2: Attach exact contracts to curriculum policies

**Files:**
- Modify: `src/data/curriculum-v3/policy-concept.js`
- Modify: `src/data/curriculum-v3/chapters/untrusted-input/input-validation-scenarios.js`
- Modify: `src/data/curriculum-v3/chapters/authentication/rate-limiting.js`
- Test: `tests/learner-contract.test.js`

**Interfaces:**
- Consumes the learner contract validation from Task 1.
- Produces a complete contract for every generated exercise.

- [x] **Step 1: Write failing curriculum assertions** for exact Input Validation allowlists and Rate Limiting thresholds.
- [x] **Step 2: Run the test** and confirm the contracts are absent.
- [x] **Step 3: Generate legacy-policy contracts** from each definition and add detailed contracts to the two scenario-specific concepts.
- [x] **Step 4: Run the test** and confirm all 125 exercises provide learner data.

### Task 3: Render the learner contract in Mission Brief

**Files:**
- Modify: `src/components/labs/V3MissionBrief.jsx`
- Modify: `src/styles/full-stack-lab.css`
- Test: `tests/v3-mission-brief-contract.test.js`

**Interfaces:**
- Consumes `exercise.scenarioPolicy.learnerContract`.
- Produces a Thai Mission Brief section headed `สัญญาข้อมูลที่ต้องทำ`.

- [x] **Step 1: Write a failing server-render test** for the section and exact allowlist values.
- [x] **Step 2: Run the test** and confirm the section is absent.
- [x] **Step 3: Render concise Thai contract cards** for inputs, rules, and accepted/rejected examples; add responsive styling.
- [x] **Step 4: Run the test** and confirm the exact information is visible.

### Task 4: Verify the curriculum

**Files:**
- Modify: `tests/v3-mission-goals.test.js`
- Test: `tests/curriculum-v3-scenario-audit.test.js`

- [x] **Step 1: Replace the stale name/age-only assertion** with scenario-specific Input Validation expectations.
- [x] **Step 2: Run targeted tests, lint, and production build.**
- [x] **Step 3: Review the diff** to confirm no unrelated files were changed and no files are staged or committed.
