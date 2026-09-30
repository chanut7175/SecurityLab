export function executeWorkerMessage(message, dependencies = {}) {
  return new Promise((resolve) => {
    const createWorker = dependencies.createWorker ?? (() => new Worker(
      new URL('./lab-runtime.worker.js', import.meta.url),
      { type: 'module' },
    ))
    const setTimer = dependencies.setTimeout ?? globalThis.setTimeout
    const clearTimer = dependencies.clearTimeout ?? globalThis.clearTimeout
    const timeout = dependencies.timeout ?? 1500
    let worker
    let timer
    let settled = false

    const finish = (result) => {
      if (settled) return
      settled = true
      if (timer !== undefined) clearTimer(timer)
      worker?.terminate()
      resolve(result)
    }

    try {
      worker = createWorker()
      timer = setTimer(() => finish({
        accepted: false,
        ok: false,
        errorKind: 'timeout',
        error: `Lab Runtime เกิน ${timeout / 1000} วินาที`,
      }), timeout)
      worker.addEventListener('message', (event) => finish(event.data))
      worker.addEventListener('error', (event) => finish({
        accepted: false,
        ok: false,
        errorKind: 'worker',
        error: event?.message || 'Worker ส่ง error โดยไม่มีรายละเอียด',
      }))
      worker.postMessage(message)
    } catch (error) {
      finish({
        accepted: false,
        ok: false,
        errorKind: 'worker',
        error: error.message,
      })
    }
  })
}
