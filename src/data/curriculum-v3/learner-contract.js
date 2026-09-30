const FIELD_TYPES = new Set(['string', 'number', 'boolean', 'array', 'object'])

const text = (value) => typeof value === 'string' && value.trim().length > 0
const object = (value) => value && typeof value === 'object' && !Array.isArray(value)

const typeLabel = {
  string: 'ข้อความ (string)',
  number: 'ตัวเลข (number)',
  boolean: 'จริง/เท็จ (boolean)',
  array: 'รายการ (array)',
  object: 'ข้อมูลแบบวัตถุ (object)',
}

export function validateLearnerContract(contract) {
  const errors = []
  if (!object(contract)) return ['learnerContract must be an object']

  for (const key of ['functionSignature', 'returnShape']) {
    if (!text(contract[key])) errors.push(`learnerContract ${key} is required`)
  }
  if (!Array.isArray(contract.inputs) || contract.inputs.length === 0) {
    errors.push('learnerContract requires at least one input')
  } else {
    for (const input of contract.inputs) {
      if (!object(input) || !text(input.path) || !FIELD_TYPES.has(input.type) || typeof input.required !== 'boolean' || !text(input.description)) {
        errors.push('learnerContract inputs require path, supported type, required, and description')
      }
    }
  }
  if (!Array.isArray(contract.normalization) || contract.normalization.some((item) => !text(item))) {
    errors.push('learnerContract normalization must be an array of text')
  }
  if (!Array.isArray(contract.rules) || contract.rules.length === 0 || contract.rules.some((item) => !text(item))) {
    errors.push('learnerContract requires at least one text rule')
  }
  for (const key of ['acceptedExample', 'rejectedExample']) {
    if (!object(contract[key])) errors.push(`learnerContract ${key} must be an object`)
  }
  return errors
}

export function createPolicyLearnerContract({ functionName, policy, normalizations = [] }) {
  const acceptedExample = policy.cases.find((item) => item.expectedAllowed === true)?.input ?? {}
  const rejectedExample = policy.cases.find((item) => item.expectedAllowed === false)?.input ?? {}
  const trimmedFields = [...policy.secureExpression.matchAll(/input\.(\w+)\.trim\(\)/g)].map((match) => match[1])
  const detectedNormalization = trimmedFields.length > 0
    ? trimmedFields.map((field) => `ใช้ trim() กับ input.${field} ก่อนตรวจความยาว`)
    : ['ไม่มีการปรับข้อมูลก่อนตรวจ policy']

  return {
    functionSignature: `function ${functionName}(input)`,
    returnShape: '{ allowed: boolean, status: number, reason: string }',
    inputs: policy.fields.map((field) => ({
      path: `input.${field.name}`,
      type: field.type,
      required: true,
      description: `${field.name} ต้องเป็น${typeLabel[field.type]}`,
    })),
    normalization: normalizations.length > 0 ? normalizations : detectedNormalization,
    rules: [
      ...policy.requirements.map((requirement) => requirement.text),
      `Backend ต้องใช้เงื่อนไขนี้: ${policy.secureExpression}`,
      'หากข้อมูลขาดหายหรือไม่ผ่านเงื่อนไข ให้คืน allowed เป็น false',
    ],
    acceptedExample,
    rejectedExample,
  }
}
