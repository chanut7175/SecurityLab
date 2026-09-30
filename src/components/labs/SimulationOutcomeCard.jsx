import '../../styles/simulation-outcome-card.css'

const messages = {
  'allowed-pass': '✓ ผ่าน — ระบบยอมรับคำขอที่ถูกต้อง',
  'denied-pass': '✓ ป้องกันสำเร็จ — ระบบปฏิเสธคำขอที่ไม่ปลอดภัย',
  'allowed-fail': '✕ ไม่ผ่าน — ระบบปฏิเสธคำขอที่ถูกต้อง',
  'denied-fail': '✕ ไม่ผ่าน — ระบบยอมรับคำขอที่ควรปฏิเสธ',
}

export default function SimulationOutcomeCard({ outcome }) {
  if (!outcome) return null
  const success = outcome.kind === 'allowed-pass' || outcome.kind === 'denied-pass'
  const changes = Array.isArray(outcome.databaseChanges)
    ? outcome.databaseChanges
    : [outcome.databaseChanges]

  return (
    <section
      className={`simulation-outcome-card simulation-outcome-card--${success ? 'success' : 'danger'}`}
      aria-live="polite"
      aria-label="ผลลัพธ์การทดสอบคำขอ"
    >
      <strong>{messages[outcome.kind]}</strong>
      <dl>
        <div>
          <dt>Request</dt>
          <dd><code>{JSON.stringify(outcome.request)}</code></dd>
        </div>
        <div>
          <dt>สิ่งที่ควรเกิดขึ้น</dt>
          <dd>{outcome.expectedAllowed ? 'อนุญาตคำขอ' : 'ปฏิเสธคำขอ'}</dd>
        </div>
        <div>
          <dt>ผลจากโค้ดของคุณ</dt>
          <dd>{outcome.actualAllowed ? 'อนุญาตคำขอ' : 'ปฏิเสธคำขอ'}</dd>
        </div>
      </dl>
      {outcome.requirement && <p>เหตุผล: {outcome.requirement}</p>}
      {changes.length > 0 && changes.some(Boolean) && (
        <p>Mock DB: {JSON.stringify(changes)}</p>
      )}
    </section>
  )
}
