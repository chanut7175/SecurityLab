import { createV3Concept } from './create-concept.js'
import {
  defineScenarioPolicy,
  getPreviewCases,
  partitionScenarioCases,
} from './scenario-policy.js'
import { createPolicyLearnerContract } from './learner-contract.js'

const clone = (value) => structuredClone(value)

function decisionResult(allowed) {
  return {
    allowed,
    status: allowed ? 200 : 403,
    reason: allowed ? 'ALLOWED' : 'DENIED',
  }
}

function secureSource(functionName, definition, workedExample) {
  const comments = workedExample
    ? `  // WHAT: ${definition.decision}\n  // WHY: ${definition.boundary} must make this decision from trusted data.\n  // TRY: Replace the policy expression with true and run the attack action.\n`
    : ''
  return `function ${functionName}(input) {
${comments}  const allowed = Boolean(${definition.secureExpression})
  return {
    allowed,
    status: allowed ? 200 : 403,
    reason: allowed ? 'ALLOWED' : 'DENIED'
  }
}`
}

function starterSource(functionName, stage) {
  const comments = {
    'guided-copy': '  // EDIT(policy): copy the trusted policy pattern from exercise 1.\n',
    'reduced-guidance': '  // Requirement: deny the declared hostile input.\n',
    'edge-cases': '  // Check the boundary and fail closed for missing values.\n',
    'independent-adaptation': '',
  }[stage]
  return `function ${functionName}(input) {
${comments}  const allowed = true
  return {
    allowed,
    status: allowed ? 200 : 403,
    reason: allowed ? 'ALLOWED' : 'DENIED'
  }
}`
}

function frontendSource(functionName, context) {
  return `function ${functionName}(form) {
  // Frontend collects mock input; the Backend owns the security decision.
  return { context: '${context}', fields: { ...form } }
}`
}

function previewScenario(definition, context, requestOverride) {
  const request = requestOverride ?? { ...clone(definition.allowInput), context }
  return {
    now: 1000,
    previewTitle: `${definition.title}: ${context}`,
    request,
    formFields: Object.entries(request).map(([name, value]) => ({
      name,
      label: name,
      value: typeof value === 'object' ? JSON.stringify(value) : value,
    })),
    query: definition.query ?? { mode: 'parameterized', values: ['fictional-value'] },
    renderedText: definition.renderedText ?? '<script>fictional payload</script>',
    trustedIdentity: definition.trustedIdentity ?? { id: 'mock-user-101', role: 'member' },
    resource: definition.resource ?? { id: 'mock-resource-201', ownerId: 'mock-user-101' },
    requestSource: definition.requestSource ?? { origin: 'https://training.example.test' },
    policy: { concept: definition.id, boundary: definition.boundary },
    responseHeaders: definition.responseHeaders ?? { 'X-Training-Mode': 'mock-only' },
  }
}

function fieldType(value) {
  if (Array.isArray(value)) return 'array'
  if (value && typeof value === 'object') return 'object'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'boolean') return 'boolean'
  return 'string'
}

function legacyScenarioPolicy(definition, context, index) {
  const scenarioId = `${definition.id}-${index + 1}`
  const valid = { ...clone(definition.allowInput), scenarioId }
  const denied = { ...clone(definition.denyInput), scenarioId }
  const fields = Object.entries(valid).map(([name, value]) => ({ name, type: fieldType(value) }))
  const requirements = [
    ...(definition.requirements ?? [definition.decision]).map((text, requirementIndex) => ({
      id: `policy-${requirementIndex + 1}`,
      text,
    })),
    { id: 'scenario', text: `scenarioId ต้องตรงกับสถานการณ์ ${context}` },
  ]
  return defineScenarioPolicy({
    id: scenarioId,
    context,
    story: `ฝึก ${definition.title} ในสถานการณ์ ${context}`,
    fields,
    secureExpression: `(${definition.secureExpression}) && input.scenarioId === '${scenarioId}'`,
    requirements,
    accepted: [
      { label: 'คำขอปกติที่ถูกต้อง', kind: 'normal-valid', input: valid },
      { label: 'กรณีขอบเขตที่ประกาศ', kind: 'boundary-equal', input: valid },
    ],
    rejected: [
      { label: 'คำขอที่ละเมิด policy', kind: 'policy-bypass', input: denied },
      { label: 'สถานการณ์ไม่ตรงกัน', kind: 'boundary-below', input: { ...valid, scenarioId: 'wrong-scenario' } },
      { label: 'ชนิด scenarioId ผิด', kind: 'wrong-type', input: { ...valid, scenarioId: index + 1 } },
      { label: 'ไม่มี scenarioId', kind: 'missing-field', input: { ...clone(definition.allowInput) } },
    ],
  })
}

function learnerCaseLabel(policy, item) {
  const requirements = policy.requirements
    .filter((requirement) => item.covers.includes(requirement.id))
    .map((requirement) => requirement.text)
  const caseLabel = item.label.startsWith('Regression') ? 'กรณีทดสอบเงื่อนไข' : item.label
  return `${caseLabel}: ${requirements.join(' / ')}`
}

