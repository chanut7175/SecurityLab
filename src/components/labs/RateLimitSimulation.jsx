export default function RateLimitSimulation({
  exercise,
  state,
  disabled,
  onAction,
  onAdvanceTime,
  onReset,
}) {
  const scenario = exercise.simulation.scenario
  const record = state.mockDatabase.attempts.find(
    (item) => item.identity === scenario.identity,
  )
  const locked = record.lockedUntil > state.now
  return (
    <section
      className="rate-limit-simulation pixel-frame"
      aria-labelledby="rate-limit-preview-title"
    >
      <header>
        <div>
          <span>APP PREVIEW</span>
          <h2 id="rate-limit-preview-title">Login Lab</h2>
        </div>
        <strong>{locked ? 'ล็อกอยู่' : 'พร้อมทดลอง'}</strong>
      </header>
      <div className="rate-limit-simulation__app">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onAction('LOGIN_FAILURE')
          }}
        >
          <label>
            {scenario.identityLabel}
            <input value={scenario.identity} readOnly />
          </label>
          <label>
            Password
            <input value="mock-password" readOnly type="password" />
          </label>
          <button type="submit" disabled={disabled}>Login ผิด</button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onAction('LOGIN_SUCCESS')}
          >
            Login สำเร็จ
          </button>
        </form>
        <section aria-labelledby="rate-db-title">
          <h3 id="rate-db-title">Mock Database</h3>
          <dl>
            <div><dt>identity</dt><dd>{record.identity}</dd></div>
            <div><dt>failures</dt><dd>{record.failures}</dd></div>
            <div><dt>lockedUntil</dt><dd>{record.lockedUntil}</dd></div>
            <div><dt>server now</dt><dd>{state.now}</dd></div>
          </dl>
        </section>
      </div>
      <footer>
        <button type="button" onClick={() => onAdvanceTime(10000)}>
          เลื่อนเวลา +10 วินาที
        </button>
        <button type="button" onClick={onReset}>Reset Simulation</button>
      </footer>
    </section>
  )
}
