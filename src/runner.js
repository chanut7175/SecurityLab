const RUNNER_FAILURE = {
  ok: false,
  passed: false,
  error: 'คอมไพล์ไม่สำเร็จ — ตรวจ syntax และชื่อฟังก์ชัน',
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
          error: `หยุดการทำงานเพราะเกิน ${timeout / 1000} วินาที — ลองตรวจ logic อีกครั้ง`,
        })
      }, timeout)

      worker.addEventListener('message', (event) => finish(event.data))
      worker.addEventListener('error', () => finish(RUNNER_FAILURE))
      worker.postMessage({ code, functionName, tests, preview })
    } catch {
      finish(RUNNER_FAILURE)
    }
  })
}
