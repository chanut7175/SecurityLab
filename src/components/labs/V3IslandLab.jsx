import V3ConceptPage from './V3ConceptPage'

export default function V3IslandLab({
  island,
  progress,
  selectedConceptId = null,
  onOpenConcept,
  onCloseConcept,
  onSecureComplete,
}) {
  const concept = island.concepts.find((item) => item.id === selectedConceptId) ?? null

  if (concept) {
    return (
      <V3ConceptPage
        concept={concept}
        progress={progress}
        onBack={onCloseConcept}
        backLabel="← กลับรายการหัวข้อในเกาะ"
        onSecureComplete={onSecureComplete}
      />
    )
  }

  return (
    <section className="v3-island-concepts" aria-labelledby={`v3-island-concepts-${island.id}`}>
      <header className="learning-panel-heading">
        <span>LAB PATH · 5 หัวข้อ · 25 แบบฝึกหัด</span>
        <h2 id={`v3-island-concepts-${island.id}`}>เลือกหัวข้อฝึกในเกาะ {island.title}</h2>
        <p>เริ่มจากตัวอย่างที่ทำงานสมบูรณ์ แล้วฝึก Security Decision เดิมซ้ำในสถานการณ์ใหม่อีก 4 ข้อ</p>
      </header>
      <ol className="v3-island-concept-grid">
        {island.concepts.map((item, index) => {
          const completed = item.exercises.filter((exercise) => progress.completed.has(exercise.id)).length
          return (
            <li key={item.id}>
              <button
                className="pixel-button"
                type="button"
                onClick={() => onOpenConcept(item.id)}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{item.title}</strong>
                <small>{completed} / {item.exercises.length}</small>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
