import { analyzeJavaScript, collectMemberAccesses } from './javascript-analysis.js'

const SUPPORTED_ARRAY_METHODS = new Set(['filter', 'find'])

function availablePathsForRoot(dataContract, root) {
  return (dataContract?.parameters ?? [])
    .filter((parameter) => parameter?.name === root)
    .flatMap((parameter) => parameter.fields ?? [])
    .map((field) => field.path)
    .filter((path) => typeof path === 'string')
    .sort()
}

function hasDeclaredDataPrefix(path, declaredPaths) {
  return declaredPaths.some((declaredPath) => (
    path === declaredPath || path.startsWith(`${declaredPath}.`)
  ))
}

function firstMissingIntermediate(path, declaredPaths) {
  const segments = path.split('.')
  for (let index = 1; index < segments.length - 1; index += 1) {
    const prefix = segments.slice(0, index + 1).join('.')
    const existsInContract = declaredPaths.some((declaredPath) => (
      declaredPath === prefix || declaredPath.startsWith(`${prefix}.`)
    ))
    if (!existsInContract) return prefix
  }
  return null
}

function isSupportedArrayMethodCall(access, parameter) {
  if (parameter?.type !== 'array' || !access.calledAsMethod || access.dynamic) {
    return false
  }

  const methodName = access.path.slice(access.root.length + 1)
  return !methodName.includes('.') && SUPPORTED_ARRAY_METHODS.has(methodName)
}

export function diagnoseContractPaths({ code, dataContract }) {
  const analysis = analyzeJavaScript(code)
  if (!analysis.ok) {
    return [{
      id: 'contract-syntax',
      severity: 'warning',
      kind: 'syntax',
      expression: null,
      message: `ยังตรวจ Data Contract ไม่ได้: ${analysis.error.message}`,
      availablePaths: [],
      start: null,
      end: null,
    }]
  }

  const parameters = dataContract?.parameters ?? []
  const parameterByName = new Map(parameters.map((parameter) => [parameter?.name, parameter]))
  return collectMemberAccesses(analysis.ast).flatMap((access, index) => {
    const parameter = parameterByName.get(access.root)
    if (!parameter) return []
    if (isSupportedArrayMethodCall(access, parameter)) return []

    const availablePaths = availablePathsForRoot(dataContract, access.root)
    const expression = code.slice(access.start, access.end)
    const base = {
      id: `contract-path-${index}`,
      severity: 'warning',
      expression,
      availablePaths,
      start: access.start,
      end: access.end,
    }

    if (access.dynamic) {
      return [{
        ...base,
        kind: 'dynamic-access',
        message: `ตรวจ path ของ ${expression} ล่วงหน้าไม่ได้ เพราะ key เปลี่ยนได้`,
      }]
    }

    if (hasDeclaredDataPrefix(access.path, availablePaths)) return []

    const missingPath = firstMissingIntermediate(access.path, availablePaths)
    if (missingPath) {
      return [{
        ...base,
        kind: 'unknown-intermediate',
        missingPath,
        valueBehavior: 'runtime-error-risk',
        message: `ไม่พบ ${missingPath} ใน Data Contract การอ่าน ${expression} ต่ออาจทำให้เกิด Runtime Error`,
      }]
    }

    return [{
      ...base,
      kind: 'unknown-direct',
      missingPath: access.path,
      valueBehavior: 'undefined',
      message: `ไม่พบ ${access.path} ใน Data Contract ค่าจาก expression นี้จะเป็น undefined`,
    }]
  })
}
