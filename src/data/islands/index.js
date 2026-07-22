import { getLabIds, getQuizQuestionIds } from '../course-schema.js'
import { accessControlIsland } from './access-control.js'
import { authenticationIsland } from './authentication.js'
import { secureConfigurationIsland } from './secure-configuration.js'
import { sessionSecurityIsland } from './session-security.js'
import { untrustedInputIsland } from './untrusted-input.js'

export const islands = [
  untrustedInputIsland,
  authenticationIsland,
  accessControlIsland,
  sessionSecurityIsland,
  secureConfigurationIsland,
]

export const labIds = getLabIds(islands)
export const quizQuestionIds = getQuizQuestionIds(islands)

export const islandGuides = Object.fromEntries(
  islands.flatMap((island) => island.exercises.map((exercise) => [exercise.id, exercise.guide])),
)
