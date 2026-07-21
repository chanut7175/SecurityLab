export default function LearningTools({ challenge, hintIndex, solutionOpen, onNextHint, onToggleSolution, onApplySolution }) {
  const lastHint = hintIndex >= challenge.hints.length - 1

  return (
    <div className="learning-tools">
      <section className="hint-card pixel-frame"><header><strong>💡 ไอเทมคำใบ้</strong><span>เปิดทีละใบโดยไม่เสีย XP</span></header>{hintIndex >= 0 ? <ol className="hint-list">{challenge.hints.slice(0, hintIndex + 1).map((hint) => <li key={hint}>{hint}</li>)}</ol> : <p>อ่านเป้าหมายและ Battle Log ก่อน แล้วค่อยเปิดคำใบ้เมื่อจำเป็น</p>}<button className="pixel-button" type="button" onClick={onNextHint} disabled={lastHint}>{hintIndex < 0 ? 'เปิดคำใบ้แรก' : lastHint ? 'เปิดครบแล้ว' : 'คำใบ้ถัดไป'}</button></section>
      <section className="solution-card pixel-frame"><header><strong>📜 Strategy Scroll</strong><span>{challenge.example ? 'ตัวอย่างข้อแรกเปิดไว้ให้เรียนตาม' : 'เปิดเมื่ออยากเปรียบเทียบแนวคิด'}</span></header><p>{challenge.explanation}</p><button className="pixel-button" type="button" onClick={onToggleSolution}>{solutionOpen ? 'ซ่อนเฉลย' : 'ดูเฉลย'}</button>{solutionOpen && <div className="solution-code"><div><span>SECURE SOLUTION</span><button type="button" onClick={onApplySolution}>ใส่ใน Editor</button></div><pre><code>{challenge.solution}</code></pre></div>}</section>
      <aside className="server-boundary"><span aria-hidden="true">!</span><p><strong>ประกาศจากระบบ:</strong> Lab ใช้ mock data ใน browser เท่านั้น ระบบจริงต้อง validate, authenticate และ authorize ซ้ำที่ server ทุก request</p></aside>
    </div>
  )
}
