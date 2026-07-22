import { useEffect, useMemo, useState } from 'react'
import { finalProject, glossary, labs } from './data/course'
import { courseGuides } from './data/course-guides'
import { runCode } from './runner'
import { canonicalizeProgress, createProgressModel, readProgress, writeProgress } from './progress'
import { clearDraft, readDraft, writeDraft } from './drafts'
import { getVictoryFeedback, UI_COPY } from './ui-copy'
import GameShell from './components/game/GameShell'
import { useTheme } from './hooks/useTheme'
import WorldMap from './components/game/WorldMap'
import QuestHeader from './components/game/QuestHeader'
import QuestLog from './components/game/QuestLog'
import CodeBattleConsole from './components/game/CodeBattleConsole'
import BattleLog from './components/game/BattleLog'
import LearningTools from './components/game/LearningTools'
import GoalCompanion from './components/game/GoalCompanion'
import GuideLauncher from './components/game/GuideLauncher'
import { BiomeEmblem } from './components/game/PixelArt'
import { createNextMissionHandler, guardProjectView, isBossUnlocked } from './components/game/map-model'


function formatOutput(value) {
  if (value === '') return '""'
  return value
}
function Dashboard({ progress, openLab, openProject }) {
  const activeLab = labs.find((lab) => lab.exercises.some((exercise) => !progress.completed.has(exercise.id))) ?? labs.at(-1)
  const [selectedMissionId, setSelectedMissionId] = useState(activeLab.id)

  return <WorldMap labs={labs} progress={progress} selectedId={selectedMissionId} onSelect={setSelectedMissionId} onEnterLab={openLab} onEnterProject={openProject} />
}
function ChallengeWorkspace({ challenge, accent, isComplete, completeChallenge, onNext, project = false }) {
  const [code, setCode] = useState(() => readDraft(challenge.id) ?? challenge.starterCode)
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [solutionOpen, setSolutionOpen] = useState(Boolean(challenge.example))
  const [hintIndex, setHintIndex] = useState(-1)
  const lineCount = code.split('\n').length

  function updateCode(nextCode) {
    setCode(nextCode)
    writeDraft(challenge.id, nextCode)
  }

  function resetCode() {
    clearDraft(challenge.id)
    setCode(challenge.starterCode)
    setResult(null)
  }

  async function compileAndTest() {
    setRunning(true)
    setResult(null)
    try {
      const nextResult = await runCode({ code, functionName: challenge.functionName, tests: challenge.tests, timeout: project ? 2000 : 1500 })
      setResult(nextResult.passed ? { ...nextResult, newlyCompleted: !isComplete } : nextResult)
      if (nextResult.passed) completeChallenge(challenge.id)
    } catch {
      setResult({ ok: false, passed: false, error: 'คอมไพล์ไม่สำเร็จ — ตรวจ syntax และชื่อฟังก์ชัน' })
    } finally {
      setRunning(false)
    }
  }

  function handleEditorKeyDown(event) {
    if (event.key !== 'Tab') return
    event.preventDefault()
    const start = event.currentTarget.selectionStart
    const end = event.currentTarget.selectionEnd
    const nextCode = code.slice(0, start) + '  ' + code.slice(end)
    const editor = event.currentTarget
    updateCode(nextCode)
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
      <QuestLog challenge={challenge} project={project} isComplete={isComplete} />
      <section className="syntax-lens" aria-labelledby={'syntax-' + challenge.id}>
        <div className="mini-heading"><span aria-hidden="true">🔎</span><div><strong id={'syntax-' + challenge.id}>Syntax Lens</strong><small>ส่วนนี้ของโค้ดหมายถึงอะไร?</small></div></div>
        <div className="syntax-grid">{challenge.syntax.map(([syntax, description]) => <article key={syntax}><code>{syntax}</code><p>{description}</p></article>)}</div>
      </section>
      <div className="battle-workbench">
        <CodeBattleConsole code={code} lineCount={lineCount} running={running} project={project} onCodeChange={(event) => updateCode(event.target.value)} onKeyDown={handleEditorKeyDown} onRun={compileAndTest} onReset={resetCode} />
        <BattleLog result={result} running={running} formatOutput={formatOutput} />
      </div>
      {result?.passed && <section className="victory-banner" role="status"><span aria-hidden="true">✦</span><div><strong>{UI_COPY.missionCleared}</strong><h2>{UI_COPY.testsPassed}</h2><p>{getVictoryFeedback(result.newlyCompleted, project)}</p></div>{onNext && <button type="button" onClick={onNext}>{UI_COPY.nextMission} →</button>}</section>}
      <LearningTools challenge={challenge} hintIndex={hintIndex} solutionOpen={solutionOpen} onNextHint={showNextHint} onToggleSolution={() => setSolutionOpen((open) => !open)} onApplySolution={() => { updateCode(challenge.solution); setResult(null) }} />
      <GoalCompanion challenge={challenge} />
      <GuideLauncher challenge={challenge} guide={courseGuides[challenge.id]} />
    </div>
  )
}
function LabPage({ labIndex, exerciseIndex, completed, selectExercise, completeChallenge, goBack, goNextLab }) {
  const lab = labs[labIndex]
  const challenge = lab.exercises[exerciseIndex]
  function nextChallenge() {
    if (exerciseIndex < lab.exercises.length - 1) selectExercise(exerciseIndex + 1)
    else goNextLab()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <>
      <QuestHeader lab={lab} exerciseIndex={exerciseIndex} completed={completed} selectExercise={selectExercise} onBack={goBack} />
      <ChallengeWorkspace key={challenge.id} challenge={challenge} accent={lab.color} isComplete={completed.has(challenge.id)} completeChallenge={completeChallenge} onNext={nextChallenge} />
    </>
  )
}
function ProjectPage({ completed, completeChallenge, goBack }) {
  const labCleared = labs.map((lab) => lab.exercises.every((exercise) => completed.has(exercise.id)))
  const clearedCount = labCleared.filter(Boolean).length
  return (
    <>
      <section className="boss-header">
        <button className="back-button pixel-button" type="button" onClick={goBack}>← กลับแผนที่</button>
        <BiomeEmblem biome="boss" label="Boss Fortress" />
        <span>FINAL PROJECT · 500 XP</span>
        <h1>Secure Docs: Final Boss</h1>
        <p>{finalProject.subtitle}</p>
        <div className="readiness-meter" aria-label={`ผ่าน Lab แล้ว ${clearedCount} จาก 5`}><span style={{ width: `${(clearedCount / 5) * 100}%` }} /></div>
      </section>
      <ChallengeWorkspace key={finalProject.id} challenge={finalProject} accent="#ffcf3f" isComplete={completed.has(finalProject.id)} completeChallenge={completeChallenge} project />
    </>
  )
}

