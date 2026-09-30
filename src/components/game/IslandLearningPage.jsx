import IslandHub from './IslandHub'
import QuizPanel from './QuizPanel'
import TheoryPanel from './TheoryPanel'

function OverviewPanel({ island, labDone, labTotal, quizScore, onTabChange }) {
  return (
    <div className="overview-panel">
      <header className="learning-panel-heading">
        <span>START HERE · เริ่มจากภาพรวม</span>
        <h2>เป้าหมายของเกาะนี้</h2>
        <p>{island.overview}</p>
      </header>
      <div className="overview-panel__topics">
        <article>
          <span>สิ่งที่จะเข้าใจ</span>
          <h3>{island.theory.summary}</h3>
          <div className="mission-skills">{island.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
        </article>
        <article>
          <span>เส้นทางแนะนำ</span>
          <ol>
            <li>อ่าน Theory เท่าที่ต้องการ</li>
            <li>ลอง Quiz เพื่อทบทวนแนวคิด</li>
            <li>ลงมือแก้ Server หรือ Browser function ใน Lab</li>
          </ol>
        </article>
      </div>
      <div className="overview-panel__actions">
        <button className="pixel-button" type="button" onClick={() => onTabChange('theory')}>อ่าน Theory <small>ไม่บังคับ</small></button>
        <button className="pixel-button" type="button" onClick={() => onTabChange('quiz')}>ทำ Quiz <small>{quizScore}/5</small></button>
        <button className="pixel-button" type="button" onClick={() => onTabChange('lab')}>เข้า Lab <small>{labDone}/{labTotal}</small></button>
      </div>
    </div>
  )
}

export default function IslandLearningPage({
  island,
  activeTab,
  onTabChange,
  progress,
  apiStatus,
  onQuizCorrect,
  onBack,
  labContent,
}) {
  const labDone = island.exercises.filter((exercise) => progress.completed.has(exercise.id)).length
  const labTotal = island.exercises.length
  const quizScore = progress.quizBestScores[island.id] ?? 0

  return (
    <IslandHub
      island={island}
      activeTab={activeTab}
      onTabChange={onTabChange}
      labDone={labDone}
      labTotal={labTotal}
      quizScore={quizScore}
      apiStatus={apiStatus.message}
      onBack={onBack}
    >
      {activeTab === 'overview' && <OverviewPanel island={island} labDone={labDone} labTotal={labTotal} quizScore={quizScore} onTabChange={onTabChange} />}
      {activeTab === 'theory' && <TheoryPanel island={island} />}
      {activeTab === 'quiz' && (
        <QuizPanel
          island={island}
          correctQuestionIds={progress.correctQuizQuestionSet}
          bestScore={quizScore}
          onCorrect={onQuizCorrect}
        />
      )}
      {activeTab === 'lab' && labContent}
    </IslandHub>
  )
}
