export default function QuestLog({ challenge, project = false, isComplete = false }) {
  return (
    <section className="quest-log" aria-labelledby={`quest-${challenge.id}`}>
      <header><span>{project ? 'FINAL QUEST' : challenge.example ? 'ภารกิจตัวอย่าง' : 'ภารกิจของคุณ'}</span><span aria-label={`ความยาก ${challenge.difficulty ?? 4} ดาว`}>{'★'.repeat(challenge.difficulty ?? 4)}</span></header>
      <p className="concept-label">{challenge.concept}</p>
      <h1 id={`quest-${challenge.id}`}>{challenge.title}</h1>
      <p>{challenge.story}</p>
      <div className="quest-objective"><strong>เป้าหมาย</strong><p>{challenge.objective}</p></div>
      {isComplete && <span className="quest-complete">✓ ผ่านแล้ว</span>}
      {project && challenge.requirements && <div className="project-requirements">{challenge.requirements.map(([number, title, description]) => <article key={number}><span>{number}</span><strong>{title}</strong><p>{description}</p></article>)}</div>}
    </section>
  )
}
