import { BiomeEmblem } from './PixelArt'

export default function MissionCard({
  mission,
  completed,
  correctQuizQuestions = new Set(),
  onEnter,
  finalMission = false,
  locked = false,
  readiness = null,
}) {
  const total = locked ? readiness.total : finalMission ? 1 : mission.exercises.length
  const done = locked
    ? readiness.done
    : finalMission
      ? Number(completed.has(mission.id))
      : mission.exercises.filter((exercise) => completed.has(exercise.id)).length
  const quizDone = finalMission
    ? 0
    : (mission.quiz ?? []).filter((question) => correctQuizQuestions.has(question.id)).length
  const percent = total === 0 ? 0 : (done / total) * 100

  return (
    <article className="mission-card pixel-frame">
      <header>
        <BiomeEmblem biome={mission.biome} label={mission.worldName} />
        <div>
          <span>{finalMission ? 'FINAL BOSS' : `LAB ${String(mission.number).padStart(2, '0')}`}</span>
          <h2>{mission.worldName}</h2>
        </div>
      </header>
      <p>{mission.subtitle}</p>
      <div className="pixel-progress" aria-label={`ผ่านแล้ว ${done} จาก ${total} ภารกิจ`}><span style={{ width: `${percent}%` }} /></div>
      <strong>{done}/{total} COMPLETE</strong>
      {!finalMission && (
        <div className="mission-course-progress" aria-label={`Lab ${done} จาก ${total} และ Quiz ${quizDone} จาก 5`}>
          <span>LAB <strong>{done}/{total}</strong></span><span>QUIZ <strong>{quizDone}/5</strong></span>
        </div>
      )}
      {locked && (
        <p className="boss-lock-copy">
          ผ่านแบบฝึก Lab 1–5 ให้ครบทั้ง 125 ข้อ แล้วประตู Final Boss จะเปิด
        </p>
      )}
      <div className="mission-skills">{mission.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
      <button
        className="enter-mission pixel-button"
        type="button"
        onClick={onEnter}
        disabled={locked}
      >
        {locked ? 'ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก' : finalMission ? 'เข้าสู่ Final Boss' : 'เข้าสู่ Learning Hub'}
      </button>
    </article>
  )
}
