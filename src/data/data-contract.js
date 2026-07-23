export const DATA_CONTRACT_SCHEMA_VERSION = 1

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function cloneValue(value) {
  return value === undefined ? undefined : structuredClone(value)
}

function normalize(value) {
  if (Array.isArray(value)) return value.map(normalize)
  if (isRecord(value)) {
    return Object.keys(value).sort().reduce((result, key) => {
      result[key] = normalize(value[key])
      return result
    }, {})
  }
  return value
}

function sameValue(left, right) {
  return JSON.stringify(normalize(left)) === JSON.stringify(normalize(right))
}

export function getPathValue(value, path) {
  if (!isText(path)) return undefined
  return path.split('.').reduce((current, segment) => current?.[segment], value)
}

export function resolveInputPath(dataContract, args, path) {
  const [root, ...segments] = String(path).split('.')
  const parameterIndex = asArray(dataContract?.parameters).findIndex((parameter) => parameter?.name === root)
  if (parameterIndex < 0 || !Array.isArray(args)) return undefined
  return segments.reduce((current, segment) => current?.[segment], args[parameterIndex])
}

function isEqualsInputPathMatcher(value) {
  return isRecord(value)
    && Object.keys(value).length === 1
    && isText(value.equalsInputPath)
}

export function assertionMatches({ assertion, output, dataContract, args }) {
  if (!isRecord(assertion)) return false

  return Object.entries(assertion).every(([resultPath, expected]) => {
    const path = resultPath.startsWith('result.') ? resultPath.slice('result.'.length) : resultPath
    const actual = resultPath === 'result'
      ? output
      : getPathValue(output, path)
    const resolvedExpected = isEqualsInputPathMatcher(expected)
      ? resolveInputPath(dataContract, args, expected.equalsInputPath)
      : expected
    return sameValue(actual, resolvedExpected)
  })
}

function duplicateIds(records) {
  const seen = new Set()
  return asArray(records)
    .map((record) => record?.id)
    .filter((id) => {
      if (!isText(id) || seen.has(id)) return seen.has(id)
      seen.add(id)
      return false
    })
}

function validateAssertion(assertion, path, errors) {
  if (!isRecord(assertion) || Object.keys(assertion).length === 0) {
    errors.push(`${path} must contain structured result assertions`)
    return
  }

  for (const [resultPath, expected] of Object.entries(assertion)) {
    if (resultPath !== 'result' && !resultPath.startsWith('result.')) {
      errors.push(`${path}.${resultPath} must start with result.`)
    }
    if (isRecord(expected) && !isEqualsInputPathMatcher(expected)) {
      errors.push(`${path}.${resultPath} uses an unsupported matcher`)
    }
  }
}

