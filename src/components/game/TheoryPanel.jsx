export default function TheoryPanel({ island }) {
  return (
    <div className="theory-panel">
      <header className="learning-panel-heading">
        <span>OPTIONAL READING · ไม่บังคับ</span>
        <h2>เข้าใจแนวคิดก่อนลงมือ</h2>
        <p>{island.theory.summary}</p>
      </header>

      <div className="theory-section-list">
        {island.theory.sections.map((section, index) => (
          <article key={section.id} className="theory-card">
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h3>{section.title}</h3>
            {section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </article>
        ))}
      </div>

      <section className="common-mistakes" aria-labelledby={`mistakes-${island.id}`}>
        <header>
          <span aria-hidden="true">⚠</span>
          <div>
            <small>จำจากสิ่งที่มักพลาด</small>
            <h2 id={`mistakes-${island.id}`}>Common Mistakes</h2>
          </div>
        </header>
        <div className="mistake-grid">
          {island.commonMistakes.map((mistake) => (
            <article key={mistake.id}>
              <h3>✕ {mistake.title}</h3>
              <p>{mistake.explanation}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
