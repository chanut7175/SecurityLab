import { UI_COPY } from '../../ui-copy'
import JavaScriptCodeEditor from './JavaScriptCodeEditor'

export default function CodeBattleConsole({
  code,
  lineCount,
  running,
  project,
  expanded,
  onCodeChange,
  onToggleExpanded,
  onRun,
  onReset,
  jumpToEditablePoint,
}) {
  return (
    <section className="code-battle-console" aria-label="พื้นที่เขียนโค้ด">
      <header>
        <strong>
          {project ? 'CODE BATTLE · solution.js' : 'VULNERABLE STARTER · แก้เฉพาะ TODO'}
        </strong>
        <span>{lineCount} บรรทัด · JavaScript</span>
        <button
          className="editor-expand-button"
          type="button"
          aria-pressed={expanded}
          onClick={onToggleExpanded}
        >
          {expanded ? '▣ กลับ Side-by-side' : '⛶ ขยาย Editor'}
        </button>
      </header>
      <div className="editor-area">
        <JavaScriptCodeEditor value={code} onChange={onCodeChange} jumpToEditablePoint={jumpToEditablePoint} />
      </div>
      <footer>
        <button className="run-button pixel-button" type="button" onClick={onRun} disabled={running}>
          ⚡ {running ? UI_COPY.runningMission : UI_COPY.runMission}
        </button>
        <button className="tool-button pixel-button" type="button" onClick={onReset}>
          ↻ {UI_COPY.reset}
        </button>
        <span className="runner-boundary">
          Pure JS · No DOM · {project ? '2s' : '1.5s'} timeout
        </span>
      </footer>
    </section>
  )
}