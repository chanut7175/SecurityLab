import { withProgressiveMission } from './progressive-missions.js'

export function quizQuestion(id, prompt, correct, distractors, explanation) {
  return {
    id,
    prompt,
    choices: [
      { id: 'a', text: correct.text, feedback: correct.feedback },
      ...distractors.map((choice, index) => ({
        id: String.fromCharCode(98 + index),
        text: choice.text,
        feedback: choice.feedback,
      })),
    ],
    correctChoiceId: 'a',
    explanation,
  }
}

export function guideStep(title, instruction, syntax, why, checkpoint) {
  return { title, instruction, syntax, why, checkpoint }
}

function beginnerGuideSteps(config) {
  const contract = config.learningContract
  const syntax = contract.introducedSyntax.join(' + ')

  return [
    guideStep(
      '1. อ่าน Input และ Output',
      `Input ของข้อนี้คือ ${config.beforeYouCode.input}`,
      config.beforeYouCode.example,
      'เริ่มจากรู้ว่าข้อมูลภายนอกเข้ามาตรงไหนและระบบต้องคืนอะไร',
      `อธิบายได้ว่า output คือ ${config.beforeYouCode.output}`,
    ),
    guideStep(
      '2. สังเกต Vulnerable Starter',
      contract.insecureBehavior,
      '// TODO:',
      'Starter ตั้งใจให้ Security test บางกรณีล้มเหลวเพื่อแสดงผลก่อนแก้',
      `ก่อนแก้: ${contract.insecureBehavior}`,
    ),
    guideStep(
      '3. แก้ Security Decision',
      contract.securityDecision,
      syntax,
      config.explanation,
      `เปลี่ยนโค้ดเฉพาะ ${contract.editablePoints} จุดตาม TODO`,
    ),
    guideStep(
      '4. ตรวจผลที่ปลอดภัย',
      contract.secureBehavior,
      'Compile & Test',
      'ผลทดสอบต้องยืนยัน Security control ไม่ใช่เพียงยืนยัน syntax',
      `หลังแก้: ${contract.secureBehavior}`,
    ),
  ]
}

function beginnerHints(config) {
  const contract = config.learningContract
  const supplementaryHints = Array.isArray(config.supplementaryHints) ? config.supplementaryHints : []
  return [
    `Security rule: ${contract.securityDecision}`,
    `Syntax ที่ใช้: ${contract.introducedSyntax.join(' + ')}`,
    ...supplementaryHints,
  ]
}

export function labExercise(config) {
  const mission = withProgressiveMission(config)

  return {
    id: mission.id,
    title: mission.title,
    difficulty: mission.difficulty,
    example: mission.example === true,
    layer: mission.layer,
    concept: mission.concept,
    story: mission.story,
    objective: mission.objective,
    functionName: mission.functionName,
    starterCode: mission.starterCode,
    solution: mission.solution,
    explanation: mission.explanation,
    syntax: mission.syntax,
    relatedTerms: mission.relatedTerms ?? [],
    hints: beginnerHints(mission),
    tests: mission.tests,
    learningContract: mission.learningContract,
    progressionLevel: mission.progressionLevel,
    progressionRationale: mission.progressionRationale,
    editableRegions: mission.editableRegions,
    dataContract: mission.dataContract,
    coach: mission.coach,
    guide: {
      mode: mission.example ? 'walkthrough' : 'practice',
      beforeYouCode: mission.beforeYouCode,
      steps: beginnerGuideSteps(mission),
    },
    simulation: mission.simulation,
  }
}

