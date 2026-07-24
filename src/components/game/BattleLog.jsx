import { UI_COPY } from '../../ui-copy'

export default function BattleLog({ result, running, formatOutput, coachRecovery, onOpenCoachStep }) {
  const diagnostics = Array.isArray(result?.contractDiagnostics) ? result.contractDiagnostics : null

  return (
    <section className="battle-log" aria-live="polite" aria-label="ผลการรันและทดสอบ">
      <header><strong>{UI_COPY.outputTitle}</strong>{result && <span className={result.passed ? 'status-pass' : 'status-fail'}>{result.passed ? UI_COPY.allPass : UI_COPY.checkCode}</span>}</header>
      <div className="battle-log-body">
        {running && <div className="running-state"><span className="pixel-loader" aria-hidden="true" /><strong>{UI_COPY.running}</strong></div>}
        {!running && !result && <div className="empty-console"><span aria-hidden="true">▸_</span><p>{UI_COPY.emptyOutput}</p></div>}
        {!running && result && diagnostics && (
          <section className="battle-stage contract-check" aria-labelledby="contract-check-heading">
            <h3 id="contract-check-heading">1. Data Contract Check</h3>
            {diagnostics.length === 0 ? (
              <p className="contract-check--pass">✓ Property paths ตรงกับข้อมูลที่ประกาศ</p>
            ) : (
              <ul>
                {diagnostics.map((diagnostic) => (
                  <li key={diagnostic.id}>
                    <strong>⚠ {diagnostic.message}</strong>
                    {diagnostic.availablePaths.length > 0 && <p>ค่าที่ใช้ได้: {diagnostic.availablePaths.join(', ')}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        {!running && result && !result.ok && <div className="compile-error"><strong>✕ {UI_COPY.compileError}</strong><pre>{result.error}</pre></div>}
        {!running && result?.ok && (
          <>
            <section className="battle-stage javascript-check" aria-labelledby="javascript-check-heading">
              <h3 id="javascript-check-heading">2. JavaScript Check</h3>
              <p>✓ Compile และ execute ได้</p>
            </section>
            <section className="battle-stage security-tests" aria-labelledby="security-tests-heading">
              <h3 id="security-tests-heading">3. Security Tests</h3>
              <div className="test-list">{result.results.map((item, index) => (
                <article className={item.passed ? 'pass' : 'fail'} style={{ '--result-index': index }} key={item.id ?? `${item.label}-${index}`}>
                  <div><span aria-hidden="true">{item.passed ? '✓' : '✕'}</span><strong>{item.label}</strong></div>
                  {item.expectedBranchId && <small>Expected branch: {item.expectedBranchId}</small>}
                  {!item.passed && <dl><div><dt>{UI_COPY.expected}</dt><dd><pre>{formatOutput(item.expected)}</pre></dd></div><div><dt>{UI_COPY.received}</dt><dd><pre>{formatOutput(item.actual)}</pre></dd></div></dl>}
                </article>
              ))}</div>
            </section>
            {coachRecovery && (
              <button className="coach-recovery-action" type="button" onClick={() => onOpenCoachStep?.(coachRecovery.guideStepId)}>
                {coachRecovery.message}
              </button>
            )}            {result.preview && (
              <section className="battle-stage simulation-result" aria-labelledby="simulation-result-heading">
                <h3 id="simulation-result-heading">4. Simulation Result</h3>
                <p>{result.preview.passed ? 'ผลจริงตรงกับ Security Policy' : 'ผลจริงยังไม่ตรงกับ Security Policy'}</p>
              </section>
            )}
          </>
        )}
      </div>
    </section>
  )
}