function GlossaryPage({ goBack }) {
  const [query, setQuery] = useState('')
  const filtered = glossary.filter(([term, definition]) => (term + ' ' + definition).toLowerCase().includes(query.toLowerCase()))
  return (
    <section className="glossary-page pixel-glossary">
      <button className="back-button pixel-button" type="button" onClick={goBack}>← กลับแผนที่</button>
      <header className="glossary-heading">
        <span>SECURITY DATABASE</span>
        <h1>คลังคำศัพท์ Security</h1>
        <p>ค้นคำที่เจอในภารกิจ พร้อมคำอธิบายที่นำไปใช้ได้จริง</p>
        <label className="search-box"><span aria-hidden="true">⌕</span><span className="sr-only">ค้นหาคำศัพท์</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหา AuthN, Session, Allowlist..." /></label>
      </header>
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
  const progress = useMemo(() => createProgressModel(completedItems), [completedItems])
  const { completed } = progress
  const bossUnlocked = isBossUnlocked(labs, completed)
  const guardedView = guardProjectView(view, bossUnlocked)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    writeProgress(progress.items)
  }, [progress])

  function navigate(nextView) {
    setView(guardProjectView(nextView, bossUnlocked))
  }

  function openLab(nextLabIndex, nextExerciseIndex = 0) {
    setLabIndex(nextLabIndex)
    setExerciseIndex(nextExerciseIndex)
    navigate('lab')
    window.scrollTo({ top: 0 })
  }

  function completeChallenge(id) {
    setCompletedItems((items) => canonicalizeProgress([...items, id]))
  }

  const goNextLab = createNextMissionHandler({
    labIndex,
    labCount: labs.length,
    bossUnlocked,
    openLab,
    navigate,
  })

  return (
    <GameShell
      view={guardedView}
      setView={navigate}
      progress={progress}
      bossUnlocked={bossUnlocked}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {guardedView === 'map' && <Dashboard progress={progress} openLab={openLab} openProject={() => navigate('project')} />}
      {guardedView === 'lab' && <LabPage labIndex={labIndex} exerciseIndex={exerciseIndex} completed={completed} selectExercise={setExerciseIndex} completeChallenge={completeChallenge} goBack={() => navigate('map')} goNextLab={goNextLab} />}
      {guardedView === 'project' && <ProjectPage completed={completed} completeChallenge={completeChallenge} goBack={() => navigate('map')} />}
      {guardedView === 'glossary' && <GlossaryPage goBack={() => navigate('map')} />}
    </GameShell>
  )
}

