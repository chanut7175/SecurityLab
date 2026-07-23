import { lockDialogEnvironment, trapDialogFocus } from './dialog-focus.js'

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
  return lockDialogEnvironment(documentLike)
}

export function trapGuideFocus(event, dialog) {
  return trapDialogFocus(event, dialog)
}
