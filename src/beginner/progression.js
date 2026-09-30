export function getCourseRoute(lessons, completedIds = [], requestedLessonId = null) {
  const completed = new Set(completedIds)
  const lastCompletedIndex = lessons.reduce((highest, lesson, index) => (
    completed.has(lesson.id) ? index : highest
  ), -1)
  const unlockedIds = new Set(lessons.slice(0, lastCompletedIndex + 2).map((lesson) => lesson.id))
  const recommendedLessonId = lessons.find((lesson) => unlockedIds.has(lesson.id) && !completed.has(lesson.id))?.id ?? null
  const activeLessonId = unlockedIds.has(requestedLessonId)
    ? requestedLessonId
    : recommendedLessonId ?? lessons[0]?.id ?? null

  return { unlockedIds, activeLessonId, recommendedLessonId }
}
