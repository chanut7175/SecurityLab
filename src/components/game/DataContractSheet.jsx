import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { lockDialogEnvironment, restoreDialogFocus, trapDialogFocus } from '../../dialog-focus'
import { ContractDetails } from './DataContractPanel'

export function DataContractSheetView({ challengeId, model, onClose, dialogRef, closeButtonRef }) {
  const headingId = `data-contract-sheet-${challengeId}-heading`

  return (
    <div className="contract-sheet-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="contract-sheet" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={headingId}>
        <header>
          <div><span>Available Data</span><h2 id={headingId}>Data Contract</h2><code>{model.signature}</code></div>
          <button ref={closeButtonRef} className="contract-sheet-close pixel-button" type="button" aria-label="ปิด Data Contract" onClick={onClose}>×</button>
        </header>
        <div className="contract-sheet-body">
          <ContractDetails model={model} />
        </div>
      </section>
    </div>
  )
}

export default function DataContractSheet({ challengeId, model, triggerRef, onClose }) {
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    const restoreEnvironment = lockDialogEnvironment(document)
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
      else trapDialogFocus(event, dialogRef.current)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      restoreEnvironment()
      restoreDialogFocus(triggerRef)
    }
  }, [challengeId, onClose, triggerRef])

  return createPortal(
    <DataContractSheetView
      challengeId={challengeId}
      model={model}
      onClose={onClose}
      dialogRef={dialogRef}
      closeButtonRef={closeButtonRef}
    />,
    document.body,
  )
}
