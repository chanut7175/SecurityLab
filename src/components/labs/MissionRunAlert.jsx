import { useEffect } from 'react'

const ALERTS = {
  success: {
    icon: '✓',
    title: 'ภารกิจผ่านแล้ว!',
    message: 'โค้ดของคุณผ่านเงื่อนไขความปลอดภัยของข้อนี้แล้ว ลุยภารกิจต่อไปได้เลย',
  },
  failure: {
    icon: '!',
    title: 'ภารกิจยังไม่ผ่าน',
    message: 'ตรวจผลการรันภารกิจด้านล่าง แล้วแก้เงื่อนไขและลองใหม่อีกครั้ง',
  },
}

export default function MissionRunAlert({ outcome, onDismiss }) {
  useEffect(() => {
    if (!outcome) return undefined

    const timeoutId = window.setTimeout(onDismiss, 5000)
    return () => window.clearTimeout(timeoutId)
  }, [outcome, onDismiss])

  if (!outcome) return null

  const alert = ALERTS[outcome]
  return (
    <section
      className={`mission-run-alert mission-run-alert--${outcome}`}
      role={outcome === 'success' ? 'status' : 'alert'}
      aria-live={outcome === 'success' ? 'polite' : 'assertive'}
    >
      <span className="mission-run-alert__icon" aria-hidden="true">{alert.icon}</span>
      <div>
        <h2>{alert.title}</h2>
        <p>{alert.message}</p>
      </div>
      <button
        type="button"
        className="mission-run-alert__close"
        aria-label="ปิดข้อความแจ้งผลภารกิจ"
        onClick={onDismiss}
      >
        ×
      </button>
    </section>
  )
}
