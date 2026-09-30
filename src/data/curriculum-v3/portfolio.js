export const CURRICULUM_V3_CHAPTERS = Object.freeze([
  { id: 'untrusted-input', title: 'Untrusted Input & Injection' },
  { id: 'authentication', title: 'Authentication' },
  { id: 'authorization', title: 'Authorization & Access Control' },
  { id: 'session-integrity', title: 'Session & Request Integrity' },
  { id: 'secure-delivery', title: 'Data Protection & Secure Delivery' },
])

export function buildV3Curriculum(concepts = []) {
  return {
    version: 3,
    chapters: CURRICULUM_V3_CHAPTERS.map((chapter) => ({
      ...chapter,
      concepts: concepts.filter((concept) => concept.chapterId === chapter.id),
    })),
  }
}

export function createV3Indexes(curriculum) {
  const concepts = curriculum.chapters.flatMap((chapter) => chapter.concepts)
  const exercises = concepts.flatMap((concept) => concept.exercises)
  return {
    concepts: new Map(concepts.map((concept) => [concept.id, concept])),
    exercises: new Map(exercises.map((exercise) => [exercise.id, exercise])),
  }
}
