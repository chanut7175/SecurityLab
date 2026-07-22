import { UI_COPY } from '../../ui-copy'

export default function CodeBattleConsole({ code, lineCount, running, project, onCodeChange, onKeyDown, onRun, onReset }) {
  return (
    <section className="code-battle-console" aria-label="พื้นที่เขียนโค้ด">
      <header><strong>
        {project ? 'CODE BATTLE · solution.js' : 'VULNERABLE STARTER · แก้เฉพาะ TODO'}
      </strong><span>{lineCount} บรรทัด · JavaScript</span></header>
      <div className="editor-area"><div className="line-numbers" aria-hidden="true">{Array.from({ length: lineCount }, (_, index) => <span key={index}>{index + 1}</span>)}</div><textarea aria-label="JavaScript code" value={code} onChange={onCodeChange} onKeyDown={onKeyDown} spellCheck="false" autoCapitalize="off" autoCorrect="off" /></div>
      <footer><button className="run-button pixel-button" type="button" onClick={onRun} disabled={running}>⚡ {running ? UI_COPY.runningMission : UI_COPY.runMission}</button><button className="tool-button pixel-button" type="button" onClick={onReset}>↻ {UI_COPY.reset}</button><span className="runner-boundary">Pure JS · No DOM · {project ? '2s' : '1.5s'} timeout</span></footer>
    </section>
  )
}
