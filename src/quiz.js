export function createQuizModel(island, correctQuestionIds) {
  const correct = correctQuestionIds instanceof Set
    ? correctQuestionIds
    : new Set(Array.isArray(correctQuestionIds) ? correctQuestionIds : [])
  const bestScore = (island?.quiz ?? []).filter((question) => correct.has(question.id)).length

  return {
    bestScore,
    passed: bestScore >= 4,
    labLocked: false,
  }
}

export function shouldAwardQuizAnswer(question, selectedChoiceId, correctQuestionIds) {
  const correct = correctQuestionIds instanceof Set
    ? correctQuestionIds
    : new Set(Array.isArray(correctQuestionIds) ? correctQuestionIds : [])
  return selectedChoiceId === question?.correctChoiceId && !correct.has(question?.id)
}
