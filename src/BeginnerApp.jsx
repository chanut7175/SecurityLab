import { useEffect, useState } from 'react'
import { beginnerCourse, beginnerLessons, getBeginnerLesson } from './beginner/course.js'
import { evaluateBeginnerCode } from './beginner/evaluator.js'
import { completeLesson, readLearningState, saveLearningState } from './beginner/progress.js'
import { getCourseRoute } from './beginner/progression.js'
import { getSyntaxDiagnostic } from './beginner/syntax-help.js'
import BeginnerCodeEditor from './beginner/BeginnerCodeEditor.jsx'
import { useTheme } from './hooks/useTheme.js'
import detectiveHint from './imgs/mascot/detective-hint.png'
import detectiveSuccess from './imgs/mascot/detective-success.png'

function show(value, missing = 'ไม่มีคำตอบ') {
  if (value === undefined) return missing
  return JSON.stringify(value, null, 2)
}

function InputValues({ lesson, args }) {
  const names = lesson.starterCode.match(/^function\s+\w+\(([^)]*)\)/)?.[1].split(',').map((name) => name.trim()) ?? []
  return <span className="beginner-inputs">{args.map((arg, index) => <span key={index}><strong>{names[index] ?? `ค่า ${index + 1}`}</strong><code>{show(arg, 'ไม่ได้ส่งค่า')}</code></span>)}</span>
}

function BrandMark() {
  return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
    <path d="M24 4 40 10v13c0 11-6 17-16 21C14 40 8 34 8 23V10L24 4Z" stroke="currentColor" strokeWidth="2" />
    <path d="M24 13v7m0 8v7M13 24h7m8 0h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="24" cy="24" r="4" stroke="currentColor" strokeWidth="2" />
  </svg>
}

function DetectiveCompanion({ success = false, children }) {
  return <div className={`beginner-companion ${success ? 'beginner-companion--success' : ''}`} role="note">
    <img src={success ? detectiveSuccess : detectiveHint} width="96" height="96" alt="" loading="lazy" decoding="async" />
    <div><strong>{success ? 'คู่หูนักสืบ · ผ่านด่านแล้ว' : 'คู่หูนักสืบ · เบาะแส'}</strong><p>{children}</p></div>
  </div>
}

