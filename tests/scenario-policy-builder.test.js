import test from 'node:test'
import assert from 'node:assert/strict'

import { defineScenarioPolicy, validateScenarioPolicy } from '../src/data/curriculum-v3/scenario-policy.js'

test('builds the required accepted, rejected, and preview cases from concise scenario data', () => {
  const policy = defineScenarioPolicy({
    id: 'checkout-quantity',
    context: 'Checkout',
    story: 'ตรวจจำนวนสินค้าที่สั่งซื้อ',
    fields: [{ name: 'quantity', type: 'number' }],
    secureExpression: 'Number.isInteger(input.quantity) && input.quantity >= 1 && input.quantity <= 10',
    requirements: [{ id: 'range', text: 'quantity ต้องเป็นจำนวนเต็ม 1 ถึง 10' }],
    accepted: [
      { label: 'จำนวนปกติ', input: { quantity: 2 }, kind: 'normal-valid' },
      { label: 'ค่าขอบล่าง', input: { quantity: 1 }, kind: 'boundary-equal' },
    ],
    rejected: [
      { label: 'ต่ำกว่าขอบ', input: { quantity: 0 }, kind: 'boundary-below' },
      { label: 'ชนิดข้อมูลผิด', input: { quantity: '2' }, kind: 'wrong-type' },
      { label: 'ไม่มีจำนวน', input: {}, kind: 'missing-field' },
      { label: 'เกินขอบ', input: { quantity: 11 }, kind: 'policy-bypass' },
    ],
  })
  assert.deepEqual(validateScenarioPolicy(policy), [])
  assert.equal(policy.cases.filter((item) => item.expectedAllowed).length, 2)
  assert.equal(policy.cases.filter((item) => !item.expectedAllowed).length, 4)
  assert.equal(policy.cases.find((item) => item.previewRole === 'valid').id, 'checkout-quantity-accepted-1')
  assert.equal(policy.cases.find((item) => item.previewRole === 'denied').id, 'checkout-quantity-rejected-1')
})
