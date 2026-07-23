const blockedPatterns = [
  [/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|importScripts|indexedDB|caches)\b/, 'network/storage API'],
  [/\b(?:Worker|SharedWorker|BroadcastChannel)\b/, 'worker or cross-context API'],
  [/\b(?:globalThis|self|postMessage|navigator|location)\b/, 'global browser API'],
  [/\b(?:eval|Function|constructor|__proto__|prototype)\b/, 'dynamic code API'],
  [/\bwhile\b|\bfor\s*\(/, 'unbounded loop'],
]

function normalize(value) {
  if (Array.isArray(value)) return value.map(normalize)
  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort()
      .reduce((result, key) => {
        result[key] = normalize(value[key])
        return result
      }, {})
  }
  return value
}

function sameValue(actual, expected) {
  return JSON.stringify(normalize(actual)) === JSON.stringify(normalize(expected))
}

function printable(value) {
  if (value === undefined) return 'undefined'
  if (typeof value === 'string') return value
  return JSON.stringify(value, null, 2)
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function runTarget(target, args) {
  const actual = target(...clone(args))
  if (actual && typeof actual.then === 'function') {
    throw new Error('Lab Runner รองรับเฉพาะ synchronous pure function')
  }
  return actual
}

export function executeChallenge({ code, functionName, tests = [], preview }) {
  try {
    if (typeof code !== 'string' || code.length > 6000) {
      throw new Error('โค้ดยาวเกินขอบเขตของ Lab Runner')
    }
    if (typeof functionName !== 'string' || !/^[A-Za-z_$][\w$]*$/.test(functionName)) {
      throw new Error('ชื่อฟังก์ชันไม่ถูกต้อง')
    }

    const codeForPolicyCheck = code.replace(/(['"])self\1/g, '$1csp-self-source$1')
    const policyCheckSource = codeForPolicyCheck.replace(/\bself\b/g, 'csp-policy-source')
    const blocked = blockedPatterns.find(([pattern]) => pattern.test(policyCheckSource))
    if (blocked) {
      throw new Error(`Lab Runner ไม่อนุญาต ${blocked[1]} — ใช้เฉพาะ pure function ในโจทย์นี้`)
    }

    const factory = new Function(
      `"use strict";\n${code}\n` +
      `if (typeof ${functionName} !== "function") {` +
      `throw new Error("ไม่พบฟังก์ชัน ${functionName}");}` +
      `return ${functionName};`,
    )
    const target = factory()
    const results = tests.map((test) => {
      try {
        const actual = runTarget(target, test.args)
        return {
          id: test.id,
          label: test.label,
          expectedBranchId: test.expectedBranchId,
          passed: sameValue(actual, test.expected),
          expected: printable(test.expected),
          actual: printable(actual),
          expectedValue: normalize(test.expected),
          actualValue: normalize(actual),
        }
      } catch (error) {
        return {
          id: test.id,
          label: test.label,
          expectedBranchId: test.expectedBranchId,
          passed: false,
          expected: printable(test.expected),
          actual: `Error: ${error.message}`,
          expectedValue: normalize(test.expected),
          actualValue: undefined,
        }
      }
    })

    let previewResult
    if (preview && Array.isArray(preview.args) && Object.hasOwn(preview, 'expected')) {
      const actual = runTarget(target, preview.args)
      previewResult = {
        passed: sameValue(actual, preview.expected),
        expected: normalize(preview.expected),
        actual: normalize(actual),
      }
    }

    return {
      ok: true,
      passed: results.every((result) => result.passed),
      results,
      ...(previewResult ? { preview: previewResult } : {}),
    }
  } catch (error) {
    return { ok: false, passed: false, error: error.message }
  }
}
