import {
  applyRateLimitOutput,
  createRateLimitArgs,
} from './rate-limiting-model.js'
import {
  applySimulationOutput,
  createSimulationArgs,
} from './simulation-model.js'

const adapters = new Map([
  ['declarative', {
    createArgs: createSimulationArgs,
    applyOutput: applySimulationOutput,
  }],
  ['rate-limiting', {
    createArgs: createRateLimitArgs,
    applyOutput: applyRateLimitOutput,
  }],
])

export function getSimulationAdapter(adapterId) {
  const adapter = adapters.get(adapterId)
  if (!adapter) throw new Error(`Unknown simulation adapter: ${adapterId}`)
  return adapter
}
