import test from 'node:test'
import assert from 'node:assert/strict'
import { getCoachStep, getInitialCoachStepId } from '../src/mission-coach.js'

test('selects the first guide step and its editable TODO', () => {
  const challenge = { guide: { steps: [
    { id: 'prepare', title: 'เตรียม', syntax: 'String()', syntaxMeaning: 'แปลงค่า', why: 'ปลอดภัย', checkpoint: 'พร้อม' },
    { id: 'validate', title: 'ตรวจ', editablePointId: 'profile-validity', syntax: 'a && b', syntaxMeaning: 'ทั้งคู่จริง', why: 'ปฏิเสธค่าผิด', checkpoint: 'boolean' },
  ] } }
  assert.equal(getInitialCoachStepId(challenge), 'prepare')
  assert.deepEqual(getCoachStep(challenge, 'validate').editablePoint, 'profile-validity')
})
