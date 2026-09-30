const TABS = [
  { id: 'overview', label: 'Overview', helper: 'เริ่มจากภาพรวม' },
  { id: 'theory', label: 'Theory', helper: 'อ่านเมื่ออยากเข้าใจเพิ่ม' },
  { id: 'quiz', label: 'Quiz', helper: '5 คำถาม · 50 XP' },
  { id: 'lab', label: 'Lab' },
]

export default function IslandHub({
  island,
  activeTab,
  onTabChange,
  labDone = 0,
  labTotal = island.exercises.length,
  quizScore = 0,
  apiStatus,
  onBack,
  children,
}) {
  return (
    <section className="island-hub" style={{ '--accent': island.color }}>
      <header className="island-hub__header">
        {onBack && <button className="back-button pixel-button" type="button" onClick={onBack}>← กลับแผนที่</button>}
        <div className="island-hub__identity">
          <span className="island-hub__icon" aria-hidden="true">{island.icon}</span>
          <div>
            <span>ISLAND {island.number} · LEARNING HUB</span>
            <h1>{island.title}</h1>
            <p>{island.subtitle}</p>
          </div>
        </div>
        <dl className="island-hub__stats" aria-label="ความคืบหน้าของเกาะ">
          <div><dt>Quiz</dt><dd>{quizScore}/5</dd></div>
          <div><dt>Lab</dt><dd>{labDone}/{labTotal}</dd></div>
          {apiStatus && <div><dt>Training API</dt><dd>{apiStatus}</dd></div>}
        </dl>
      </header>

      <nav className="island-hub-tabs island-hub__tabs" role="tablist" aria-label={`เนื้อหา ${island.title}`}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className="island-hub-tab"
            id={`hub-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`hub-panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
          >
            <strong>{tab.label}</strong>
            <small>{tab.id === 'lab' ? `5 หัวข้อ · ${labTotal} แบบฝึกหัด` : tab.helper}</small>
          </button>
        ))}
      </nav>

      <div
        id={`hub-panel-${activeTab}`}
        className="island-hub__panel"
        role="tabpanel"
        aria-labelledby={`hub-tab-${activeTab}`}
      >
        {children}
      </div>
    </section>
  )
}
