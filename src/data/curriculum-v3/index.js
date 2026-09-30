import { untrustedInputConcepts } from './chapters/untrusted-input/index.js'
import { authenticationConcepts } from './chapters/authentication/index.js'
import { authorizationConcepts } from './chapters/authorization/index.js'
import { sessionIntegrityConcepts } from './chapters/session-integrity/index.js'
import { secureDeliveryConcepts } from './chapters/secure-delivery/index.js'
import { rateLimitingConcept } from './chapters/authentication/rate-limiting.js'
import {
  buildV3Curriculum,
  createV3Indexes,
  CURRICULUM_V3_CHAPTERS,
} from './portfolio.js'

export const curriculumV3Concepts = Object.freeze([
  ...untrustedInputConcepts,
  ...authenticationConcepts,
  ...authorizationConcepts,
  ...sessionIntegrityConcepts,
  ...secureDeliveryConcepts,
])

export const v3PilotConcepts = Object.freeze([rateLimitingConcept])
export const curriculumV3 = buildV3Curriculum(curriculumV3Concepts)

const indexes = createV3Indexes(curriculumV3)

export function getV3Concept(id) {
  return indexes.concepts.get(id) ?? null
}

export function getV3Exercise(id) {
  return indexes.exercises.get(id) ?? null
}

export {
  CURRICULUM_V3_CHAPTERS,
  rateLimitingConcept,
  untrustedInputConcepts,
  authenticationConcepts,
  authorizationConcepts,
  sessionIntegrityConcepts,
  secureDeliveryConcepts,
}