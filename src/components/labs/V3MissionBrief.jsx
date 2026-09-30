export default function V3MissionBrief({ exercise }) {
  return (
    <section
      className="v3-mission-brief full-stack-lab-brief pixel-frame"
      aria-labelledby={`v3-mission-brief-${exercise.id}`}
    >
      <span>MISSION BRIEF · {exercise.stage}</span>
      <h1 id={`v3-mission-brief-${exercise.id}`}>{exercise.title}</h1>
      <section className="v3-mission-brief__scenario">
        <h2>สถานการณ์จำลอง</h2>
        <p>{exercise.story}</p>
      </section>
      <section className="v3-mission-brief__goal">
        <h2>เป้าหมายภารกิจ</h2>
        <p>{exercise.securityDecision}</p>
      </section>
      <dl>
        <div>
          <dt>ภัยที่กำลังป้องกัน</dt>
          <dd>{exercise.threat}</dd>
        </div>
        <div>
          <dt>สิ่งที่ต้องปกป้อง</dt>
          <dd>{exercise.protectedAsset}</dd>
        </div>
      </dl>
      {exercise.learnerContract && (
        <section className="v3-mission-brief__contract" aria-label="สัญญาข้อมูลที่ต้องทำ">
          <h2>สัญญาข้อมูลที่ต้องทำ</h2>
          <p>ใช้ข้อมูลและเงื่อนไขด้านล่างเป็นโจทย์ของ Backend โดยตรง</p>
          <div className="v3-mission-brief__contract-grid">
            <section>
              <h3>ฟังก์ชันที่ต้องเขียน</h3>
              <code>{exercise.learnerContract.functionSignature}</code>
              <p>คืนค่า: <code>{exercise.learnerContract.returnShape}</code></p>
            </section>
            <section>
              <h3>ข้อมูลที่ฟังก์ชันได้รับ</h3>
              <ul>
                {exercise.learnerContract.inputs.map((input) => (
                  <li key={input.path}>
                    <code>{input.path}</code> · {input.type} · {input.required ? 'ต้องมี' : 'ไม่บังคับ'} — {input.description}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3>การปรับข้อมูลก่อนตรวจ</h3>
              <ul>{exercise.learnerContract.normalization.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            </section>
            <section>
              <h3>เงื่อนไขที่ Backend ต้องทำ</h3>
              <ul>{exercise.learnerContract.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            </section>
          </div>
          <div className="v3-mission-brief__examples">
            <section>
              <h3>ตัวอย่างที่ต้องยอมรับ</h3>
              <pre>{JSON.stringify(exercise.learnerContract.acceptedExample, null, 2)}</pre>
            </section>
            <section>
              <h3>ตัวอย่างที่ต้องปฏิเสธ</h3>
              <pre>{JSON.stringify(exercise.learnerContract.rejectedExample, null, 2)}</pre>
            </section>
          </div>
        </section>
      )}
      <section className="v3-mission-brief__rules">
        <h2>เงื่อนไขที่ต้องผ่าน</h2>
        <ul>
          {exercise.rules.map((rule) => <li key={rule}>{rule}</li>)}
        </ul>
      </section>
    </section>
  )
}