function LessonWorkspace({ lesson, isComplete, savedCode, onDraftChange, onComplete, onNext, nextLessonTitle }) {
  const [code, setCode] = useState(() => savedCode ?? lesson.starterCode)
  const [result, setResult] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [resetPending, setResetPending] = useState(false)
  const [syntaxNotice, setSyntaxNotice] = useState(null)
  const failed = result?.results?.find((item) => !item.passed)
  const passedCount = result?.results?.filter((item) => item.passed).length ?? 0
  const examples = [lesson.example, ...(lesson.extraExamples ?? [])]

  useEffect(() => {
    const timer = setTimeout(() => setSyntaxNotice(getSyntaxDiagnostic(code)), 650)
    return () => clearTimeout(timer)
  }, [code])

  function edit(nextCode) {
    setCode(nextCode)
    onDraftChange(lesson.id, nextCode)
    setResult(null)
    setSyntaxNotice(null)
  }

  function run() {
    const next = evaluateBeginnerCode({ source: code, functionName: lesson.functionName, cases: lesson.cases })
    setResult(next)
    if (next.passed) onComplete(lesson.id)
  }

  function reset() {
    edit(lesson.starterCode)
    setResetPending(false)
    setShowHint(false)
    setShowSolution(false)
  }

  return (
    <article className="beginner-lesson" aria-labelledby="lesson-title">
      <div className="beginner-lesson__lead">
        <div className="beginner-lesson__meta"><span className="beginner-eyebrow">ด่าน {String(beginnerLessons.findIndex((item) => item.id === lesson.id) + 1).padStart(2, '0')} / {beginnerLessons.length}</span><span className="beginner-stage-status">{isComplete ? '✓ ผ่านแล้ว' : '● กำลังทำ'}</span></div>
        <h2 id="lesson-title">{lesson.title}</h2>
        <p>{lesson.story}</p>
        <div className="beginner-task"><strong>ภารกิจของด่านนี้</strong><p>{lesson.task}</p></div>
        {isComplete && !result && onNext && <button className="beginner-primary beginner-next-top" type="button" onClick={onNext}>ไปด่านถัดไป: {nextLessonTitle} →</button>}
      </div>

      {lesson.walkthrough && <section className="beginner-walkthrough" aria-label="วิธีเริ่มทำข้อนี้"><h3>เริ่มตรงนี้</h3><ol>{lesson.walkthrough.map((step) => <li key={step}>{step}</li>)}</ol></section>}

      <div className="beginner-lesson__explain">
        <section>
          <h3>ทำไมต้องทำแบบนี้</h3>
          <p>{lesson.why}</p>
        </section>
        <section>
          <h3>โค้ดที่ใช้ในข้อนี้</h3>
          <p>{lesson.syntax}</p>
        </section>
      </div>

      <section className="beginner-example" aria-label="ตัวอย่างข้อมูลเข้าและคำตอบ">
        <h3>ดูตัวอย่างก่อน</h3>
        {examples.map((item, index) => <div className="beginner-example__case" key={`${item.label}-${index}`}>
          {examples.length > 1 && <h4>ตัวอย่าง {index + 1}: {item.label}</h4>}
          <div className="beginner-example__row"><span>ข้อมูลเข้า</span><InputValues lesson={lesson} args={item.args} /></div>
          <div className="beginner-example__row"><span>คำตอบที่ควรได้</span><code>{show(item.expected)}</code></div>
          {item.note && <p className="beginner-example__note">{item.note}</p>}
        </div>)}
      </section>

      <section className="beginner-work" aria-labelledby="beginner-editor-title">
        <div className="beginner-work__heading">
          <div>
            <h3 id="beginner-editor-title">ลองเขียนโค้ด</h3>
            <p>แก้บรรทัด TODO แล้วกด “ตรวจคำตอบ” ลองผิดได้ ไม่เสียคะแนน</p>
          </div>
          {isComplete && <span className="beginner-done">ผ่านแล้ว</span>}
        </div>
        <div className="beginner-code-label">โค้ด JavaScript ของคุณ</div>
        <p className="beginner-code-tip">พิมพ์ {'{'} แล้วตัวแก้ไขจะเติม {'}'} ให้ และจะแจ้งบรรทัดที่โค้ดยังปิดไม่ครบ</p>
        <BeginnerCodeEditor value={code} onChange={edit} />
        {syntaxNotice && <p className="beginner-syntax-warning" role="status">{syntaxNotice.message}</p>}
        <div className="beginner-actions">
          <button className="beginner-primary" type="button" onClick={run}>ตรวจคำตอบ</button>
          <button className="beginner-hint-toggle" type="button" onClick={() => setShowHint((open) => !open)} aria-expanded={showHint} aria-controls="beginner-companion-hint"><img src={detectiveHint} width="38" height="38" alt="" decoding="async" />{showHint ? 'ซ่อนคำใบ้' : 'ขอคำใบ้'}</button>
          <button type="button" onClick={() => setShowSolution((open) => !open)} aria-expanded={showSolution}>{showSolution ? 'ซ่อนตัวอย่างคำตอบ' : 'ดูตัวอย่างคำตอบ'}</button>
          <button type="button" onClick={() => setResetPending(true)}>คืนโค้ดตั้งต้น</button>
        </div>
        <div id="beginner-companion-hint" hidden={!showHint}>{showHint && <DetectiveCompanion>{lesson.hint}</DetectiveCompanion>}</div>
        {showSolution && <div className="beginner-help"><strong>ตัวอย่างคำตอบหนึ่งแบบ</strong><pre><code>{lesson.solution}</code></pre><p>เขียนต่างจากนี้ได้ ถ้าผลลัพธ์ถูกต้องตามโจทย์</p></div>}
        {resetPending && (
          <div className="beginner-reset" role="alert">
            <p>คืนโค้ดตั้งต้นจะลบโค้ดที่คุณแก้ในข้อนี้</p>
            <button type="button" onClick={reset}>ยืนยันคืนโค้ด</button>
            <button type="button" onClick={() => setResetPending(false)}>เก็บโค้ดไว้</button>
          </div>
        )}
      </section>

      {result && (
        <section className={`beginner-result ${result.passed ? 'is-pass' : 'is-fail'}`} role="status" aria-live="polite" aria-labelledby="beginner-result-title">
          <h3 id="beginner-result-title">{result.passed ? 'ผ่านด่านแล้ว!' : 'อีกนิดเดียว ลองดูผลที่ต่างกัน'}</h3>
          {result.ok ? <p>ผ่าน {passedCount} จาก {result.results.length} กรณี</p> : <p>{result.error}</p>}
          {failed && (
            <div className="beginner-failure">
              <strong>{failed.label}</strong>
              {failed.error && <p>{failed.error}</p>}
              <dl>
                <div><dt>ข้อมูลที่ลอง</dt><dd><InputValues lesson={lesson} args={failed.args} /></dd></div>
                <div><dt>โค้ดของคุณตอบ</dt><dd><code>{show(failed.actual)}</code></dd></div>
                <div><dt>ควรตอบ</dt><dd><code>{show(failed.expected)}</code></dd></div>
              </dl>
            </div>
          )}
          {result.passed && (
            <div className="beginner-success">
              <DetectiveCompanion success><strong>จำไว้:</strong> {lesson.takeaway}</DetectiveCompanion>
              {lesson.id === 'comment-as-text' && <div className="beginner-text-preview"><strong>Browser แสดงข้อความนี้ตามตัวอักษร:</strong><p>{result.results[1].actual}</p></div>}
              {onNext && <button className="beginner-primary" type="button" onClick={onNext}>ไปด่านถัดไป: {nextLessonTitle} →</button>}
            </div>
          )}
        </section>
      )}
    </article>
  )
}

