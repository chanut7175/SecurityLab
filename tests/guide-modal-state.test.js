import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getDefaultExpandedStepIds,
  isCompleteGuide,
  lockGuideEnvironment,
  toggleExpandedStepIds,
  trapGuideFocus,
} from '../src/guide-modal.js'

const guide = {
  beforeYouCode: { input: 'in', output: 'out', example: 'example' },
  steps: [{ title: 'First' }, { title: 'Second' }],
}

test('validates complete guide data and defaults only the first step open', () => {
  assert.equal(isCompleteGuide(guide), true)
  assert.equal(isCompleteGuide({ steps: [] }), false)
  assert.deepEqual([...getDefaultExpandedStepIds(guide)], ['guide-step-0'])
  assert.deepEqual([...getDefaultExpandedStepIds(undefined)], [])
})

test('toggles step IDs without mutating the previous Set', () => {
  const initial = new Set(['guide-step-0'])
  const expanded = toggleExpandedStepIds(initial, 'guide-step-1')
  const collapsed = toggleExpandedStepIds(expanded, 'guide-step-0')

  assert.deepEqual([...initial], ['guide-step-0'])
  assert.deepEqual([...expanded], ['guide-step-0', 'guide-step-1'])
  assert.deepEqual([...collapsed], ['guide-step-1'])
})

test('locks body scrolling and background interaction then restores exact values', () => {
  const shell = { inert: false }
  const documentLike = {
    body: { style: { overflow: 'auto' } },
    querySelector(selector) {
      assert.equal(selector, '.game-shell')
      return shell
    },
  }

  const restore = lockGuideEnvironment(documentLike)
  assert.equal(documentLike.body.style.overflow, 'hidden')
  assert.equal(shell.inert, true)
  restore()
  assert.equal(documentLike.body.style.overflow, 'auto')
  assert.equal(shell.inert, false)
})

test('wraps Tab and Shift+Tab inside the dialog', () => {
  const focused = []
  const first = { focus: () => focused.push('first') }
  const middle = { focus: () => focused.push('middle') }
  const last = { focus: () => focused.push('last') }
  const dialog = {
    ownerDocument: { activeElement: last },
    querySelectorAll: () => [first, middle, last],
  }
  let prevented = 0

  assert.equal(trapGuideFocus({ key: 'Tab', shiftKey: false, preventDefault: () => { prevented += 1 } }, dialog), true)
  dialog.ownerDocument.activeElement = first
  assert.equal(trapGuideFocus({ key: 'Tab', shiftKey: true, preventDefault: () => { prevented += 1 } }, dialog), true)
  assert.deepEqual(focused, ['first', 'last'])
  assert.equal(prevented, 2)
  assert.equal(trapGuideFocus({ key: 'Escape' }, dialog), false)
})
