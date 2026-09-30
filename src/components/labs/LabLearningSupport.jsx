export default function LabLearningSupport({
  exercise,
  guidanceState,
  onRevealHint,
  onToggleSolution,
  onRequestApply,
  onConfirmApply,
  onCancelApply,
}) {
  const guidance = exercise.guidance
  const revealedHints = guidance.hints.slice(0, guidanceState.revealedHints)
  const editableLayers = ['frontend', 'backend'].filter(
    (layer) => exercise.files[layer].editable,
  )

  return (
    <section className="lab-learning-support pixel-frame" aria-labelledby="learning-support-title">
      <header>
        <span>LEARNING SUPPORT</span>
        <h2 id="learning-support-title">คำใบ้และเฉลย</h2>
        <p>เปิดดูเท่าที่จำเป็น การดูเฉลยจะไม่แก้โค้ดของคุณโดยอัตโนมัติ</p>
      </header>

      <section aria-labelledby="lab-hints-title">
        <h3 id="lab-hints-title">คำใบ้</h3>
        {revealedHints.length === 0 && <p>ยังไม่ได้เปิดคำใบ้</p>}
        <ol>
          {revealedHints.map((hint) => <li key={hint}>{hint}</li>)}
        </ol>
        {guidanceState.revealedHints < guidance.hints.length && (
          <button
            className="pixel-button lab-button--hint"
            type="button"
            onClick={onRevealHint}
          >
            เปิดคำใบ้
          </button>
        )}
        {guidanceState.revealedHints >= guidance.hints.length && (
          <p><strong>แนวทาง:</strong> {guidance.strategy}</p>
        )}
      </section>

      <section aria-labelledby="lab-solution-title">
        <h3 id="lab-solution-title">เฉลยอย่างเป็นทางการ</h3>
        <button
          className="pixel-button lab-button--solution"
          type="button"
          onClick={onToggleSolution}
        >
          {guidanceState.solutionOpen ? 'ซ่อนเฉลย' : 'เปิดเฉลย'}
        </button>
        {guidanceState.solutionOpen && (
          <div className="lab-learning-support__solution">
            <p>{guidance.solutionExplanation}</p>
            {editableLayers.map((layer) => (
              <article key={layer}>
                <h4>{layer === 'frontend' ? 'Frontend' : 'Backend'}</h4>
                <pre><code>{exercise.officialSolution[layer]}</code></pre>
              </article>
            ))}
            {!guidanceState.applyPending && (
              <button
                className="pixel-button lab-button--solution"
                type="button"
                onClick={onRequestApply}
              >
                นำเฉลยไปใส่ใน Editor
              </button>
            )}
            {guidanceState.applyPending && (
              <div role="alert" className="lab-learning-support__confirm">
                <p>ยืนยันแทนที่โค้ดในแท็บที่แก้ไขได้ด้วยเฉลยหรือไม่?</p>
                <button
                  className="pixel-button lab-button--solution"
                  type="button"
                  onClick={onConfirmApply}
                >
                  ยืนยันใช้เฉลย
                </button>
                <button
                  className="pixel-button lab-button--neutral"
                  type="button"
                  onClick={onCancelApply}
                >
                  ยกเลิก
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </section>
  )
}
