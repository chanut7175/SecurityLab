const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  '[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export function lockDialogEnvironment(documentLike, backgroundSelector = '.game-shell') {
  const body = documentLike?.body
  const background = documentLike?.querySelector?.(backgroundSelector)
  const previousOverflow = body?.style?.overflow ?? ''
  const previousInert = Boolean(background?.inert)

  if (body?.style) body.style.overflow = 'hidden'
  if (background) background.inert = true

  return function restoreDialogEnvironment() {
    if (body?.style) body.style.overflow = previousOverflow
    if (background) background.inert = previousInert
  }
}

export function trapDialogFocus(event, dialog) {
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

export function restoreDialogFocus(triggerRef) {
  const trigger = triggerRef?.current
  if (trigger?.isConnected) trigger.focus()
}
