import { useEffect, useMemo, useState } from 'react'
import LearningGuide from './components/LearningGuide'
import { finalProject, glossary, labs, totalLabExercises } from './data/course'
import { courseGuides } from './data/course-guides'
import { runCode } from './runner'
import { UI_COPY } from './ui-copy'

const PROGRESS_KEY = 'secure-quest-progress-v1'

function readProgress() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function formatOutput(value) {
  if (value === '') return '""'
  return value
}

function AppHeader({ view, setView, completedItems }) {
  const xp = completedItems.reduce(
    (total, itemId) => total + (itemId === finalProject.id ? 500 : 100),
    0,
  )
  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={() => setView('map')} aria-label="Secure Quest home">
        <span className="brand-mark" aria-hidden="true">SQ</span>
        <span><strong>Secure Quest</strong><small>Learn. Code. Defend.</small></span>
      </button>
      <nav className="main-nav" aria-label="เมนูหลัก">
        <button className={view === 'map' ? 'active' : ''} type="button" onClick={() => setView('map')}><span aria-hidden="true">🗺️</span> แผนที่</button>
        <button className={view === 'project' ? 'active' : ''} type="button" onClick={() => setView('project')}><span aria-hidden="true">🏆</span> Final Boss</button>
        <button className={view === 'glossary' ? 'active' : ''} type="button" onClick={() => setView('glossary')}><span aria-hidden="true">📖</span> คำศัพท์</button>
      </nav>
      <div className="xp-pill" title={xp + ' experience points'}><span aria-hidden="true">⚡</span><span><strong>{xp.toLocaleString()}</strong><small> XP</small></span></div>
    </header>
  )
}

function ProgressRing({ completedCount }) {
  const total = totalLabExercises + 1
  const percentage = Math.round((completedCount / total) * 100)
  return (
    <div className="progress-ring" style={{ '--progress': (percentage * 3.6) + 'deg' }} aria-label={'เรียนสำเร็จ ' + percentage + '%'}>
      <div><strong>{percentage}%</strong><span>COMPLETE</span></div>
    </div>
  )
}

