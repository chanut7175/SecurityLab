const RUNNER_FAILURE = {
  ok: false,
  passed: false,
  error: 'คอมไพล์ไม่สำเร็จ — ตรวจ syntax และชื่อฟังก์ชัน',
}

function runnerFailure(prefix, cause) {
  const message = typeof cause?.message === 'string' ? cause.message.trim() : ''
  return message ? { ...RUNNER_FAILURE, error: `${prefix}: ${message}` } : RUNNER_FAILURE
}
function workerErrorFailure(event, reportError) {
  const message = typeof event?.message === 'string' ? event.message.trim() : ''
  reportError?.('Lab Runner Worker error', event)
  return {
    ...RUNNER_FAILURE,
    error: `Lab Runner ทำงานไม่ได้: ${message || 'Worker ส่ง error โดยไม่มีรายละเอียด'}`,
  }
}
export function runCode({ code, functionName, tests, preview, timeout = 1500 }, dependencies = {}) {
  return new Promise((resolve) => {
    const WorkerConstructor = dependencies.Worker
    const setTimer = dependencies.setTimeout ?? globalThis.setTimeout
    const clearTimer = dependencies.clearTimeout ?? globalThis.clearTimeout
    const reportError = dependencies.consoleError ?? globalThis.console?.error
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
      worker = WorkerConstructor
        ? new WorkerConstructor(new URL('./runner.worker.js', import.meta.url), { type: 'module' })
        : new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' })
      timer = setTimer(() => {
        finish({
          ok: false,
          passed: false,
          error: `หยุดการทำงานเพราะเกิน ${timeout / 1000} วินาที — ลองตรวจ logic อีกครั้ง`,
        })
      }, timeout)

      worker.addEventListener('message', (event) => finish(event.data))
      worker.addEventListener('error', (event) => finish(workerErrorFailure(event, reportError)))
      worker.postMessage({ code, functionName, tests, preview })
    } catch (error) {
      finish(runnerFailure('Lab Runner เปิดไม่ได้', error))
    }
  })
}
