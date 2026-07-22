import { useCallback, useEffect, useRef, useState } from 'react'
import { getDefaultExpandedStepIds, toggleExpandedStepIds } from '../../guide-modal'
import GuideModal from './GuideModal'

export function GuideLauncherView({ challenge, guide, open, expandedStepIds, onOpen, onClose, onToggleStep, launcherRef }) {
  return (
    <>
      <button
        ref={launcherRef}
        className="guide-launcher pixel-button"
        type="button"
        aria-label="เปิดคู่มือภารกิจ"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={onOpen}
      >
        <span aria-hidden="true">🧭</span>
        <strong>GUIDE</strong>
      </button>
      {open && (
        <GuideModal
          challenge={challenge}
          guide={guide}
          expandedStepIds={expandedStepIds}
          onToggleStep={onToggleStep}
          onClose={onClose}
        />
      )}
    </>
  )
}

export default function GuideLauncher({ challenge, guide }) {
  const [open, setOpen] = useState(false)
  const [expandedStepIds, setExpandedStepIds] = useState(() => getDefaultExpandedStepIds(guide))
  const launcherRef = useRef(null)

  useEffect(() => {
    setExpandedStepIds(getDefaultExpandedStepIds(guide))
  }, [challenge.id, guide])

  const handleClose = useCallback(() => {
    setOpen(false)
    const schedule = globalThis.requestAnimationFrame ?? ((callback) => globalThis.setTimeout(callback, 0))
    schedule(() => launcherRef.current?.focus())
  }, [])

  function handleToggleStep(stepId) {
    setExpandedStepIds((current) => toggleExpandedStepIds(current, stepId))
  }

  return (
    <GuideLauncherView
      challenge={challenge}
      guide={guide}
      open={open}
      expandedStepIds={expandedStepIds}
      onOpen={() => setOpen(true)}
      onClose={handleClose}
      onToggleStep={handleToggleStep}
      launcherRef={launcherRef}
    />
  )
}
