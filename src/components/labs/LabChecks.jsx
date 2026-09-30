function ResultList({ items = [] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id} className={item.passed ? 'pass' : 'fail'}>
          <span aria-hidden="true">{item.passed ? '✓' : '✕'}</span>
          <strong>{item.label}</strong>
        </li>
      ))}
    </ul>
  )
}

export default function LabChecks({ compileResult, buildStatus }) {
  const accepted = compileResult?.accepted
  const currentCompileRejected = compileResult && !accepted
  return (
    <section
      className="lab-checks pixel-frame"
      aria-live="polite"
      aria-labelledby="lab-checks-title"
    >
      <h2 id="lab-checks-title">ผลการรันภารกิจ</h2>
      <article>
        <h3>1. ตรวจไวยากรณ์โค้ด</h3>
        <p>
          {accepted
            ? '✓ Syntax ถูกต้อง'
            : compileResult?.errorKind === 'syntax'
              ? `✕ ${compileResult.error}`
              : 'รอตรวจ'}
        </p>
      </article>
      <article>
        <h3>2. ตรวจการรันโค้ด</h3>
        <p>
          {accepted
            ? '✓ Runtime ยอมรับ build'
            : compileResult?.errorKind === 'sandbox'
              ? `✕ ${compileResult.error}`
              : 'รอตรวจ'}
        </p>
      </article>
      <article>
        <h3>3. ทดสอบกรณีที่ต้องอนุญาต</h3>
        <ResultList items={compileResult?.behaviorResults} />
      </article>
      <article>
        <h3>4. ทดสอบกรณีที่ต้องปฏิเสธ</h3>
        <ResultList items={compileResult?.securityResults} />
      </article>
      {currentCompileRejected && buildStatus !== 'not-applied' && (
        <strong className="lab-build-status lab-build-status--rejected">
          {'Compile \u0e23\u0e2d\u0e1a\u0e19\u0e35\u0e49\u0e44\u0e21\u0e48\u0e2a\u0e33\u0e40\u0e23\u0e47\u0e08 \u2014 \u0e2b\u0e19\u0e49\u0e32\u0e40\u0e27\u0e47\u0e1a\u0e22\u0e31\u0e07\u0e43\u0e0a\u0e49 Build \u0e25\u0e48\u0e32\u0e2a\u0e38\u0e14\u0e17\u0e35\u0e48\u0e1c\u0e48\u0e32\u0e19\u0e01\u0e32\u0e23 Compile'}
        </strong>
      )}
      {accepted && buildStatus === 'insecure' && (
        <strong className="lab-build-status lab-build-status--insecure">
          ทดลองได้ แต่ยังไม่ปลอดภัย
        </strong>
      )}
      {accepted && buildStatus === 'secure' && (
        <strong className="lab-build-status lab-build-status--secure">
          Build นี้ผ่าน Security Policy
        </strong>
      )}
    </section>
  )
}
