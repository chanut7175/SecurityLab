export const UI_COPY = Object.freeze({
  outputTitle: 'ผลการรันและทดสอบ',
  allPass: 'ผ่านทั้งหมด',
  checkCode: 'ตรวจโค้ดอีกครั้ง',
  expected: 'ค่าที่ควรได้',
  received: 'ค่าที่ได้รับ',
  compileError: 'คอมไพล์ไม่สำเร็จ',
  running: 'กำลังคอมไพล์และรันชุดทดสอบ...',
  emptyOutput: 'กดรันภารกิจเพื่อดูผลลัพธ์ตรงนี้',
  runMission: 'รันภารกิจ',
  runningMission: 'กำลังรัน...',
  reset: 'เริ่มโค้ดใหม่',
  missionCleared: 'ภารกิจสำเร็จ',
  testsPassed: 'ผ่านชุดทดสอบทั้งหมดแล้ว!',
  nextMission: 'ภารกิจถัดไป',
  alreadyCleared: 'ภารกิจนี้ผ่านแล้ว — รอบนี้ไม่ได้รับ XP เพิ่ม',
})

export function getVictoryFeedback(newlyCompleted, project = false) {
  if (!newlyCompleted) return UI_COPY.alreadyCleared
  return `รับ +${project ? 500 : 100} XP`
}