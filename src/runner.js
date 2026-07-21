export function runCode({ code, functionName, tests, timeout = 1500 }) {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' })
    let settled = false

    const finish = (result) => {
      if (settled) return
      settled = true
      worker.terminate()
      resolve(result)
    }

    const timer = window.setTimeout(() => {
      finish({
        ok: false,
        passed: false,
        error: 'หยุดการทำงานเพราะเกิน 1.5 วินาที — ลองตรวจ logic อีกครั้ง',
      })
    }, timeout)

    worker.addEventListener('message', (event) => {
      window.clearTimeout(timer)
      finish(event.data)
    })

    worker.addEventListener('error', () => {
      window.clearTimeout(timer)
      finish({
        ok: false,
        passed: false,
        error: 'คอมไพล์ไม่สำเร็จ — ตรวจ syntax และชื่อฟังก์ชัน',
      })
    })

    worker.postMessage({ code, functionName, tests })
  })
}
