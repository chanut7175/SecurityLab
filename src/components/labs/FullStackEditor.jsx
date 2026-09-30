import { useEffect, useState } from 'react'
import JavaScriptCodeEditor from '../game/JavaScriptCodeEditor'

const LABELS = { frontend: 'Frontend', backend: 'Backend' }

export default function FullStackEditor({
  exercise,
  sources,
  activeLayer,
  onLayerChange,
  onSourceChange,
  onRun,
  onResetCode,
  running = false,
}) {
  const [expanded, setExpanded] = useState(false)
  const file = exercise.files[activeLayer]

  useEffect(() => {
    if (!expanded) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function closeOnEscape(event) {
      if (event.key === 'Escape') setExpanded(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [expanded])

  return (
    <section
      className={`full-stack-editor pixel-frame${expanded ? ' full-stack-editor--expanded' : ''}`}
      aria-labelledby="full-stack-editor-title"
    >
      <header>
        <div>
          <span>FULL-STACK EDITOR</span>
          <h2 id="full-stack-editor-title">
            ดูการเชื่อมต่อ Frontend และ Backend
          </h2>
          <strong>{file.editable ? 'แก้โค้ดฝั่งนี้' : 'อ่านอย่างเดียว'}</strong>
        </div>
        <div className="full-stack-editor__commands">
          <button
            className="pixel-button lab-button--run"
            type="button"
            onClick={onRun}
            disabled={running}
          >
            {running ? 'กำลังรันภารกิจ…' : '⚡ รันภารกิจ'}
          </button>
          <button
            className="pixel-button lab-button--neutral"
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? '▣ กลับหน้าปกติ' : '⛶ ขยาย Editor'}
          </button>
        </div>
      </header>
      <div
        className="full-stack-editor__tabs"
        role="tablist"
        aria-label="เลือกไฟล์โค้ด"
      >
        {['frontend', 'backend'].map((layer) => (
          <button
            className="pixel-button"
            key={layer}
            type="button"
            role="tab"
            aria-selected={activeLayer === layer}
            tabIndex={activeLayer === layer ? 0 : -1}
            onClick={() => onLayerChange(layer)}
          >
            <span>{LABELS[layer]}</span>
            <small>
              {exercise.files[layer].editable ? 'แก้ได้' : 'อ่านอย่างเดียว'}
            </small>
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        aria-label={`${LABELS[activeLayer]} ${
          file.editable ? 'แก้ได้' : 'อ่านอย่างเดียว'
        }`}
      >
        <JavaScriptCodeEditor
          value={sources[activeLayer]}
          onChange={(source) => {
            if (file.editable) onSourceChange(activeLayer, source)
          }}
          readOnly={!file.editable}
          ariaLabel={`${LABELS[activeLayer]} JavaScript ${
            file.editable ? 'editable' : 'read only'
          }`}
        />
      </div>
      <div className="full-stack-editor__reset">
        <button
          className="pixel-button lab-button--neutral"
          type="button"
          onClick={onResetCode}
        >
          รีเซ็ตโค้ด
        </button>
      </div>
    </section>
  )
}
