import test from 'node:test'
import assert from 'node:assert/strict'
import { getPrimaryCoachRecovery } from '../src/test-coach-feedback.js'

test('returns the first mapped failed test without exposing a solution', () => {
  const challenge = {
    tests: [{ id: 'invalid', label: 'ปฏิเสธข้อมูลผิด', guideStepId: 'validate' }],
    guide: { steps: [{ id: 'validate', title: 'ตรวจทุกกฎ' }] },
  }
  assert.deepEqual(getPrimaryCoachRecovery({ ok: true, passed: false, results: [{ id: 'invalid', passed: false }] }, challenge), {
    guideStepId: 'validate', title: 'ตรวจทุกกฎ', message: 'ลองกลับไปดู: ตรวจทุกกฎ',
  })
})
