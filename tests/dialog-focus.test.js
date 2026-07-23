import test from 'node:test'
import assert from 'node:assert/strict'
import {
  lockDialogEnvironment,
  restoreDialogFocus,
  trapDialogFocus,
} from '../src/dialog-focus.js'

test('locks body scrolling and background interaction then restores exact values', () => {
  const shell = { inert: false }
  const documentLike = {
    body: { style: { overflow: 'auto' } },
    querySelector(selector) {
      assert.equal(selector, '.game-shell')
      return shell
    },
  }

  const restore = lockDialogEnvironment(documentLike)
  assert.equal(documentLike.body.style.overflow, 'hidden')
  assert.equal(shell.inert, true)
  restore()
  assert.equal(documentLike.body.style.overflow, 'auto')
  assert.equal(shell.inert, false)
})

test('wraps Tab and Shift+Tab inside a dialog', () => {
  const focused = []
  const first = { focus: () => focused.push('first') }
  const last = { focus: () => focused.push('last') }
  const dialog = {
    ownerDocument: { activeElement: last },
    querySelectorAll: () => [first, last],
  }
  let prevented = 0

  assert.equal(trapDialogFocus({ key: 'Tab', shiftKey: false, preventDefault: () => { prevented += 1 } }, dialog), true)
  dialog.ownerDocument.activeElement = first
  assert.equal(trapDialogFocus({ key: 'Tab', shiftKey: true, preventDefault: () => { prevented += 1 } }, dialog), true)
  assert.deepEqual(focused, ['first', 'last'])
  assert.equal(prevented, 2)
})

test('restores focus only when the original trigger still exists', () => {
  let focusCount = 0
  restoreDialogFocus({ current: { isConnected: true, focus: () => { focusCount += 1 } } })
  restoreDialogFocus({ current: { isConnected: false, focus: () => { focusCount += 1 } } })
  restoreDialogFocus({ current: null })

  assert.equal(focusCount, 1)
})