function Dashboard({ completed, openLab, openProject }) {
  const completedCount = completed.size
  const nextLab = labs.find((lab) => lab.exercises.some((exercise) => !completed.has(exercise.id))) ?? labs.at(-1)
  const nextExerciseIndex = Math.max(0, nextLab.exercises.findIndex((exercise) => !completed.has(exercise.id)))
  return (
    <>
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow"><span>SEASON 01</span> · WEB DEFENDER PATH</p>
          <h1>ฝึกเขียนเว็บให้ปลอดภัย<br /><em>Secure Your Web</em></h1>
          <p className="hero-lead">เรียน Security ผ่านเรื่องราวสั้น ๆ ลงมือเขียน JavaScript แล้วให้ Lab Runner ตรวจผลทันที ไม่ต้องมีพื้นฐานด้าน Security ก็เริ่มได้</p>
          <div className="hero-actions">
            <button className="primary-button hero-button" type="button" onClick={() => openLab(nextLab.number - 1, nextExerciseIndex)}><span aria-hidden="true">▶</span> เล่นด่านถัดไป</button>
            <span className="time-note"><span aria-hidden="true">⏱</span> ข้อละประมาณ 5–10 นาที</span>
          </div>
        </div>
        <div className="hero-game-card" aria-label="สถานะผู้เรียน">
          <div className="floating-chip chip-one">+100 XP</div><div className="floating-chip chip-two">PASS ✓</div>
          <div className="mascot-orbit"><div className="orbit-dot dot-one" /><div className="orbit-dot dot-two" /><div className="shield-mascot" aria-hidden="true"><span>🛡️</span><i className="mascot-eye eye-left" /><i className="mascot-eye eye-right" /></div></div>
          <ProgressRing completedCount={completedCount} />
          <p><strong>Web Defender</strong><span>{completedCount} / {totalLabExercises + 1} missions cleared</span></p>
        </div>
      </section>

      <section className="section-block" aria-labelledby="roadmap-title">
        <div className="section-heading"><div><p className="eyebrow">YOUR ADVENTURE</p><h2 id="roadmap-title">แผนที่การเรียนรู้</h2></div><p>5 Labs · 25 Challenges · 1 Final Project</p></div>
        <div className="roadmap-grid">
          {labs.map((lab, labIndex) => {
            const done = lab.exercises.filter((exercise) => completed.has(exercise.id)).length
            const percent = (done / lab.exercises.length) * 100
            return (
              <article className="lab-card" key={lab.id} style={{ '--lab-color': lab.color, '--lab-soft': lab.softColor }}>
                <div className="lab-card-top"><span className="lab-number">LAB {String(lab.number).padStart(2, '0')}</span><span className="lab-icon" aria-hidden="true">{lab.icon}</span></div>
                <h3>{lab.title}</h3><p className="lab-subtitle">{lab.subtitle}</p><p>{lab.description}</p>
                <div className="skill-chips">{lab.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                <div className="lab-progress-row"><div className="mini-progress"><span style={{ width: percent + '%' }} /></div><strong>{done}/5</strong></div>
                <button className="card-button" type="button" onClick={() => openLab(labIndex, 0)}>{done === 0 ? 'เริ่ม Lab' : done === 5 ? 'ทบทวน Lab' : 'เล่นต่อ'} <span aria-hidden="true">→</span></button>
              </article>
            )
          })}
          <article className="lab-card final-card">
            <div className="boss-crown" aria-hidden="true">♛</div><span className="lab-number">FINAL PROJECT</span>
            <h3>Secure Docs</h3><p className="lab-subtitle">พร้อมเจอ Final Boss หรือยัง?</p><p>รวม Session, Authentication, Authorization และ Safe Failure ใน policy เดียว</p>
            <div className="boss-reward"><span>🏆</span><strong>500 XP</strong><small>Boss reward</small></div>
            <button className="card-button boss-button" type="button" onClick={openProject}>เข้าสู่ Final Boss <span aria-hidden="true">⚔</span></button>
          </article>
        </div>
      </section>

      <section className="learning-loop section-block" aria-labelledby="loop-title">
        <div className="section-heading centered"><div><p className="eyebrow">HOW IT WORKS</p><h2 id="loop-title">เรียนทีละนิด แล้วได้ลองทันที</h2></div></div>
        <div className="loop-grid">
          {[
            ['01', '📚', 'รู้เรื่อง', 'อ่าน Story, Concept และดู Syntax ทีละส่วน'],
            ['02', '⌨️', 'ลงโค้ด', 'แก้ pure function ใน editor โดยใช้โจทย์จริง'],
            ['03', '🧪', 'Compile & Test', 'Runner ตรวจทุก test case พร้อมผลที่คาดหวัง'],
            ['04', '✨', 'เข้าใจเหตุผล', 'ดู hint, เฉลย และสิ่งที่ต้องทำฝั่ง server'],
          ].map(([number, icon, title, description]) => (
            <article key={number}><span className="loop-number">{number}</span><span className="loop-icon" aria-hidden="true">{icon}</span><h3>{title}</h3><p>{description}</p></article>
          ))}
        </div>
      </section>
    </>
  )
}

function ExerciseStepper({ lab, exerciseIndex, completed, selectExercise }) {
  return (
    <div className="exercise-stepper" aria-label="ข้อใน Lab">
      {lab.exercises.map((exercise, index) => {
        const done = completed.has(exercise.id)
        const active = exerciseIndex === index
        return (
          <button key={exercise.id} className={(active ? 'active ' : '') + (done ? 'done' : '')} type="button" onClick={() => selectExercise(index)} aria-label={'ข้อ ' + (index + 1) + ': ' + exercise.title + (done ? ' ผ่านแล้ว' : '')}>
            <span>{done ? '✓' : index + 1}</span><small>{index === 0 ? 'ตัวอย่าง' : 'ข้อ ' + (index + 1)}</small>
          </button>
        )
      })}
      <div className="step-line" />
    </div>
  )
}

function OutputPanel({ result, running }) {
  return (
    <section className="output-panel" aria-live="polite" aria-label={UI_COPY.outputTitle}>
      <header><div className="window-dots" aria-hidden="true"><i /><i /><i /></div><strong>{UI_COPY.outputTitle}</strong>{result && <span className={result.passed ? 'status-pass' : 'status-fail'}>{result.passed ? UI_COPY.allPass : UI_COPY.checkCode}</span>}</header>
      <div className="output-body">
        {running && <div className="running-state"><span className="runner-loader" aria-hidden="true" /><strong>{UI_COPY.running}</strong></div>}
        {!running && !result && <div className="empty-console"><span aria-hidden="true">▸_</span><p>{UI_COPY.emptyOutput}</p></div>}
        {!running && result && !result.ok && <div className="compile-error"><strong>✕ {UI_COPY.compileError}</strong><pre>{result.error}</pre></div>}
        {!running && result?.ok && (
          <div className="test-list">
            {result.results.map((test, index) => (
              <article className={test.passed ? 'pass' : 'fail'} key={test.label + '-' + index}>
                <div><span aria-hidden="true">{test.passed ? '✓' : '✕'}</span><strong>{test.label}</strong></div>
                {!test.passed && <dl><div><dt>{UI_COPY.expected}</dt><dd><pre>{formatOutput(test.expected)}</pre></dd></div><div><dt>{UI_COPY.received}</dt><dd><pre>{formatOutput(test.actual)}</pre></dd></div></dl>}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function ChallengeWorkspace({ challenge, accent, isComplete, completeChallenge, onNext, project = false }) {
  const [code, setCode] = useState(challenge.starterCode)
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [solutionOpen, setSolutionOpen] = useState(Boolean(challenge.example))
  const [hintIndex, setHintIndex] = useState(-1)
  const lineCount = code.split('\n').length

  async function compileAndTest() {
    setRunning(true)
    setResult(null)
    const nextResult = await runCode({ code, functionName: challenge.functionName, tests: challenge.tests, timeout: project ? 2000 : 1500 })
    setRunning(false)
    setResult(nextResult)
    if (nextResult.passed) completeChallenge(challenge.id)
  }

  function handleEditorKeyDown(event) {
    if (event.key !== 'Tab') return
    event.preventDefault()
    const start = event.currentTarget.selectionStart
    const end = event.currentTarget.selectionEnd
    const nextCode = code.slice(0, start) + '  ' + code.slice(end)
    const editor = event.currentTarget
    setCode(nextCode)
    window.requestAnimationFrame(() => {
      editor.selectionStart = start + 2
      editor.selectionEnd = start + 2
    })
  }

  function showNextHint() {
    setHintIndex((current) => Math.min(current + 1, challenge.hints.length - 1))
  }

  return (
    <div className={'challenge-workspace ' + (project ? 'project-workspace' : '')} style={{ '--accent': accent }}>
      <section className="mission-brief">
        <div className="mission-labels">
          <span className="mission-pill">{project ? 'FINAL MISSION' : challenge.example ? 'WORKED EXAMPLE' : 'YOUR MISSION'}</span>
          {!project && <span className="difficulty" aria-label={'ความยาก ' + challenge.difficulty + ' ดาว'}>{'★'.repeat(challenge.difficulty)}{'☆'.repeat(4 - challenge.difficulty)}</span>}
          {isComplete && <span className="cleared-pill">✓ CLEARED</span>}
        </div>
        <p className="concept-label">{challenge.concept}</p><h2>{challenge.title}</h2><p className="story-text">{challenge.story}</p>
        <div className="objective-card"><span aria-hidden="true">🎯</span><div><strong>เป้าหมาย</strong><p>{challenge.objective}</p></div></div>
        {project && challenge.requirements && (
          <div className="project-requirements">
            {challenge.requirements.map(([number, title, description]) => <article key={number}><span>{number}</span><div><strong>{title}</strong><p>{description}</p></div></article>)}
          </div>
        )}
      </section>

      <LearningGuide challengeId={challenge.id} guide={courseGuides[challenge.id]} />

      <section className="syntax-lens" aria-labelledby={'syntax-' + challenge.id}>
        <div className="mini-heading"><span aria-hidden="true">🔎</span><div><strong id={'syntax-' + challenge.id}>Syntax Lens</strong><small>ส่วนนี้ของโค้ดหมายถึงอะไร?</small></div></div>
        <div className="syntax-grid">{challenge.syntax.map(([syntax, description]) => <article key={syntax}><code>{syntax}</code><p>{description}</p></article>)}</div>
      </section>

      <div className="workbench">
        <section className="code-panel" aria-label="Code editor">
          <header><div className="window-dots" aria-hidden="true"><i /><i /><i /></div><strong>solution.js</strong><span>{lineCount} lines · JavaScript</span></header>
          <div className="editor-area">
            <div className="line-numbers" aria-hidden="true">{Array.from({ length: lineCount }, (_, index) => <span key={index}>{index + 1}</span>)}</div>
            <textarea aria-label="JavaScript code" value={code} onChange={(event) => setCode(event.target.value)} onKeyDown={handleEditorKeyDown} spellCheck="false" autoCapitalize="off" autoCorrect="off" />
          </div>
          <footer>
            <button className="run-button" type="button" onClick={compileAndTest} disabled={running}><span aria-hidden="true">▶</span> {running ? UI_COPY.runningMission : UI_COPY.runMission}</button>
            <button className="tool-button" type="button" onClick={() => { setCode(challenge.starterCode); setResult(null) }}>↻ {UI_COPY.reset}</button>
            <span className="runner-boundary">Pure JS · No DOM · {project ? '2s' : '1.5s'} timeout</span>
          </footer>
        </section>
        <OutputPanel result={result} running={running} />
      </div>

      {result?.passed && (
        <section className="victory-banner" role="status">
          <div className="victory-icon" aria-hidden="true">🎉</div><div><span>{UI_COPY.missionCleared}</span><h3>{UI_COPY.testsPassed}</h3><p>รับ +{project ? 500 : 100} XP · อ่านคำอธิบายอีกนิดแล้วไปด่านต่อได้เลย</p></div>
          {onNext && <button type="button" onClick={onNext}>{UI_COPY.nextMission} →</button>}
        </section>
      )}

      <div className="learning-tools">
        <section className="hint-card">
          <div className="mini-heading"><span aria-hidden="true">💡</span><div><strong>ติดตรงไหน?</strong><small>เปิด Hint ทีละใบโดยไม่เสีย XP</small></div></div>
          {hintIndex >= 0 ? <ol className="hint-list">{challenge.hints.slice(0, hintIndex + 1).map((hint) => <li key={hint}>{hint}</li>)}</ol> : <p>ลองอ่าน Objective และ Test Results ก่อน ถ้ายังไปต่อไม่ได้ค่อยเปิดคำใบ้</p>}
          <button type="button" onClick={showNextHint} disabled={hintIndex >= challenge.hints.length - 1}>{hintIndex < 0 ? 'เปิด Hint แรก' : hintIndex >= challenge.hints.length - 1 ? 'เปิดครบแล้ว' : 'Hint ถัดไป'}</button>
        </section>
        <section className="solution-card">
          <div className="mini-heading"><span aria-hidden="true">🧠</span><div><strong>เฉลยและเหตุผล</strong><small>{challenge.example ? 'ตัวอย่างข้อแรกเปิดไว้ให้เรียนตาม' : 'ดูได้ทุกข้อเมื่ออยากเปรียบเทียบแนวคิด'}</small></div></div>
          <p>{challenge.explanation}</p>
          <button type="button" onClick={() => setSolutionOpen((open) => !open)}>{solutionOpen ? 'ซ่อนเฉลย' : 'ดูเฉลย'}</button>
          {solutionOpen && <div className="solution-code"><div><span>SECURE SOLUTION</span><button type="button" onClick={() => { setCode(challenge.solution); setResult(null) }}>ใส่ใน Editor</button></div><pre><code>{challenge.solution}</code></pre></div>}
        </section>
      </div>
      <aside className="server-boundary"><span aria-hidden="true">🌐</span><p><strong>จำไว้:</strong> Lab นี้จำลอง logic ด้วย mock data ใน browser เพื่อการเรียนรู้เท่านั้น ระบบจริงต้อง validate, authenticate และ authorize ซ้ำที่ server ทุก request</p></aside>
    </div>
  )
}

function LabPage({ labIndex, exerciseIndex, completed, selectExercise, completeChallenge, goBack, goNextLab }) {
  const lab = labs[labIndex]
  const challenge = lab.exercises[exerciseIndex]
  const done = lab.exercises.filter((exercise) => completed.has(exercise.id)).length
  function nextChallenge() {
    if (exerciseIndex < lab.exercises.length - 1) selectExercise(exerciseIndex + 1)
    else goNextLab()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <>
      <section className="lab-hero" style={{ '--lab-color': lab.color, '--lab-soft': lab.softColor }}>
        <button className="back-button" type="button" onClick={goBack}>← กลับสู่แผนที่</button>
        <div className="lab-hero-content"><span className="lab-icon large" aria-hidden="true">{lab.icon}</span><div><p className="eyebrow">LAB {String(lab.number).padStart(2, '0')} · {done}/5 CLEARED</p><h1>{lab.title}</h1><p>{lab.subtitle} · {lab.description}</p></div><div className="lab-score"><strong>{done * 100}</strong><span>XP earned</span></div></div>
        <ExerciseStepper lab={lab} exerciseIndex={exerciseIndex} completed={completed} selectExercise={selectExercise} />
      </section>
      <ChallengeWorkspace key={challenge.id} challenge={challenge} accent={lab.color} isComplete={completed.has(challenge.id)} completeChallenge={completeChallenge} onNext={nextChallenge} />
    </>
  )
}

function ProjectPage({ completed, completeChallenge, goBack }) {
  const labCleared = labs.map((lab) => lab.exercises.every((exercise) => completed.has(exercise.id)))
  const clearedCount = labCleared.filter(Boolean).length
  return (
    <>
      <section className="project-hero">
        <button className="back-button light" type="button" onClick={goBack}>← กลับสู่แผนที่</button>
        <div className="project-hero-content"><div className="boss-emblem" aria-hidden="true">🏆</div><p className="eyebrow">FINAL PROJECT · 500 XP</p><h1>Secure Docs: <em>Final Boss</em></h1><p>{finalProject.subtitle}</p><div className="readiness-meter"><span><strong>ความพร้อมก่อนสู้บอส</strong><small>{clearedCount}/5 Labs cleared</small></span><div><i style={{ width: ((clearedCount / 5) * 100) + '%' }} /></div></div></div>
      </section>
      <ChallengeWorkspace key={finalProject.id} challenge={finalProject} accent="#ffcf3f" isComplete={completed.has(finalProject.id)} completeChallenge={completeChallenge} project />
    </>
  )
}

function GlossaryPage({ goBack }) {
  const [query, setQuery] = useState('')
  const filtered = glossary.filter(([term, definition]) => (term + ' ' + definition).toLowerCase().includes(query.toLowerCase()))
  return (
    <section className="glossary-page">
      <button className="back-button" type="button" onClick={goBack}>← กลับสู่แผนที่</button>
      <div className="glossary-heading"><p className="eyebrow">SECURITY DICTIONARY</p><h1>คำศัพท์ไม่ได้น่ากลัว<br /><em>ถ้าแปลเป็นภาษาคน</em></h1><p>ค้นคำที่เจอในบทเรียน พร้อมคำอธิบายแบบสั้นและใช้ได้จริง</p><label className="search-box"><span aria-hidden="true">⌕</span><span className="sr-only">ค้นหาคำศัพท์</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหา AuthN, Session, Allowlist..." /></label></div>
      <div className="glossary-grid">{filtered.map(([term, definition], index) => <article key={term}><span>{String(index + 1).padStart(2, '0')}</span><h2>{term}</h2><p>{definition}</p></article>)}</div>
      {filtered.length === 0 && <p className="no-results">ยังไม่มีคำนี้ในคลัง ลองค้นด้วยคำที่สั้นลงนะ</p>}
    </section>
  )
}

export default function App() {
  const [view, setView] = useState('map')
  const [labIndex, setLabIndex] = useState(0)
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [completedItems, setCompletedItems] = useState(readProgress)
  const completed = useMemo(() => new Set(completedItems), [completedItems])

  useEffect(() => {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(completedItems))
  }, [completedItems])

  function openLab(nextLabIndex, nextExerciseIndex = 0) {
    setLabIndex(nextLabIndex)
    setExerciseIndex(nextExerciseIndex)
    setView('lab')
    window.scrollTo({ top: 0 })
  }

  function completeChallenge(id) {
    setCompletedItems((items) => items.includes(id) ? items : [...items, id])
  }

  function goNextLab() {
    if (labIndex < labs.length - 1) openLab(labIndex + 1, 0)
    else setView('project')
  }

  return (
    <div className="app-shell">
      <AppHeader view={view} setView={setView} completedItems={completedItems} />
      <main>
        {view === 'map' && <Dashboard completed={completed} openLab={openLab} openProject={() => setView('project')} />}
        {view === 'lab' && <LabPage labIndex={labIndex} exerciseIndex={exerciseIndex} completed={completed} selectExercise={setExerciseIndex} completeChallenge={completeChallenge} goBack={() => setView('map')} goNextLab={goNextLab} />}
        {view === 'project' && <ProjectPage completed={completed} completeChallenge={completeChallenge} goBack={() => setView('map')} />}
        {view === 'glossary' && <GlossaryPage goBack={() => setView('map')} />}
      </main>
      <footer className="site-footer"><div><span className="brand-mark small">SQ</span><p><strong>Secure Quest</strong><small>Frontend-only learning sandbox · ใช้ข้อมูลจำลองเท่านั้น</small></p></div><p>Progress เก็บใน browser เฉพาะผลการเรียน ไม่มีบัญชีผู้ใช้และไม่ส่งข้อมูลออก</p></footer>
    </div>
  )
}

