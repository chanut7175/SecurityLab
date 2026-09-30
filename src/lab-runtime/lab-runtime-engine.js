const BLOCKED = [
  [/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|importScripts|indexedDB|caches)\b/, 'network/storage API'],
  [/\b(?:Worker|SharedWorker|BroadcastChannel)\b/, 'worker or cross-context API'],
  [/\b(?:globalThis|self|postMessage|navigator|location|document|window)\b/, 'browser global API'],
  [/\b(?:eval|Function|constructor|__proto__|prototype)\b/, 'dynamic code API'],
  [/\bwhile\b|\bfor\s*\(/, 'unbounded loop'],
]

const clone = (value) => JSON.parse(JSON.stringify(value))

const normalize = (value) => {
  if (Array.isArray(value)) return value.map(normalize)
  if (value && typeof value === 'object') {
    return Object.keys(value).sort().reduce((result, key) => {
      result[key] = normalize(value[key])
      return result
    }, {})
  }
  return value
}

const same = (actual, expected) => (
  JSON.stringify(normalize(actual)) === JSON.stringify(normalize(expected))
)

function policyError(source) {
  if (typeof source !== 'string' || source.length === 0 || source.length > 12000) {
    return 'source length is outside the Lab Runtime boundary'
  }
  const blocked = BLOCKED.find(([pattern]) => pattern.test(source))
  return blocked ? `Lab Runtime blocks ${blocked[1]}` : null
}

function createTarget(source, entrypoint) {
  if (typeof entrypoint !== 'string' || !/^[A-Za-z_$][\w$]*$/.test(entrypoint)) {
    throw new SyntaxError('invalid backend entrypoint')
  }
  const factory = new Function(
    `"use strict";\n${source}\n`
      + `if (typeof ${entrypoint} !== "function") throw new Error("ไม่พบฟังก์ชัน ${entrypoint}");\n`
      + `return ${entrypoint};`,
  )
  return factory()
}

function runCases(target, cases) {
  return cases.map((item) => {
    try {
      const actual = target(...clone(item.args))
      if (actual && typeof actual.then === 'function') {
        throw new Error('รองรับเฉพาะ synchronous function')
      }
      return {
        id: item.id,
        label: item.label,
        passed: same(actual, item.expected),
        expected: normalize(item.expected),
        actual: normalize(actual),
      }
    } catch (error) {
      return {
        id: item.id,
        label: item.label,
        passed: false,
        expected: normalize(item.expected),
        actual: { error: error.message },
      }
    }
  })
}

export function executeLabCompile({
  files,
  entrypoint,
  behaviorTests = [],
  securityTests = [],
}) {
  const source = files?.backend?.source
  const blocked = policyError(source)
  if (blocked) {
    return {
      accepted: false,
      secure: false,
      behaviorPassed: false,
      errorKind: 'sandbox',
      error: blocked,
    }
  }

  try {
    const target = createTarget(source, entrypoint)
    const behaviorResults = runCases(target, behaviorTests)
    const securityResults = runCases(target, securityTests)
    const behaviorPassed = behaviorResults.every((item) => item.passed)
    const secure = securityResults.every((item) => item.passed)
    return { accepted: true, secure, behaviorPassed, behaviorResults, securityResults }
  } catch (error) {
    return {
      accepted: false,
      secure: false,
      behaviorPassed: false,
      errorKind: error instanceof SyntaxError ? 'syntax' : 'runtime',
      error: error.message,
    }
  }
}

export function executeLabDispatch({ source, entrypoint, args = [] }) {
  const blocked = policyError(source)
  if (blocked) return { ok: false, error: blocked }
  try {
    const target = createTarget(source, entrypoint)
    const output = target(...clone(args))
    if (output && typeof output.then === 'function') {
      throw new Error('รองรับเฉพาะ synchronous function')
    }
    return { ok: true, output: normalize(output) }
  } catch (error) {
    return { ok: false, error: error.message }
  }
}
