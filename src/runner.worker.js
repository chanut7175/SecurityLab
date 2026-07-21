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

globalThis.addEventListener('message', (event) => {
  const { code, functionName, tests } = event.data

  try {
    if (typeof code !== 'string' || code.length > 6000) {
      throw new Error('โค้ดยาวเกินขอบเขตของ Lab Runner')
    }

    const blocked = blockedPatterns.find(([pattern]) => pattern.test(code))
    if (blocked) {
      throw new Error(`Lab Runner ไม่อนุญาต ${blocked[1]} — ใช้เฉพาะ pure function ในโจทย์นี้`)
    }

    const factory = new Function(
      `"use strict";\n${code}\n` +
      `if (typeof ${functionName} !== "function") {` +
      `throw new Error("\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E1F\u0E31\u0E07\u0E01\u0E4C\u0E0A\u0E31\u0E19 ${functionName}");}` +
      `return ${functionName};`,
    )

    const target = factory()
    const results = tests.map((test) => {
      try {
        const args = JSON.parse(JSON.stringify(test.args))
        const actual = target(...args)

        if (actual && typeof actual.then === 'function') {
          throw new Error('Lab Runner รองรับเฉพาะ synchronous pure function')
        }

        return {
          label: test.label,
          passed: sameValue(actual, test.expected),
          expected: printable(test.expected),
          actual: printable(actual),
        }
      } catch (error) {
        return {
          label: test.label,
          passed: false,
          expected: printable(test.expected),
          actual: `Error: ${error.message}`,
        }
      }
    })

    globalThis.postMessage({
      ok: true,
      passed: results.every((result) => result.passed),
      results,
    })
  } catch (error) {
    globalThis.postMessage({ ok: false, passed: false, error: error.message })
  }
})
