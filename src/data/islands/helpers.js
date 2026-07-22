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

export function labExercise(config) {
  return {
    id: config.id,
    title: config.title,
    difficulty: config.difficulty,
    example: config.example ?? false,
    layer: config.layer,
    concept: config.concept,
    story: config.story,
    objective: config.objective,
    functionName: config.functionName,
    starterCode: config.starterCode,
    solution: config.solution,
    explanation: config.explanation,
    syntax: config.syntax,
    hints: config.hints,
    tests: config.tests,
    guide: {
      mode: config.example ? 'walkthrough' : 'practice',
      beforeYouCode: config.beforeYouCode,
      steps: config.guideSteps,
    },
    simulation: config.simulation,
  }
}

