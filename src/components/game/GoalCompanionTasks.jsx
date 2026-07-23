function showsRelevantData(guidanceLevel) {
  return guidanceLevel === 'guided' || guidanceLevel === 'supported'
}

export default function GoalCompanionTasks({ challengeId = 'current', tasks = [] }) {
  if (!Array.isArray(tasks) || tasks.length === 0) return null

  const headingId = `goal-companion-tasks-${challengeId}`

  return (
    <section className="goal-companion-tasks" aria-labelledby={headingId}>
      <h3 id={headingId}>สิ่งที่ต้องทำ</h3>
      <ol className="goal-companion-task-list">
        {tasks.map((task) => (
          <li className={`goal-companion-task goal-companion-task--${task.guidanceLevel}`} key={task.id}>
            <strong className="goal-companion-task-number">TODO {task.number}</strong>
            <p className="goal-companion-task-role">{task.securityRole}</p>
            {showsRelevantData(task.guidanceLevel) && task.requiredPaths.length > 0 && (
              <p className="goal-companion-task-paths">
                <span>ข้อมูลที่เกี่ยวข้อง:</span>
                {task.requiredPaths.map((path) => <code key={path}>{path}</code>)}
              </p>
            )}
            {task.unsafeCode && (
              <div className="goal-companion-unsafe-example">
                <span>⚠ ตัวอย่างที่ยังไม่ปลอดภัย</span>
                <pre><code>{task.unsafeCode}</code></pre>
              </div>
            )}
            {task.prompt && <p className="goal-companion-task-prompt">{task.prompt}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}
