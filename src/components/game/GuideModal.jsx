import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { isCompleteGuide, lockGuideEnvironment, trapGuideFocus } from '../../guide-modal'

export function GuideAccordionItem({ challengeId, item, index, expanded, onToggle }) {
  const stepId = `guide-step-${index}`
  const triggerId = `guide-${challengeId}-${stepId}-trigger`
  const panelId = `guide-${challengeId}-${stepId}-panel`

  return (
    <li className={'guide-accordion-item ' + (expanded ? 'is-expanded' : '')}>
      <button
        className="guide-accordion-trigger"
        id={triggerId}
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => onToggle(stepId)}
      >
        <span className="guide-accordion-number" aria-hidden="true">{index + 1}</span>
        <span className="guide-accordion-title">{item.title}</span>
        <code className="guide-accordion-preview">{item.syntax}</code>
        <span className="guide-accordion-indicator" aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      {expanded && (
        <div className="guide-accordion-panel" id={panelId} role="region" aria-labelledby={triggerId}>
          <div className="guide-accordion-copy">
            <p>{item.instruction}</p>
            <div className="guide-reason"><strong>ทำไมต้องทำ</strong><p>{item.why}</p></div>
            <div className="guide-checkpoint"><strong>เช็กตัวเอง</strong><p>{item.checkpoint}</p></div>
          </div>
          <pre className="guide-modal-syntax"><code>{item.syntax}</code></pre>
        </div>
      )}
    </li>
  )
}

export function GuideModalView({ challenge, guide, expandedStepIds, onToggleStep, onClose, dialogRef, closeButtonRef }) {
  const headingId = `guide-modal-${challenge.id}-heading`
  const complete = isCompleteGuide(guide)

  return (
    <div className="guide-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="guide-modal" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={headingId}>
        <header className="guide-modal-header">
          <div>
            <span>{complete && guide.mode === 'walkthrough' ? 'ดูตัวอย่างไปทีละบรรทัด' : 'คู่มือภารกิจ'}</span>
            <h2 id={headingId}>{challenge.title}</h2>
            {complete && <small>{guide.steps.length} ขั้น</small>}
          </div>
          <button ref={closeButtonRef} className="guide-modal-close pixel-button" type="button" aria-label="ปิดคู่มือภารกิจ" onClick={onClose}>×</button>
        </header>
        <div className="guide-modal-body">
          {!complete ? (
            <div className="guide-warning" role="alert">
              <span aria-hidden="true">🧭</span>
              <div><strong>ไกด์ของข้อนี้ยังไม่สมบูรณ์</strong><p>คุณยังใช้ Editor, Test Results, Hint และเฉลยได้ตามปกติ</p></div>
            </div>
          ) : (
            <>
              <section className="guide-modal-before-code" aria-labelledby={`${headingId}-before`}>
                <h3 id={`${headingId}-before`}>เตรียมตัวก่อนเริ่ม</h3>
                <dl>
                  <div><dt>📥 Input ที่ได้รับ</dt><dd>{guide.beforeYouCode.input}</dd></div>
                  <div><dt>📤 Output ที่ต้องคืน</dt><dd>{guide.beforeYouCode.output}</dd></div>
                  <div><dt>🧪 ตัวอย่าง</dt><dd><code>{guide.beforeYouCode.example}</code></dd></div>
                </dl>
              </section>
              <section className="guide-modal-path" aria-labelledby={`${headingId}-path`}>
                <h3 id={`${headingId}-path`}>เส้นทางภารกิจ</h3>
                <ol>
                  {guide.steps.map((item, index) => (
                    <GuideAccordionItem
                      key={`${challenge.id}-${item.title}`}
                      challengeId={challenge.id}
                      item={item}
                      index={index}
                      expanded={expandedStepIds.has(`guide-step-${index}`)}
                      onToggle={onToggleStep}
                    />
                  ))}
                </ol>
              </section>
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default function GuideModal({ onClose, ...viewProps }) {
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    const restoreEnvironment = lockGuideEnvironment(document)
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
      else trapGuideFocus(event, dialogRef.current)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      return restoreEnvironment()
    }
  }, [onClose])

  return createPortal(
    <GuideModalView {...viewProps} onClose={onClose} dialogRef={dialogRef} closeButtonRef={closeButtonRef} />,
    document.body,
  )
}
