import test from 'node:test'
import assert from 'node:assert/strict'

import { inputValidationConcept } from '../src/data/curriculum-v3/chapters/untrusted-input/index.js'

test('scenario generated checks state the Thai learner requirement and avoid generated labels', () => {
  const checkout = inputValidationConcept.exercises[1]
  const labels = [...checkout.behaviorTests, ...checkout.securityTests].map((item) => item.label)
  assert.ok(labels.every((label) => label.includes('quantity ต้องเป็นจำนวนเต็ม 1–10')))
  assert.ok(labels.every((label) => !label.includes('Regression')))
})
