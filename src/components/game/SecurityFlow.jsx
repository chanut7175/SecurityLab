function formatValue(value) {
  if (value === undefined) return 'รอผลการรัน'
  if (typeof value === 'string') return value
  return JSON.stringify(value, null, 2)
}

function FlowPanel({ title, value, state }) {
  return (
    <article className={`security-flow-panel${state ? ` security-flow-panel--${state}` : ''}`}>
      <h3>{title}</h3>
      <pre>{formatValue(value)}</pre>
    </article>
  )
}

export default function SecurityFlow({ challenge, result }) {
  const simulation = challenge?.simulation ?? {}
  const preview = result?.preview
  const resultValue = preview
    ? {
        status: preview.passed ? 'ปลอดภัยตามโจทย์' : 'ยังไม่ผ่าน Security Policy',
        'Expected branch': simulation.preview?.expectedBranchId ?? 'ไม่ได้ระบุ',
        'Actual result': preview.actual,
      }
    : undefined

  return (
    <section className="security-flow" aria-label="เส้นทางความปลอดภัยจาก Browser ถึงผลลัพธ์">
      <FlowPanel title="Browser" value={simulation.browser} />
      <FlowPanel title="Request" value={simulation.request} />
      <FlowPanel title="Server" value={simulation.server} />
      <FlowPanel title="Response" value={simulation.response} />
      <FlowPanel
        title="Result"
        value={resultValue}
        state={preview ? (preview.passed ? 'safe' : 'unsafe') : 'pending'}
      />
    </section>
  )
}
