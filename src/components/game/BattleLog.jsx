import { UI_COPY } from '../../ui-copy'

export default function BattleLog({ result, running, formatOutput }) {
  return (
    <section className="battle-log" aria-live="polite" aria-label="ผลการรันและทดสอบ">
      <header><strong>{UI_COPY.outputTitle}</strong>{result && <span className={result.passed ? 'status-pass' : 'status-fail'}>{result.passed ? UI_COPY.allPass : UI_COPY.checkCode}</span>}</header>
      <div className="battle-log-body">
        {running && <div className="running-state"><span className="pixel-loader" aria-hidden="true" /><strong>{UI_COPY.running}</strong></div>}
        {!running && !result && <div className="empty-console"><span aria-hidden="true">▸_</span><p>{UI_COPY.emptyOutput}</p></div>}
        {!running && result && !result.ok && <div className="compile-error"><strong>✕ {UI_COPY.compileError}</strong><pre>{result.error}</pre></div>}
        {!running && result?.ok && <div className="test-list">{result.results.map((item, index) => (
          <article className={item.passed ? 'pass' : 'fail'} style={{ '--result-index': index }} key={`${item.label}-${index}`}>
            <div><span aria-hidden="true">{item.passed ? '✓' : '✕'}</span><strong>{item.label}</strong></div>
            {!item.passed && <dl><div><dt>{UI_COPY.expected}</dt><dd><pre>{formatOutput(item.expected)}</pre></dd></div><div><dt>{UI_COPY.received}</dt><dd><pre>{formatOutput(item.actual)}</pre></dd></div></dl>}
          </article>
        ))}</div>}
      </div>
    </section>
  )
}