export function validateDataContract(exercise, exercisePath = 'exercise') {
  const errors = []
  const contract = exercise?.dataContract
  const base = `${exercisePath}.dataContract`

  if (!isRecord(contract)) {
    errors.push(`${base} is required`)
    return errors
  }

  if (!Number.isInteger(contract.schemaVersion) || contract.schemaVersion < 1) {
    errors.push(`${base}.schemaVersion must equal 1`)
  } else if (contract.schemaVersion !== DATA_CONTRACT_SCHEMA_VERSION) {
    errors.push(`${base} uses unsupported schemaVersion ${contract.schemaVersion}`)
  }

  if (!isText(contract.functionSignature)) {
    errors.push(`${base}.functionSignature must contain text`)
  }

  const parameters = asArray(contract.parameters)
  if (parameters.length === 0) errors.push(`${base}.parameters must not be empty`)
  if (duplicateIds(parameters.map((parameter) => ({ id: parameter?.name }))).length > 0) {
    errors.push(`${base}.parameters names must be unique`)
  }

  const fieldPaths = new Set()
  parameters.forEach((parameter, parameterIndex) => {
    const parameterPath = `${base}.parameters[${parameterIndex}]`
    if (!isText(parameter?.name) || !isText(parameter?.type) || !isText(parameter?.source)) {
      errors.push(`${parameterPath} requires name, type, and source`)
    }
    const fields = asArray(parameter?.fields)
    if (fields.length === 0) errors.push(`${parameterPath}.fields must not be empty`)
    fields.forEach((field, fieldIndex) => {
      const fieldPath = `${parameterPath}.fields[${fieldIndex}]`
      if (!isText(field?.path) || !isText(field?.type) || !isText(field?.description)) {
        errors.push(`${fieldPath} requires path, type, and description`)
      }
      const belongsToParameter = field?.path === parameter?.name
        || field?.path?.startsWith(`${parameter?.name}.`)
        || field?.path?.startsWith(`${parameter?.name}[].`)
      if (isText(field?.path) && !belongsToParameter) {
        errors.push(`${fieldPath}.path must equal ${parameter?.name} or start with ${parameter?.name}.`)
      }
      if (fieldPaths.has(field?.path)) errors.push(`${fieldPath}.path must be unique`)
      if (isText(field?.path)) fieldPaths.add(field.path)
    })
  })

  const returns = contract.returns
  if (!isRecord(returns) || !isText(returns.type) || !isText(returns.displayShape)) {
    errors.push(`${base}.returns requires type and displayShape`)
  }
  const returnFields = asArray(returns?.fields)
  if (returnFields.length === 0) errors.push(`${base}.returns.fields must not be empty`)
  returnFields.forEach((field, fieldIndex) => {
    if (!isText(field?.path) || (field.path !== 'result' && !field.path.startsWith('result.')) || !isText(field?.type)) {
      errors.push(`${base}.returns.fields[${fieldIndex}] requires a result path and type`)
    }
  })

  asArray(contract.examples).forEach((example, exampleIndex) => {
    const examplePath = `${base}.examples[${exampleIndex}]`
    if (!isText(example?.label) || !Array.isArray(example?.args) || !Object.hasOwn(example ?? {}, 'output')) {
      errors.push(`${examplePath} requires label, positional args, and output`)
    } else if (example.args.length !== parameters.length) {
      errors.push(`${examplePath}.args length must equal parameters length`)
    }
  })

  const editableIds = new Set(asArray(exercise?.editableRegions).map((region) => region?.id).filter(isText))
  asArray(contract.requiredPaths).forEach((requiredPath, requiredIndex) => {
    const path = `${base}.requiredPaths[${requiredIndex}]`
    if (!fieldPaths.has(requiredPath?.path)) {
      errors.push(`${path}.path must reference a declared parameter field`)
    }
    if (!isText(requiredPath?.reason)) errors.push(`${path}.reason must contain text`)
    const editIds = asArray(requiredPath?.editIds)
    if (editIds.length === 0 || editIds.some((id) => !editableIds.has(id))) {
      errors.push(`${path}.editIds must reference declared editable regions`)
    }
  })

  const branches = asArray(contract.branches)
  const branchIds = new Set(branches.map((branch) => branch?.id).filter(isText))
  if (branches.length === 0) errors.push(`${base}.branches must not be empty`)
  if (duplicateIds(branches).length > 0) errors.push(`${base}.branches IDs must be unique`)
  branches.forEach((branch, branchIndex) => {
    const path = `${base}.branches[${branchIndex}]`
    if (!isText(branch?.id) || !isText(branch?.when) || branch?.safety !== 'safe' || !isText(branch?.displayShape)) {
      errors.push(`${path} requires id, when, safety safe, and displayShape`)
    }
    validateAssertion(branch?.expected, `${path}.expected`, errors)
  })

  const tests = asArray(exercise?.tests)
  const caseIds = new Set(tests.map((testCase) => testCase?.id).filter(isText))
  if (duplicateIds(tests).length > 0) errors.push(`${exercisePath}.tests IDs must be unique`)
  tests.forEach((testCase, testIndex) => {
    const path = `${exercisePath}.tests[${testIndex}]`
    if (!isText(testCase?.id)) errors.push(`${path}.id must contain text`)
    if (!Array.isArray(testCase?.args) || testCase.args.length !== parameters.length) {
      errors.push(`${path}.args length must equal parameters length`)
    }
    if (!branchIds.has(testCase?.expectedBranchId)) {
      errors.push(`${path}.expectedBranchId must reference a declared branch`)
      return
    }
    if (!Object.hasOwn(testCase ?? {}, 'expected')) errors.push(`${path}.expected is required`)
    const branch = branches.find((item) => item.id === testCase.expectedBranchId)
    if (branch && !assertionMatches({
      assertion: branch.expected,
      output: testCase.expected,
      dataContract: contract,
      args: testCase.args,
    })) {
      errors.push(`${path}.expected conflicts with branch ${testCase.expectedBranchId}`)
    }
  })

  const vulnerableBehaviors = asArray(contract.knownVulnerableBehaviors)
  if (vulnerableBehaviors.length === 0) {
    errors.push(`${base}.knownVulnerableBehaviors must not be empty`)
  }
  if (duplicateIds(vulnerableBehaviors).length > 0) {
    errors.push(`${base}.knownVulnerableBehaviors IDs must be unique`)
  }
  vulnerableBehaviors.forEach((behavior, behaviorIndex) => {
    const path = `${base}.knownVulnerableBehaviors[${behaviorIndex}]`
    const hasObservedOutput = Object.hasOwn(behavior ?? {}, 'observedOutput')
    if (!isText(behavior?.id) || !isText(behavior?.when) || !hasObservedOutput) {
      errors.push(`${path} requires id, when, and observedOutput`)
    }
    if (!branchIds.has(behavior?.expectedBranchId)) {
      errors.push(`${path}.expectedBranchId must reference a declared branch`)
    }
    const linkedCaseIds = asArray(behavior?.caseIds)
    if (linkedCaseIds.length === 0 || linkedCaseIds.some((id) => !caseIds.has(id))) {
      errors.push(`${path}.caseIds must reference declared simulation cases`)
    }
  })

  return errors
}

export function buildContractViewModel(dataContract) {
  const requiredByPath = new Map(asArray(dataContract.requiredPaths).map((item) => [item.path, item]))
  const parameters = cloneValue(asArray(dataContract.parameters))
  const availableFields = parameters.flatMap((parameter) => parameter.fields.map((field) => {
    const requiredPath = requiredByPath.get(field.path)
    return {
      ...cloneValue(field),
      source: parameter.source,
      usedByEdits: cloneValue(requiredPath?.editIds ?? []),
      highlighted: Boolean(requiredPath),
      ...(requiredPath ? { highlightReason: requiredPath.reason } : {}),
    }
  }))

  return {
    schemaVersion: dataContract.schemaVersion,
    signature: dataContract.functionSignature,
    parameters,
    availableFields,
    examples: cloneValue(asArray(dataContract.examples)),
    returns: cloneValue(dataContract.returns),
    branches: cloneValue(asArray(dataContract.branches)),
    knownVulnerableBehaviors: cloneValue(asArray(dataContract.knownVulnerableBehaviors)),
  }
}
