import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { finalProject, glossary, labs } from './data/course'
import { createExerciseIndex, resolveRelatedLab } from './data/glossary-navigation'
import { courseGuides } from './data/course-guides'
import { buildContractViewModel } from './data/data-contract'
import { diagnoseContractPaths } from './contract-diagnostics'
import { runCode } from './runner'
import {
  completeFinal,
  completeLab,
  createProgressModel,
  readProgress,
  recordCorrectQuizAnswer,
  writeProgress,
} from './progress'
import { clearDraft, readDraft, writeDraft } from './drafts'
import { checkTrainingApi } from './training-api'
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
import SecurityFlow from './components/game/SecurityFlow'
import DataContractPanel from './components/game/DataContractPanel'
import AvailableDataDock from './components/game/AvailableDataDock'
import DataContractSheet from './components/game/DataContractSheet'
import IslandLearningPage from './components/game/IslandLearningPage'
import { createNextMissionHandler, guardProjectView, isBossUnlocked } from './components/game/map-model'
import { getInitialCoachStepId } from './mission-coach'
import { getPrimaryCoachRecovery } from './test-coach-feedback'


function formatOutput(value) {
  if (value === '') return '""'
  return value
}
function Dashboard({ progress, openIsland, openProject }) {
  const activeLab = labs.find((lab) => lab.exercises.some((exercise) => !progress.completed.has(exercise.id))) ?? labs.at(-1)
  const [selectedMissionId, setSelectedMissionId] = useState(activeLab.id)

  return <WorldMap labs={labs} progress={progress} selectedId={selectedMissionId} onSelect={setSelectedMissionId} onEnterIsland={openIsland} onEnterProject={openProject} />
}
function ChallengeWorkspace({ challenge, accent, isComplete, completeChallenge, onNext, onOpenGlossary, project = false }) {
  const [code, setCode] = useState(() => readDraft(challenge.id) ?? challenge.starterCode)
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [solutionOpen, setSolutionOpen] = useState(Boolean(challenge.example))
  const [hintIndex, setHintIndex] = useState(-1)
  const [contractSheetOpen, setContractSheetOpen] = useState(false)
  const [editorExpanded, setEditorExpanded] = useState(false)
  const [activeCoachStepId, setActiveCoachStepId] = useState(() => getInitialCoachStepId(challenge))
  const [jumpToEditablePoint, setJumpToEditablePoint] = useState(null)
  const [guideOpenRequest, setGuideOpenRequest] = useState(null)
  const contractTriggerRef = useRef(null)
  const lineCount = code.split('\n').length
  const contractViewModel = useMemo(
    () => project || !challenge.dataContract
      ? null
      : buildContractViewModel(challenge.dataContract),
    [challenge, project],
  )
  const closeContractSheet = useCallback(() => setContractSheetOpen(false), [])
  useEffect(() => setActiveCoachStepId(getInitialCoachStepId(challenge)), [challenge])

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
    const contractDiagnostics = project || !challenge.dataContract
      ? []
      : diagnoseContractPaths({ code, dataContract: challenge.dataContract })
    setRunning(true)
    setResult(null)
    try {
      const nextResult = await runCode({
        code,
        functionName: challenge.functionName,
        tests: challenge.tests,
        ...(challenge.simulation ? { preview: challenge.simulation.preview } : {}),
        timeout: project ? 2000 : 1500,
      })
      const resultWithDiagnostics = { ...nextResult, contractDiagnostics }
      setResult(resultWithDiagnostics.passed ? { ...resultWithDiagnostics, newlyCompleted: !isComplete } : resultWithDiagnostics)
      if (nextResult.passed) completeChallenge(challenge.id)
    } catch {
      setResult({ ok: false, passed: false, error: 'คอมไพล์ไม่สำเร็จ — ตรวจ syntax และชื่อฟังก์ชัน', contractDiagnostics })
    } finally {
      setRunning(false)
    }
  }

  function showNextHint() {
    setHintIndex((current) => Math.min(current + 1, challenge.hints.length - 1))
  }

  return (
    <div className={'challenge-workspace ' + (project ? 'project-workspace' : '')} style={{ '--accent': accent }}>
      <QuestLog challenge={challenge} project={project} isComplete={isComplete} />
      {!project && <div className={`code-layer-badge code-layer-badge--${challenge.layer}`}>แก้โค้ดฝั่ง {challenge.layer === 'browser' ? 'Browser' : 'Server'}</div>}
      {!project && <SecurityFlow challenge={challenge} result={result} />}
      {contractViewModel && <DataContractPanel model={contractViewModel} />}
      <section className="syntax-lens" aria-labelledby={'syntax-' + challenge.id}>
        <div className="mini-heading">
          <span aria-hidden="true">💡</span>
          <div>
            <strong id={'syntax-' + challenge.id}>Explain Box</strong>
            <small>JavaScript ที่ใช้วันนี้</small>
          </div>
        </div>
        <div className="syntax-grid">{challenge.syntax.map(([syntax, description]) => <article key={syntax}><code>{syntax}</code><p>{description}</p></article>)}</div>
      </section>
      {!project && challenge.relatedTerms.length > 0 && (
        <section className="related-terms" aria-labelledby={'related-terms-' + challenge.id}>
          <div>
            <strong id={'related-terms-' + challenge.id}>Related Terms</strong>
            <small>คำศัพท์ที่เกี่ยวข้องกับภารกิจนี้</small>
          </div>
          <div className="related-term-list">
            {challenge.relatedTerms.map((term) => (
              <button className="related-term-button" key={term} type="button" onClick={() => onOpenGlossary(term)}>{term} →</button>
            ))}
          </div>
        </section>
      )}
      {contractViewModel && <AvailableDataDock
        model={contractViewModel}
        triggerRef={contractTriggerRef}
        onOpenMobile={() => setContractSheetOpen(true)}
      />}
      {contractSheetOpen && contractViewModel && <DataContractSheet
        challengeId={challenge.id}
        model={contractViewModel}
        triggerRef={contractTriggerRef}
        onClose={closeContractSheet}
      />}
      <div className={'battle-workbench ' + (editorExpanded ? 'battle-workbench--editor-expanded' : '')}>
        <CodeBattleConsole
          code={code}
          lineCount={lineCount}
          running={running}
          project={project}
          expanded={editorExpanded}
          onCodeChange={updateCode}
          onToggleExpanded={() => setEditorExpanded((current) => !current)}
          onRun={compileAndTest}
          onReset={resetCode}
          jumpToEditablePoint={jumpToEditablePoint}
        />
        <BattleLog result={result} running={running} formatOutput={formatOutput} coachRecovery={getPrimaryCoachRecovery(result, challenge)} onOpenCoachStep={setActiveCoachStepId} />
      </div>
      {result?.passed && <section className="victory-banner" role="status"><span aria-hidden="true">✦</span><div><strong>{UI_COPY.missionCleared}</strong><h2>{UI_COPY.testsPassed}</h2><p>{getVictoryFeedback(result.newlyCompleted, project)}</p></div>{onNext && <button type="button" onClick={onNext}>{UI_COPY.nextMission} →</button>}</section>}
      <LearningTools challenge={challenge} hintIndex={hintIndex} solutionOpen={solutionOpen} onNextHint={showNextHint} onToggleSolution={() => setSolutionOpen((open) => !open)} onApplySolution={() => { updateCode(challenge.solution); setResult(null) }} />
      {/* <GoalCompanion challenge={challenge} /> */}
      <GoalCompanion challenge={challenge} activeStepId={activeCoachStepId} onStepChange={setActiveCoachStepId} onJumpToEditablePoint={(id) => setJumpToEditablePoint({ id, nonce: Date.now() })} onOpenGuide={(stepId) => setGuideOpenRequest({ stepId, nonce: Date.now() })} />
      {/* <GuideLauncher challenge={challenge} guide={courseGuides[challenge.id]} /> */}
      <GuideLauncher challenge={challenge} guide={courseGuides[challenge.id]} openRequest={guideOpenRequest} />
    </div>
  )
}
function LabPage({ labIndex, exerciseIndex, completed, selectExercise, completeChallenge, goBack, goNextLab, onOpenGlossary }) {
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
      <ChallengeWorkspace key={challenge.id} challenge={challenge} accent={lab.color} isComplete={completed.has(challenge.id)} completeChallenge={completeChallenge} onNext={nextChallenge} onOpenGlossary={onOpenGlossary} />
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

function GlossaryPage({ exerciseIndex, goBack, onOpenRelatedLab, onSelectTerm, selectedTerm = '' }) {
  const [query, setQuery] = useState(selectedTerm)
  const selectedHeadingRef = useRef(null)
  const normalizedQuery = query.trim().toLowerCase()
  const filtered = glossary.filter((entry) => [
    entry.term,
    entry.explanation,
    entry.example,
    entry.difficulty,
    entry.firstAppears,
    ...entry.relatedTerms,
  ].join(' ').toLowerCase().includes(normalizedQuery))
  useEffect(() => {
    if (selectedTerm) selectedHeadingRef.current?.focus()
  }, [selectedTerm])

  function selectRelatedTerm(term) {
    setQuery(term)
    onSelectTerm(term)
  }

  return (
    <section className="glossary-page pixel-glossary">
      <button className="back-button pixel-button" type="button" onClick={goBack}>← กลับแผนที่</button>
      <header className="glossary-heading">
        <span>SECURITY DATABASE</span>
        <h1>คลังคำศัพท์ Security</h1>
        <p>ค้นคำที่เจอในภารกิจ พร้อมคำอธิบายที่นำไปใช้ได้จริง</p>
        <label className="search-box"><span aria-hidden="true">⌕</span><span className="sr-only">ค้นหาคำศัพท์</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหา AuthN, Session, Allowlist..." /></label>
      </header>
      <div className="glossary-grid">
        {filtered.map((entry, index) => {
          const isSelected = entry.term === selectedTerm
          return (
            <article className={isSelected ? 'glossary-card glossary-card--selected' : 'glossary-card'} key={entry.term}>
              <span className="glossary-number">{String(index + 1).padStart(2, '0')}</span>
              <h2 ref={isSelected ? selectedHeadingRef : null} tabIndex={isSelected ? -1 : undefined}>{entry.term}</h2>
              <div className="glossary-meta">
                <span className="glossary-difficulty">{entry.difficulty}</span>
                <span>First Appears: {entry.firstAppears}</span>
              </div>
              <p>{entry.explanation}</p>
              <p className="glossary-example"><strong>Example:</strong> {entry.example}</p>
              <dl className="glossary-connections">
                <div>
                  <dt>Related Labs</dt>
                  <dd className="related-term-list">
                    {entry.relatedLabs.map((exerciseId) => {
                      const target = resolveRelatedLab(exerciseId, exerciseIndex)
                      if (!target) return null
                      return <button className="related-term-button" key={exerciseId} type="button" onClick={() => onOpenRelatedLab(target)}>{target.label} →</button>
                    })}
                  </dd>
                </div>
                <div>
                  <dt>Related Terms</dt>
                  <dd className="related-term-list">
                    {entry.relatedTerms.map((term) => (
                      <button className="related-term-button" key={term} type="button" onClick={() => selectRelatedTerm(term)}>{term} →</button>
                    ))}
                  </dd>
                </div>
              </dl>
            </article>
          )
        })}
      </div>
      {filtered.length === 0 && <p className="no-results">ยังไม่มีคำนี้ในคลัง ลองค้นด้วยคำที่สั้นลงนะ</p>}
    </section>
  )
}

export default function App() {
  const [view, setView] = useState('map')
  const [labIndex, setLabIndex] = useState(0)
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [activeIslandTab, setActiveIslandTab] = useState('overview')
  const [glossaryTerm, setGlossaryTerm] = useState('')
  const [progressState, setProgressState] = useState(readProgress)
  const [apiStatus, setApiStatus] = useState({ available: null, message: 'กำลังตรวจ Training API…' })
  const progress = useMemo(() => createProgressModel(progressState), [progressState])
  const { completed } = progress
  const bossUnlocked = isBossUnlocked(labs, completed)
  const glossaryExerciseIndex = useMemo(() => createExerciseIndex(labs), [])
  const guardedView = guardProjectView(view, bossUnlocked)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    writeProgress(progressState)
  }, [progressState])

  useEffect(() => {
    let active = true
    checkTrainingApi().then((status) => {
      if (active) setApiStatus(status)
    })
    return () => { active = false }
  }, [])

  function navigate(nextView) {
    if (nextView === 'glossary') setGlossaryTerm('')
    setView(guardProjectView(nextView, bossUnlocked))
  }

  function openGlossary(term) {
    setGlossaryTerm(term)
    setView('glossary')
    window.scrollTo({ top: 0 })
  }

  function openIsland(nextLabIndex, nextExerciseIndex = 0) {
    setLabIndex(nextLabIndex)
    setExerciseIndex(nextExerciseIndex)
    setActiveIslandTab('overview')
    navigate('island')
    window.scrollTo({ top: 0 })
  }

  function openRelatedLab(target) {
    setLabIndex(target.labIndex)
    setExerciseIndex(target.exerciseIndex)
    setActiveIslandTab('lab')
    setView('island')
    window.scrollTo({ top: 0 })
  }

  function completeLabChallenge(id) {
    setProgressState((current) => completeLab(current, id))
  }

  function completeFinalChallenge() {
    setProgressState((current) => completeFinal(current))
  }

  function recordQuizAnswer(questionId, islandId) {
    setProgressState((current) => recordCorrectQuizAnswer(current, questionId, islandId))
  }

  const goNextLab = createNextMissionHandler({
    labIndex,
    labCount: labs.length,
    bossUnlocked,
    openLab: openIsland,
    navigate,
  })

  const labContent = (
    <LabPage
      labIndex={labIndex}
      exerciseIndex={exerciseIndex}
      completed={completed}
      selectExercise={setExerciseIndex}
      completeChallenge={completeLabChallenge}
      goBack={() => setActiveIslandTab('overview')}
      goNextLab={goNextLab}
      onOpenGlossary={openGlossary}
    />
  )

  return (
    <GameShell
      view={guardedView}
      setView={navigate}
      progress={progress}
      bossUnlocked={bossUnlocked}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {guardedView === 'map' && <Dashboard progress={progress} openIsland={openIsland} openProject={() => navigate('project')} />}
      {guardedView === 'island' && (
        <IslandLearningPage
          island={labs[labIndex]}
          activeTab={activeIslandTab}
          onTabChange={setActiveIslandTab}
          progress={progress}
          apiStatus={apiStatus}
          onQuizCorrect={recordQuizAnswer}
          onBack={() => navigate('map')}
          labContent={labContent}
        />
      )}
      {guardedView === 'project' && <ProjectPage completed={completed} completeChallenge={completeFinalChallenge} goBack={() => navigate('map')} />}
      {guardedView === 'glossary' && <GlossaryPage
        exerciseIndex={glossaryExerciseIndex}
        goBack={() => navigate(glossaryTerm ? 'island' : 'map')}
        onOpenRelatedLab={openRelatedLab}
        onSelectTerm={setGlossaryTerm}
        selectedTerm={glossaryTerm}
      />}
    </GameShell>
  )
}