export default function BeginnerApp() {
  const [learning, setLearning] = useState(readLearningState)
  const route = getCourseRoute(beginnerLessons, learning.completed, learning.activeLessonId)
  const lesson = getBeginnerLesson(route.activeLessonId) ?? beginnerLessons[0]
  const lessonIndex = beginnerLessons.findIndex((item) => item.id === lesson.id)
  const currentModule = beginnerCourse.find((module) => module.lessons.some((item) => item.id === lesson.id))
  const completed = new Set(learning.completed)
  const nextLesson = beginnerLessons[lessonIndex + 1] ?? null
  const recommendedLesson = getBeginnerLesson(route.recommendedLessonId)
  const startLesson = recommendedLesson ?? lesson
  const startLessonIndex = beginnerLessons.findIndex((item) => item.id === startLesson.id)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => { saveLearningState(learning) }, [learning])

  function openLesson(id) {
    if (!route.unlockedIds.has(id)) return
    setLearning((current) => ({ ...current, activeLessonId: id }))
    window.requestAnimationFrame(() => document.querySelector('.beginner-lesson')?.scrollIntoView({ behavior: 'auto', block: 'start' }))
  }

  function updateDraft(id, code) {
    setLearning((current) => ({ ...current, drafts: { ...current.drafts, [id]: code } }))
  }

  return (
    <div className="beginner-app">
      <header className="beginner-header">
        <a className="beginner-brand" href="#course-top" aria-label="Secure Quest กลับด้านบน"><span className="beginner-brand__mark"><BrandMark /></span><span><strong>SECURE QUEST</strong><small>CYBER DETECTIVE ACADEMY</small></span></a>
        <div className="beginner-header__right"><span className="beginner-header__signal" aria-hidden="true"><span /> SYSTEM ONLINE</span><button type="button" className="beginner-theme" onClick={toggleTheme} aria-label={theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}>{theme === 'dark' ? '☼ โหมดสว่าง' : '☾ โหมดมืด'}</button></div>
      </header>

      <main id="course-top" className="beginner-main">
        <div className="beginner-intro">
          <div className="beginner-intro__copy">
            <span className="beginner-intro__kicker"><span className="beginner-intro__diamond" /> แฟ้มภารกิจ / เริ่มต้นจากศูนย์</span>
            <h1>ฝึกเขียนเว็บ<br /><em>ให้ปลอดภัย</em></h1>
            <p>เรียนผ่านด่านสั้น ๆ ทีละเรื่อง ไม่เคยเขียนโค้ดก็เริ่มได้ ลองเขียนแล้วรู้ทันทีว่าคำตอบทำงานอย่างไร</p>
            <div className="beginner-intro__steps" aria-label="วิธีเรียน"><span><b>01</b> อ่านโจทย์</span><span className="beginner-intro__arrow" aria-hidden="true">→</span><span><b>02</b> ลองเขียน</span><span className="beginner-intro__arrow" aria-hidden="true">→</span><span><b>03</b> ตรวจคำตอบ</span></div>
            <button className="beginner-intro__start" type="button" onClick={() => openLesson(startLesson.id)}>{recommendedLesson ? 'ไปทำด่าน' : 'ทบทวนด่าน'} {String(startLessonIndex + 1).padStart(2, '0')}: {startLesson.title} →</button>
          </div>
          <div className="beginner-progress" aria-label={`ผ่านแล้ว ${completed.size} จาก ${beginnerLessons.length} ด่าน`}>
            <span className="beginner-progress__eyebrow">MISSION PROGRESS</span>
            <strong>{String(completed.size).padStart(2, '0')}<span> / {beginnerLessons.length}</span></strong>
            <span className="beginner-progress__label">ด่านที่ผ่านแล้ว</span>
            <div className="beginner-progress__bar" role="progressbar" aria-valuenow={completed.size} aria-valuemin={0} aria-valuemax={beginnerLessons.length}><span style={{ width: `${completed.size / beginnerLessons.length * 100}%` }} /></div>
            <small>บันทึกความคืบหน้าไว้ใน Browser เครื่องนี้</small>
          </div>
        </div>

        {completed.size === beginnerLessons.length && <div className="beginner-finished" role="status"><strong>ปลดล็อกครบทุกด่านแล้ว ✓</strong><p>คุณรู้จักการตรวจข้อมูล การเข้าสู่ระบบ สิทธิ์ และการส่งข้อมูลกลับอย่างระวัง กลับมาทบทวนด่านไหนก็ได้</p></div>}

        <div className="beginner-layout">
          <aside className="beginner-outline" aria-label="แผนที่ด่าน">
            <div className="beginner-outline__heading"><span className="beginner-outline__kicker">YOUR MISSION MAP</span><h2>แผนที่ด่าน</h2><p>ผ่านด่านเพื่อปลดล็อกด่านถัดไป</p></div>
            {beginnerCourse.map((module, moduleIndex) => (
              <section key={module.id}>
                <h3><span className="beginner-outline__chapter">{String(moduleIndex + 1).padStart(2, '0')}</span><span>{module.title}</span></h3>
                <ul>{module.lessons.map((item) => {
                  const locked = !route.unlockedIds.has(item.id)
                  return <li key={item.id}><button type="button" disabled={locked} aria-current={item.id === lesson.id ? 'step' : undefined} className={item.id === lesson.id ? 'is-current' : ''} onClick={() => openLesson(item.id)}><span className="beginner-outline__bullet" aria-hidden="true">·</span><span className="beginner-outline__lesson"><strong>{item.title}</strong><small>{completed.has(item.id) ? '✓ ผ่านแล้ว' : locked ? '○ ยังไม่ปลดล็อก' : item.id === lesson.id ? '● กำลังทำ' : 'พร้อมเริ่ม'}</small></span></button></li>
                })}</ul>
              </section>
            ))}
          </aside>

          <div className="beginner-content">
            <label className="beginner-mobile-picker" htmlFor="beginner-lesson-picker">แผนที่ด่าน · เลือกด่านที่ปลดล็อกแล้ว
              <select id="beginner-lesson-picker" value={lesson.id} onChange={(event) => openLesson(event.target.value)}>
                {beginnerCourse.map((module) => (
                  <optgroup key={module.id} label={module.title}>
                    {module.lessons.map((item) => <option key={item.id} value={item.id} disabled={!route.unlockedIds.has(item.id)}>{completed.has(item.id) ? '✓ ' : !route.unlockedIds.has(item.id) ? '○ ' : '● '}{item.title}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <div className="beginner-module-note"><div><span>แฟ้มคดี {String(beginnerCourse.indexOf(currentModule) + 1).padStart(2, '0')}</span><strong>{currentModule.title}</strong></div><p>{currentModule.summary}</p></div>
            {recommendedLesson && recommendedLesson.id !== lesson.id && <div className="beginner-resume"><span>ด่านที่ควรไปต่อ</span><strong>{recommendedLesson.title}</strong><button type="button" onClick={() => openLesson(recommendedLesson.id)}>ไปด่านนี้ →</button></div>}
            <LessonWorkspace
              key={lesson.id}
              lesson={lesson}
              isComplete={completed.has(lesson.id)}
              savedCode={learning.drafts[lesson.id]}
              onDraftChange={updateDraft}
              onComplete={(id) => setLearning((current) => completeLesson(current, id))}
              onNext={nextLesson ? () => openLesson(nextLesson.id) : null}
              nextLessonTitle={nextLesson?.title}
            />
          </div>
        </div>
      </main>
      <footer className="beginner-footer"><span>SECURE QUEST / TRAINING MODE</span> บทเรียนนี้ใช้ข้อมูลจำลอง โค้ดที่เขียนจะถูกตรวจเฉพาะใน Browser ของคุณ</footer>
    </div>
  )
}
