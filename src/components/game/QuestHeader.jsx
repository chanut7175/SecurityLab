import { BiomeEmblem } from './PixelArt'

export default function QuestHeader({ lab, exerciseIndex, completed, selectExercise, onBack }) {
  const done = lab.exercises.filter((exercise) => completed.has(exercise.id)).length

  return (
    <section className="quest-header">
      <button className="back-button pixel-button" type="button" onClick={onBack}>← กลับ Overview</button>
      <div className="quest-header-title"><BiomeEmblem biome={lab.biome} label={lab.worldName} /><div><span>LAB {String(lab.number).padStart(2, '0')} · {done}/5</span><h1>{lab.worldName}</h1><p>{lab.subtitle}</p></div></div>
      <div className="exercise-stepper" aria-label="ข้อใน Lab">{lab.exercises.map((exercise, index) => {
        const passed = completed.has(exercise.id)
        return <button
          type="button"
          key={exercise.id}
          className={exerciseIndex === index ? 'active' : passed ? 'done' : ''}
          aria-current={exerciseIndex === index ? 'step' : undefined}
          onClick={() => selectExercise(index)}
          aria-label={`ข้อ ${index + 1}: ${exercise.title}${passed ? ' ผ่านแล้ว' : ''}`}
        >
          <span>{passed ? '✓' : index + 1}</span>
          <small>{index === 0 ? 'ตัวอย่าง' : `ข้อ ${index + 1}`}</small>
        </button>
      })}</div>
    </section>
  )
}
