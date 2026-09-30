const CASE_KINDS = new Set([
  'normal-valid',
  'boundary-equal',
  'boundary-below',
  'boundary-above',
  'wrong-type',
  'missing-field',
  'policy-bypass',
])

const FIELD_TYPES = new Set([
  'string',
  'number',
  'boolean',
  'array',
  'object',
])

const text = (value) => typeof value === 'string' && value.trim().length > 0
const object = (value) => value && typeof value === 'object' && !Array.isArray(value)

export function partitionScenarioCases(policy) {
  const cases = Array.isArray(policy?.cases) ? policy.cases : []
  return {
    accepted: cases.filter((item) => item.expectedAllowed === true),
    rejected: cases.filter((item) => item.expectedAllowed === false),
  }
}

export function getPreviewCases(policy) {
  const cases = Array.isArray(policy?.cases) ? policy.cases : []
  return {
    valid: cases.find((item) => item.previewRole === 'valid'),
    denied: cases.find((item) => item.previewRole === 'denied'),
  }
}

export function scenarioPolicySignature(policy) {
  const fields = Array.isArray(policy?.fields) ? policy.fields : []
  return {
    context: String(policy?.context ?? ''),
    fields: fields
      .map((field) => `${field.name}:${field.type}`)
      .sort()
      .join('|'),
    policy: String(policy?.secureExpression ?? ''),
  }
}

export function validateScenarioPolicy(policy) {
  const errors = []
  if (!object(policy)) return ['scenario policy must be an object']

  for (const key of ['id', 'context', 'story', 'secureExpression']) {
    if (!text(policy[key])) errors.push(`scenario policy ${key} is required`)
  }

  if (!Array.isArray(policy.fields) || policy.fields.length === 0) {
    errors.push('scenario policy requires at least one field')
  } else {
    const fieldNames = policy.fields.map((field) => field?.name)
    for (const field of policy.fields) {
      if (!object(field) || !text(field.name) || !FIELD_TYPES.has(field.type)) {
        errors.push('scenario policy fields require a name and supported type')
      }
    }
    if (new Set(fieldNames).size !== fieldNames.length) {
      errors.push('scenario policy field names must be unique')
    }
  }

  if (!Array.isArray(policy.requirements) || policy.requirements.length === 0) {
    errors.push('scenario policy requires at least one requirement')
  }
  const requirementIds = new Set()
  for (const requirement of policy.requirements ?? []) {
    if (!object(requirement) || !text(requirement.id) || !text(requirement.text)) {
      errors.push('scenario policy requirements require id and text')
      continue
    }
    if (requirementIds.has(requirement.id)) {
      errors.push(`duplicate requirement id ${requirement.id}`)
    }
    requirementIds.add(requirement.id)
  }

  if (!Array.isArray(policy.cases)) {
    errors.push('scenario policy cases are required')
    return errors
  }

  const caseIds = new Set()
  for (const item of policy.cases) {
    if (!object(item) || !text(item.id) || !text(item.label)) {
      errors.push('scenario policy cases require id and label')
      continue
    }
    if (caseIds.has(item.id)) errors.push(`duplicate scenario case id ${item.id}`)
    caseIds.add(item.id)
    if (!object(item.input)) errors.push(`case ${item.id} input must be an object`)
    if (typeof item.expectedAllowed !== 'boolean') {
      errors.push(`case ${item.id} expectedAllowed must be boolean`)
    }
    if (!CASE_KINDS.has(item.kind)) errors.push(`case ${item.id} kind is unsupported`)
    if (!Array.isArray(item.covers) || item.covers.length === 0) {
      errors.push(`case ${item.id} must cover at least one requirement`)
    }
    for (const requirementId of item.covers ?? []) {
      if (!requirementIds.has(requirementId)) {
        errors.push(`case ${item.id} covers unknown requirement ${requirementId}`)
      }
    }
    if (
      item.previewRole !== undefined
      && !['valid', 'denied'].includes(item.previewRole)
    ) {
      errors.push(`case ${item.id} previewRole is unsupported`)
    }
  }

  const { accepted, rejected } = partitionScenarioCases(policy)
  if (accepted.length < 2) {
    errors.push('scenario policy requires at least 2 accepted cases')
  }
  if (rejected.length < 4) {
    errors.push('scenario policy requires at least 4 rejected cases')
  }

  const validPreviewCount = policy.cases.filter((item) => item.previewRole === 'valid').length
  const deniedPreviewCount = policy.cases.filter((item) => item.previewRole === 'denied').length
  if (validPreviewCount !== 1) {
    errors.push('scenario policy requires exactly one valid preview case')
  }
  if (deniedPreviewCount !== 1) {
    errors.push('scenario policy requires exactly one denied preview case')
  }

  for (const requirementId of requirementIds) {
    if (!accepted.some((item) => item.covers?.includes(requirementId))) {
      errors.push(`requirement ${requirementId} is not covered by an accepted case`)
    }
    if (!rejected.some((item) => item.covers?.includes(requirementId))) {
      errors.push(`requirement ${requirementId} is not covered by a rejected case`)
    }
  }

  return errors
}

export function defineScenarioPolicy({ accepted, rejected, ...definition }) {
  const covers = definition.requirements.map((requirement) => requirement.id)
  const cases = [
    ...accepted.map((item, index) => ({
      ...item,
      id: `${definition.id}-accepted-${index + 1}`,
      expectedAllowed: true,
      covers,
      previewRole: index === 0 ? 'valid' : undefined,
    })),
    ...rejected.map((item, index) => ({
      ...item,
      id: `${definition.id}-rejected-${index + 1}`,
      expectedAllowed: false,
      covers,
      previewRole: index === 0 ? 'denied' : undefined,
    })),
  ]
  const policy = { ...definition, cases }
  const errors = validateScenarioPolicy(policy)
  if (errors.length > 0) {
    throw new Error(`Invalid Scenario Policy ${definition.id}: ${errors.join('; ')}`)
  }
  return policy
}
