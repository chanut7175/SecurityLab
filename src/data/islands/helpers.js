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
  return [
    `Security rule: ${contract.securityDecision}`,
    `Syntax ที่ใช้: ${contract.introducedSyntax.join(' + ')}`,
  ]
}

export function labExercise(config) {  return {
    id: config.id,
    title: config.title,
    difficulty: config.difficulty,
    example: config.example === true,
    layer: config.layer,
    concept: config.concept,
    story: config.story,
    objective: config.objective,
    functionName: config.functionName,
    starterCode: config.starterCode,
    solution: config.solution,
    explanation: config.explanation,
    syntax: config.syntax,
    hints: config.learningContract ? beginnerHints(config) : config.hints,
    tests: config.tests,
    learningContract: config.learningContract,
    guide: {
      mode: config.example ? 'walkthrough' : 'practice',
      beforeYouCode: config.beforeYouCode,
      steps: config.learningContract ? beginnerGuideSteps(config) : config.guideSteps,
    },
    simulation: config.simulation,  }
}

