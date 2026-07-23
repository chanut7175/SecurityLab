import { useState } from 'react'
import ava from '../../imgs/ava.png'
import avaHover from '../../imgs/avahover.png'
import {
  applyGoalCompanionCollapsed,
  readGoalCompanionCollapsed,
} from '../../goal-companion'
import { buildGoalCompanionTasks } from '../../goal-companion-tasks'
import GoalCompanionTasks from './GoalCompanionTasks'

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

export function GoalCompanionView({ challenge = {}, collapsed, onClose, onOpen }) {
  const title = cleanText(challenge.title)
  const objective = cleanText(challenge.objective)
  const concept = cleanText(challenge.concept)
  const headingId = title ? `goal-companion-title-${challenge.id ?? 'current'}` : undefined
  const objectiveHeadingId = objective ? `goal-companion-objective-${challenge.id ?? 'current'}` : undefined
  const conceptHeadingId = concept ? `goal-companion-concept-${challenge.id ?? 'current'}` : undefined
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
          {objective && (
            <section aria-labelledby={objectiveHeadingId}>
              <h3 id={objectiveHeadingId}>เป้าหมาย</h3><p>{objective}</p>
            </section>
          )}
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

export default function GoalCompanion({ challenge, storage }) {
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
    />
  )
}
