import { useState } from 'react'
import { shouldAwardQuizAnswer } from '../../quiz.js'

export function QuizPanelView({
  island,
  questionIndex,
  selectedChoiceId,
  checked,
  bestScore,
  message,
  alreadyCorrect = false,
  onSelect,
  onCheck,
  onRetry,
  onNavigate,
}) {
  const question = island.quiz[questionIndex]
  const selectedChoice = question.choices.find((choice) => choice.id === selectedChoiceId)
  const isCorrect = checked && selectedChoiceId === question.correctChoiceId
  const passed = bestScore >= 4

  return (
    <div className="quiz-panel">
      <header className="learning-panel-heading quiz-panel__heading">
        <span>KNOWLEDGE CHECK · ข้อละ 10 XP ครั้งแรก</span>
        <h2>Quiz: {island.title}</h2>
        <p>ตอบถูกอย่างน้อย 4/5 ถือว่าผ่าน แต่ Quiz ไม่ล็อก Lab และลองใหม่ได้เสมอ</p>
      </header>

      <div className="quiz-progress" aria-label={`คะแนนดีที่สุด ${bestScore} จาก 5`}>
        <div><strong>{bestScore}/5</strong><span>คะแนนดีที่สุด</span></div>
        <div className="quiz-progress__track"><span style={{ width: `${(bestScore / 5) * 100}%` }} /></div>
        <strong className={passed ? 'quiz-status quiz-status--passed' : 'quiz-status'}>
          {passed ? 'ผ่าน Quiz แล้ว' : 'เป้าหมาย 4/5'}
        </strong>
      </div>

      <article className="quiz-question" aria-labelledby={`question-${question.id}`}>
        <div className="quiz-question__counter">QUESTION {questionIndex + 1} / {island.quiz.length}</div>
        <h3 id={`question-${question.id}`}>{question.prompt}</h3>
        <fieldset>
          <legend className="sr-only">เลือกคำตอบหนึ่งข้อ</legend>
          {question.choices.map((choice, index) => {
            const choiceChecked = selectedChoiceId === choice.id
            const choiceState = checked && choiceChecked
              ? (choice.id === question.correctChoiceId ? 'correct' : 'incorrect')
              : ''
            return (
              <label key={choice.id} className={`quiz-choice${choiceState ? ` quiz-choice--${choiceState}` : ''}`}>
                <input
                  type="radio"
                  name={`quiz-${question.id}`}
                  value={choice.id}
                  checked={choiceChecked}
                  onChange={() => onSelect(choice.id)}
                />
                <span aria-hidden="true">{String.fromCharCode(65 + index)}</span>
                <strong>{choice.text}</strong>
              </label>
            )
          })}
        </fieldset>

        <div className="quiz-actions">
          <button className="pixel-button" type="button" onClick={onCheck}>ตรวจคำตอบ</button>
          {checked && !isCorrect && <button className="pixel-button pixel-button--ghost" type="button" onClick={onRetry}>ลองข้อนี้ใหม่</button>}
        </div>

        {message && <p className="quiz-message" role="status">{message}</p>}
        {alreadyCorrect && <p className="quiz-earned" role="status">✓ ได้รับ 10 XP แล้ว</p>}
        {checked && selectedChoice && (
          <section className={`quiz-feedback quiz-feedback--${isCorrect ? 'correct' : 'incorrect'}`} role="status">
            <strong>{isCorrect ? '✓ ถูกต้อง' : '✕ ยังไม่ถูก'}</strong>
            <p>{selectedChoice.feedback}</p>
            {isCorrect && <small>{question.explanation}</small>}
          </section>
        )}
      </article>

      <nav className="quiz-pagination" aria-label="เปลี่ยนข้อ Quiz">
        <button type="button" onClick={() => onNavigate(questionIndex - 1)} disabled={questionIndex === 0}>← ข้อก่อนหน้า</button>
        <div>{island.quiz.map((item, index) => <span key={item.id} className={index === questionIndex ? 'active' : ''}>{index + 1}</span>)}</div>
        <button type="button" onClick={() => onNavigate(questionIndex + 1)} disabled={questionIndex === island.quiz.length - 1}>ข้อถัดไป →</button>
      </nav>
    </div>
  )
}

export default function QuizPanel({ island, correctQuestionIds = [], bestScore = 0, onCorrect }) {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedChoiceId, setSelectedChoiceId] = useState('')
  const [checked, setChecked] = useState(false)
  const [message, setMessage] = useState('')

  function checkAnswer() {
    if (!selectedChoiceId) {
      setMessage('เลือกคำตอบก่อน แล้วค่อยกดตรวจคำตอบ')
      return
    }
    const question = island.quiz[questionIndex]
    setChecked(true)
    setMessage('')
    if (shouldAwardQuizAnswer(question, selectedChoiceId, correctQuestionIds)) {
      onCorrect?.(question.id, island.id)
    }
  }

  function selectChoice(choiceId) {
    if (checked) return
    setSelectedChoiceId(choiceId)
    setMessage('')
  }

  function resetAnswer() {
    setSelectedChoiceId('')
    setChecked(false)
    setMessage('')
  }

  function navigate(nextIndex) {
    if (nextIndex < 0 || nextIndex >= island.quiz.length) return
    setQuestionIndex(nextIndex)
    resetAnswer()
  }

  return (
    <QuizPanelView
      island={island}
      questionIndex={questionIndex}
      selectedChoiceId={selectedChoiceId}
      checked={checked}
      bestScore={bestScore}
      message={message}
      alreadyCorrect={correctQuestionIds instanceof Set ? correctQuestionIds.has(island.quiz[questionIndex].id) : correctQuestionIds.includes(island.quiz[questionIndex].id)}
      onSelect={selectChoice}
      onCheck={checkAnswer}
      onRetry={resetAnswer}
      onNavigate={navigate}
    />
  )
}
