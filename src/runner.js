const RUNNER_FAILURE = {
  ok: false,
  passed: false,
  error: 'คอมไพล์ไม่สำเร็จ — ตรวจ syntax และชื่อฟังก์ชัน',
}

function runnerFailure(prefix, cause) {
  const message = typeof cause?.message === 'string' ? cause.message.trim() : ''
  return message ? { ...RUNNER_FAILURE, error: `${prefix}: ${message}` } : RUNNER_FAILURE
}
export function runCode({ code, functionName, tests, preview, timeout = 1500 }, dependencies = {}) {
  return new Promise((resolve) => {
    const WorkerConstructor = dependencies.Worker ?? globalThis.Worker
    const setTimer = dependencies.setTimeout ?? globalThis.setTimeout
    const clearTimer = dependencies.clearTimeout ?? globalThis.clearTimeout
    let worker
    let timer
    let settled = false

    const finish = (result) => {
      if (settled) return
      settled = true
      try {
        if (timer !== undefined) clearTimer(timer)
      } catch {
        // Timer cleanup must not prevent a settled runner result.
      }
      try {
        worker?.terminate()
      } catch {
        // Worker cleanup must not prevent a settled runner result.
      }
      resolve(result)
    }

    try {
      worker = new WorkerConstructor(new URL('./runner.worker.js', import.meta.url), { type: 'module' })
      timer = setTimer(() => {
        finish({
          ok: false,
          passed: false,
          error: `หยุดการทำงานเพราะเกิน ${timeout / 2000} วินาที — ลองตรวจ logic อีกครั้ง`,
        })
      }, timeout)

      worker.addEventListener('message', (event) => finish(event.data))
      worker.addEventListener('error', (event) => finish(runnerFailure('Lab Runner ทำงานไม่ได้', event)))
      worker.postMessage({ code, functionName, tests, preview })
    } catch (error) {
      finish(runnerFailure('Lab Runner เปิดไม่ได้', error))
    }
  })
}
