import SimulationOutcomeCard from '../SimulationOutcomeCard'

export default function PreviewFrame({
  family,
  familyLabel,
  exercise,
  state,
  disabled,
  onAction,
  onAdvanceTime,
  onReset,
  children,
}) {
  const titleId = `simulation-preview-${exercise.id}`
  return (
    <section
      className={`simulation-preview simulation-preview--${family} pixel-frame`}
      aria-labelledby={titleId}
    >
      <header>
        <span>APP PREVIEW</span>
        <h2 id={titleId}>{exercise.simulation.scenario.previewTitle ?? exercise.title}</h2>
        <strong>{familyLabel}</strong>
      </header>
      <div className="simulation-preview__surface">{children}</div>
      <SimulationOutcomeCard outcome={state.lastOutcome} />
      <section className="simulation-preview__database" aria-label="ฐานข้อมูลจำลอง">
        <h3>Mock Database</h3>
        <pre>{JSON.stringify(state.mockDatabase, null, 2)}</pre>
      </section>
      <footer>
        {exercise.simulation.actions.map((action) => (
          <button
            className="pixel-button lab-button--action"
            type="button"
            key={action.id}
            disabled={action.id === 'ADVANCE_TIME' ? false : disabled}
            onClick={() => {
              if (action.id === 'ADVANCE_TIME') {
                onAdvanceTime(action.advanceMs ?? 10000)
              } else {
                onAction(action.id, action.request)
              }
            }}
          >
            {action.label}
          </button>
        ))}
        <button
          className="pixel-button lab-button--neutral"
          type="button"
          onClick={onReset}
        >
          รีเซ็ตสถานการณ์
        </button>
      </footer>
    </section>
  )
}
