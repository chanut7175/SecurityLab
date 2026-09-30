import { useState } from 'react'
import ava from '../../imgs/ava.png'
import avaHover from '../../imgs/avahover.png'
import {
  applyGoalCompanionCollapsed,
  readGoalCompanionCollapsed,
} from '../../goal-companion'
import { buildGoalCompanionTasks } from '../../goal-companion-tasks'
import GoalCompanionTasks from './GoalCompanionTasks'
import { getCoachStep, getInitialCoachStepId } from '../../mission-coach'

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function AvatarArtwork({ className = '' }) {
  const classes = ['goal-companion-avatar-artwork', className].filter(Boolean).join(' ')

  return (
    <span className={classes} aria-hidden="true">
      <img className="goal-companion-avatar-image goal-companion-avatar-image--rest" src={ava} alt="" />
      <img className="goal-companion-avatar-image goal-companion-avatar-image--hover" src={avaHover} alt="" />
    </span>
  )
}

export function GoalCompanionView({ challenge = {}, collapsed, onClose, onOpen, activeStepId, onStepChange, onJumpToEditablePoint, onOpenGuide }) {
  const title = cleanText(challenge.title)
  const scenario = cleanText(challenge.scenario)
  const objective = cleanText(challenge.objective)
  const concept = cleanText(challenge.concept)
  const rules = Array.isArray(challenge.rules)
    ? challenge.rules.map(cleanText).filter(Boolean)
    : []
  const id = challenge.id ?? 'current'
  const headingId = title ? `goal-companion-title-${id}` : undefined
  const scenarioHeadingId = scenario ? `goal-companion-scenario-${id}` : undefined
  const objectiveHeadingId = objective ? `goal-companion-objective-${id}` : undefined
  const rulesHeadingId = rules.length > 0 ? `goal-companion-rules-${id}` : undefined
  const conceptHeadingId = concept ? `goal-companion-concept-${id}` : undefined
  const tasks = buildGoalCompanionTasks(challenge)

  if (collapsed) {
    return (
      <aside className="goal-companion goal-companion--collapsed">
        <button className="goal-companion-avatar-button" type="button" onClick={onOpen} aria-label="เปิดผู้ช่วยเป้าหมาย">
          <AvatarArtwork />
        </button>
      </aside>
    )
  }

  return (
    <aside className="goal-companion">
      <AvatarArtwork className="goal-companion-avatar" />
      <div
        className="goal-companion-bubble"
        role="note"
        aria-labelledby={headingId}
        aria-label={headingId ? undefined : 'ผู้ช่วยเป้าหมายปัจจุบัน'}
      >
        <div className="goal-companion-bubble-body">
          <header className="goal-companion-bubble-header">
            <span>ภารกิจปัจจุบัน</span>
            <button type="button" onClick={onClose} aria-label="ปิดผู้ช่วยเป้าหมาย">×</button>
          </header>
          {title && <h2 id={headingId}>{title}</h2>}
          {scenario && (
            <section aria-labelledby={scenarioHeadingId}>
              <h3 id={scenarioHeadingId}>สถานการณ์</h3><p>{scenario}</p>
            </section>
          )}
          {objective && (
            <section aria-labelledby={objectiveHeadingId}>
              <h3 id={objectiveHeadingId}>เป้าหมาย</h3><p>{objective}</p>
            </section>
          )}
          {rules.length > 0 && (
            <section aria-labelledby={rulesHeadingId}>
              <h3 id={rulesHeadingId}>เงื่อนไขที่ต้องผ่าน</h3>
              <ul className="goal-companion-rules">
                {rules.map((rule) => <li key={rule}>{rule}</li>)}
              </ul>
            </section>
          )}
          {(() => {
            const coach = getCoachStep(challenge, activeStepId ?? getInitialCoachStepId(challenge))
            if (!coach) return null
            const { step, index, total, editablePoint } = coach
            return <section className="mission-coach" aria-label="Mission Coach">
              <h3>Mission Coach</h3><p>ขั้น {index + 1} จาก {total}{editablePoint ? ` · TODO ${index + 1}` : ''}</p>
              <p><strong>ทำตอนนี้:</strong> {step.instruction}</p><p><strong>ใช้โค้ดนี้:</strong> <code>{step.syntax}</code></p>
              <p><strong>มันทำงานอย่างไร:</strong> {step.syntaxMeaning}</p><p><strong>ทำไมต้องใช้:</strong> {step.why}</p><p><strong>Checkpoint:</strong> {step.checkpoint}</p>
              <div className="mission-coach-actions">
                <button type="button" disabled={index === 0} onClick={() => onStepChange?.(challenge.guide.steps[index - 1].id)}>ก่อนหน้า</button>
                {editablePoint && <button type="button" onClick={() => onJumpToEditablePoint?.(editablePoint)}>พาไป TODO {index + 1}</button>}
                <button type="button" disabled={index === total - 1} onClick={() => onStepChange?.(challenge.guide.steps[index + 1].id)}>ถัดไป</button>
                <button type="button" onClick={() => onOpenGuide?.(step.id)}>ดู GUIDE เต็ม</button>
              </div>
            </section>
          })()}
          <GoalCompanionTasks challengeId={challenge.id} tasks={tasks} />
          {concept && (
            <section aria-labelledby={conceptHeadingId}>
              <h3 id={conceptHeadingId}>แนวคิด Security</h3><p>{concept}</p>
            </section>
          )}
        </div>
      </div>
    </aside>
  )
}

export default function GoalCompanion({ challenge, storage, activeStepId, onStepChange, onJumpToEditablePoint, onOpenGuide }) {
  const [collapsed, setCollapsed] = useState(() => readGoalCompanionCollapsed(storage))

  function updateCollapsed(nextCollapsed) {
    applyGoalCompanionCollapsed(nextCollapsed, setCollapsed, storage)
  }

  return (
    <GoalCompanionView
      challenge={challenge}
      collapsed={collapsed}
      onClose={() => updateCollapsed(true)}
      onOpen={() => updateCollapsed(false)}
      activeStepId={activeStepId}
      onStepChange={onStepChange}
      onJumpToEditablePoint={onJumpToEditablePoint}
      onOpenGuide={onOpenGuide}
    />
  )
}
