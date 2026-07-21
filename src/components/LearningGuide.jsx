export default function LearningGuide({ challengeId, guide }) {
  if (!guide?.beforeYouCode || !Array.isArray(guide.steps)) {
    return (
      <section className="guide-warning" role="alert">
        <span aria-hidden="true">🧭</span>
        <div>
          <strong>ไกด์ของข้อนี้ยังไม่สมบูรณ์</strong>
          <p>คุณยังใช้ Editor, Test Results, Hint และเฉลยได้ตามปกติ</p>
        </div>
      </section>
    )
  }

  const { beforeYouCode, steps, mode } = guide
  return (
    <section className="learning-guide" aria-labelledby={`guide-${challengeId}`}>
      <header className="guide-heading">
        <div><span aria-hidden="true">🧭</span></div>
        <div>
          <span className="guide-mode">{mode === 'walkthrough' ? 'ดูตัวอย่างไปทีละบรรทัด' : 'เขียนตามลำดับนี้ได้เลย'}</span>
          <h3 id={`guide-${challengeId}`}>Quest Guide: ทำภารกิจไปพร้อมกันทีละขั้น</h3>
          <p>ไม่ต้องจำทุกอย่างในครั้งเดียว อ่านหนึ่งขั้น แล้วกลับไปเขียนหนึ่งส่วนใน Editor</p>
        </div>
      </header>

      <div className="before-code">
        <h4>เตรียมตัวก่อนเริ่ม</h4>
        <dl>
          <div><dt>📥 Input ที่ได้รับ</dt><dd>{beforeYouCode.input}</dd></div>
          <div><dt>📤 Output ที่ต้องคืน</dt><dd>{beforeYouCode.output}</dd></div>
          <div><dt>🧪 ตัวอย่าง</dt><dd><code>{beforeYouCode.example}</code></dd></div>
        </dl>
      </div>

      <div className="guide-steps">
        <h4>เส้นทางภารกิจ</h4>
        <ol>
          {steps.map((item, index) => (
            <li className="guide-step" key={`${challengeId}-${item.title}`}>
              <span className="guide-step-number" aria-hidden="true">{index + 1}</span>
              <div className="guide-step-copy">
                <h5>{item.title}</h5>
                <p>{item.instruction}</p>
                <div className="guide-reason"><strong>ทำไมต้องทำ</strong><p>{item.why}</p></div>
                <div className="guide-checkpoint"><strong>เช็กตัวเอง</strong><p>{item.checkpoint}</p></div>
              </div>
              <pre className="guide-syntax"><code>{item.syntax}</code></pre>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