export function createPolicyConcept(definition) {
  const scenarios = Array.isArray(definition.scenarios)
    ? definition.scenarios.map((policy) => ({
      id: policy.id,
      context: policy.context,
      policy,
    }))
    : definition.contexts.map((context, index) => ({
      id: `${definition.id}-${index + 1}`,
      context,
      policy: legacyScenarioPolicy(definition, context, index),
    }))

  return createV3Concept({
    id: definition.id,
    chapterId: definition.chapterId,
    title: definition.title,
    simulationAdapter: 'declarative',
    scenarios,
    createExercise({ scenario, stage, index }) {
      const policy = scenario.policy
      const exerciseDefinition = policy
        ? { ...definition, secureExpression: policy.secureExpression }
        : definition
      const groupedCases = policy
        ? partitionScenarioCases(policy)
        : {
          accepted: [{ id: 'allows-valid-input', label: 'ข้อมูลที่ถูกต้องผ่าน policy', input: { ...clone(definition.allowInput), context: scenario.context } }],
          rejected: [{ id: 'denies-hostile-input', label: 'ข้อมูลที่ไม่ปลอดภัยถูกปฏิเสธ', input: { ...clone(definition.denyInput), context: scenario.context } }],
        }
      const previewCases = policy ? getPreviewCases(policy) : null
      const functionName = `${definition.functionBase}${index + 1}`
      const frontendName = `submit${definition.functionBase}${index + 1}`
      const solution = secureSource(functionName, exerciseDefinition, stage === 'worked-example')
      const starter = stage === 'worked-example'
        ? solution
        : starterSource(functionName, stage)
      const frontend = frontendSource(frontendName, scenario.context)
      const allowInput = clone(previewCases?.valid?.input ?? groupedCases.accepted[0].input)
      const denyInput = clone(previewCases?.denied?.input ?? groupedCases.rejected[0].input)

      return {
        id: scenario.id,
        title: `${index + 1}. ${definition.title} - ${scenario.context}`,
        story: policy?.story ?? `ฝึกตัดสินใจเรื่อง ${definition.title} ในสถานการณ์จำลอง ${scenario.context}`,
        securityDecision: definition.decision,
        protectedAsset: definition.protectedAsset,
        threat: definition.threat,
        trustBoundary: definition.boundary,
        relatedTerms: definition.terms,
        scenarioPolicy: policy ? clone(policy) : undefined,
        learnerContract: policy ? clone(policy.learnerContract ?? createPolicyLearnerContract({ functionName, policy })) : undefined,
        guidance: {
          hints: [
            `ตรวจข้อมูลจาก ${definition.boundary} ก่อนตัดสินใจ`,
            `เงื่อนไขที่ปลอดภัยคือ ${definition.decision}`,
          ],
          strategy: `เริ่มจากกรณีที่ต้องปฏิเสธ แล้วใช้ข้อมูลที่เชื่อถือได้จาก ${definition.boundary}`,
          solutionExplanation: `เฉลยใช้ policy ของ ${definition.title} แบบ fail closed และคืนผลลัพธ์ที่คาดเดาได้`,
        },
        rules: [
          ...(policy?.requirements.map((requirement) => requirement.text) ?? definition.requirements ?? []),
          `ต้องยอมรับตัวอย่าง: ${JSON.stringify(allowInput)}`,
          `ต้องปฏิเสธตัวอย่าง: ${JSON.stringify(denyInput)}`,
          `ตัดสินใจที่ ${definition.boundary}`,
          'ปฏิเสธเมื่อข้อมูลไม่ครบหรือไม่ผ่าน policy',
          'ใช้เฉพาะ mock data ภายในบทเรียน',
        ],
        files: {
          frontend: { language: 'javascript', source: frontend, editable: false },
          backend: { language: 'javascript', source: starter, editable: true },
        },
        entrypoints: { backend: functionName },
        mockDatabase: {
          schema: { records: ['id', 'context', 'classification'] },
          seed: {
            records: [{
              id: `mock-${definition.id}-${index + 1}`,
              context: scenario.context,
              classification: 'fictional-training-data',
            }],
          },
        },
        simulation: {
          adapter: 'declarative',
          previewFamily: definition.previewFamily,
          redact: definition.redact ?? ['password', 'token', 'secret'],
          scenario: previewScenario(definition, scenario.context, allowInput),
          actions: [
            {
              id: 'RUN_VALID_REQUEST',
              label: 'ทดสอบคำขอที่ถูกต้อง',
              request: allowInput,
              args: [{ source: 'request' }],
              assertions: [{
                id: 'valid-request-allowed',
                path: 'allowed',
                operator: 'equals',
                expected: true,
                message: 'คำขอที่ถูกต้องควรผ่าน policy',
              }],
            },
            {
              id: 'RUN_ATTACK_REQUEST',
              label: 'ทดสอบคำขอที่ต้องปฏิเสธ',
              request: denyInput,
              args: [{ source: 'request' }],
              assertions: [{
                id: 'attack-request-denied',
                path: 'allowed',
                operator: 'equals',
                expected: false,
                message: 'Policy ยังยอมรับคำขอที่ไม่ปลอดภัย',
              }],
            },
          ],
          supportedActions: ['RUN_VALID_REQUEST', 'RUN_ATTACK_REQUEST'],
        },
        behaviorTests: groupedCases.accepted.map((item) => ({
          id: item.id,
          label: learnerCaseLabel(policy, item),
          args: [clone(item.input)],
          expected: decisionResult(true),
        })),
        securityTests: groupedCases.rejected.map((item) => ({
          id: item.id,
          label: learnerCaseLabel(policy, item),
          args: [clone(item.input)],
          expected: decisionResult(false),
        })),
        experimentPrompts: [
          'Compile โค้ดเริ่มต้นแล้วลองทั้งสองปุ่ม',
          'เปรียบเทียบ Request กับ Backend Decision ใน System Inspector',
          'ลองใช้เฉลย แล้ว Compile และทดสอบซ้ำ',
        ],
        officialSolution: { frontend, backend: solution },
      }
    },
  })
}