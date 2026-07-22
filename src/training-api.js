const UNAVAILABLE = Object.freeze({
  available: false,
  message: 'Training API ไม่พร้อม — เปิดระบบด้วย npm run dev',
})

export async function checkTrainingApi(fetchImpl = globalThis.fetch) {
  try {
    if (typeof fetchImpl !== 'function') return { ...UNAVAILABLE }
    const response = await fetchImpl('/api/health')
    if (!response?.ok || typeof response.json !== 'function') return { ...UNAVAILABLE }
    const body = await response.json()
    if (body?.ok !== true || body?.service !== 'secure-quest-training-api') {
      return { ...UNAVAILABLE }
    }
    return { available: true, message: 'Training API พร้อม' }
  } catch {
    return { ...UNAVAILABLE }
  }
}
