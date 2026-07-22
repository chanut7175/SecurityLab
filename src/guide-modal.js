const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  '[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export function isCompleteGuide(guide) {
  return Boolean(guide?.beforeYouCode && Array.isArray(guide.steps) && guide.steps.length)
}

export function getDefaultExpandedStepIds(guide) {
  return new Set(isCompleteGuide(guide) ? ['guide-step-0'] : [])
}

export function toggleExpandedStepIds(current, stepId) {
  const next = new Set(current)
  if (next.has(stepId)) next.delete(stepId)
  else next.add(stepId)
  return next
}

export function lockGuideEnvironment(documentLike) {
  const body = documentLike?.body
  const shell = documentLike?.querySelector?.('.game-shell')
  const previousOverflow = body?.style?.overflow ?? ''
  const previousInert = Boolean(shell?.inert)

  if (body?.style) body.style.overflow = 'hidden'
  if (shell) shell.inert = true

  return function restoreGuideEnvironment() {
    if (body?.style) body.style.overflow = previousOverflow
    if (shell) shell.inert = previousInert
  }
}

export function trapGuideFocus(event, dialog) {
  if (event.key !== 'Tab') return false
  const focusable = Array.from(dialog?.querySelectorAll?.(FOCUSABLE_SELECTOR) ?? [])
  if (!focusable.length) return false

  const first = focusable[0]
  const last = focusable.at(-1)
  const active = dialog.ownerDocument?.activeElement
  const shouldWrapBackward = event.shiftKey && active === first
  const shouldWrapForward = !event.shiftKey && active === last

  if (!shouldWrapBackward && !shouldWrapForward) return false
  event.preventDefault()
  ;(shouldWrapBackward ? last : first).focus()
  return true
}
