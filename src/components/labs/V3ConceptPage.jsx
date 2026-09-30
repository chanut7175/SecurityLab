import { useEffect, useMemo, useRef, useState } from 'react'
import { createBrowserWorkerRuntime } from '../../lab-runtime/browser-worker-runtime'
import FullStackLabWorkspace from './FullStackLabWorkspace'

const STAGE_LABELS = {
  'worked-example': 'ตัวอย่าง',
  'guided-copy': 'ฝึกตาม',
  'reduced-guidance': 'ลดคำใบ้',
  'edge-cases': 'Edge Cases',
  'independent-adaptation': 'ประยุกต์',
}

export default function V3ConceptPage({
  concept,
  progress,
  onBack,
  backLabel = '← กลับแผนที่หลักสูตร',
  onSecureComplete,
}) {
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const exerciseNavRef = useRef(null)
  const [showExerciseRail, setShowExerciseRail] = useState(false)

  useEffect(() => {
    const navigation = exerciseNavRef.current
    if (!navigation || typeof IntersectionObserver !== 'function') return undefined

    const observer = new IntersectionObserver(([entry]) => {
      setShowExerciseRail(!entry.isIntersecting)
    })

    observer.observe(navigation)
    return () => observer.disconnect()
  }, [])

  const exercise = concept.exercises[exerciseIndex]
  const runtime = useMemo(() => {
    void exercise.id
    return createBrowserWorkerRuntime()
  }, [exercise.id])

  return (
    <section className="v3-concept-page">
      <header className="v3-concept-page__header pixel-frame">
        <button
          className="pixel-button lab-button--neutral"
          type="button"
          onClick={onBack}
        >
          {backLabel}
        </button>
        <span>{concept.chapterId}</span>
        <h1>{concept.title}</h1>
        <p>{exerciseIndex + 1} / 5 · ฝึก Security Decision เดิมในสถานการณ์ใหม่</p>
      </header>
      <nav
        className="v3-exercise-nav"
        ref={exerciseNavRef}
        aria-label={`เลือกแบบฝึกหัด ${concept.title}`}
      >
        {concept.exercises.map((item, index) => (
          <button
            className={`pixel-button${progress.completed.has(item.id) ? ' is-complete' : ''}`}
            key={item.id}
            type="button"
            aria-current={index === exerciseIndex ? 'step' : undefined}
            onClick={() => setExerciseIndex(index)}
          >
            <span>{index + 1}</span>
            <strong>{STAGE_LABELS[item.stage]}</strong>
            {progress.completed.has(item.id) ? (
              <small className="v3-exercise-status">
                <span aria-hidden="true">✓</span>
                ผ่านแล้ว
              </small>
            ) : (
              <small>{item.title}</small>
            )}
          </button>
        ))}
      </nav>
      <nav
        className={`v3-exercise-rail${showExerciseRail ? ' is-visible' : ''}`}
        aria-label={`เลือกแบบฝึกหัดแบบลัด ${concept.title}`}
      >
        {concept.exercises.map((item, index) => (
          <button
            className={`pixel-button${progress.completed.has(item.id) ? ' is-complete' : ''}`}
            key={item.id}
            type="button"
            aria-current={index === exerciseIndex ? 'step' : undefined}
            aria-label={`${index + 1}. ${STAGE_LABELS[item.stage]}`}
            onClick={() => setExerciseIndex(index)}
          >
            <span>{index + 1}</span>
            <strong>{STAGE_LABELS[item.stage]}</strong>
            {progress.completed.has(item.id) ? (
              <small className="v3-exercise-status">
                <span aria-hidden="true">✓</span>
                ผ่านแล้ว
              </small>
            ) : (
              <small>{item.title}</small>
            )}
          </button>
        ))}
      </nav>
      <FullStackLabWorkspace
        key={exercise.id}
        exercise={exercise}
        runtime={runtime}
        onSecureComplete={onSecureComplete}
      />
      <nav className="v3-concept-page__pager" aria-label="เปลี่ยนแบบฝึกหัด">
        <button
          className="pixel-button lab-button--neutral"
          type="button"
          disabled={exerciseIndex === 0}
          onClick={() => setExerciseIndex((current) => current - 1)}
        >
          ← ข้อก่อนหน้า
        </button>
        <button
          className="pixel-button lab-button--neutral"
          type="button"
          disabled={exerciseIndex === concept.exercises.length - 1}
          onClick={() => setExerciseIndex((current) => current + 1)}
        >
          ข้อถัดไป →
        </button>
      </nav>
    </section>
  )
}
