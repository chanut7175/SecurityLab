import { executeWorkerMessage } from './worker-client.js'

export function createBrowserWorkerRuntime(dependencies = {}) {
  const builds = new Map()
  const execute = dependencies.execute
    ?? ((message) => executeWorkerMessage(message, dependencies))
  let activeBuildId = null
  let sequence = 0

  return {
    async compile({ files, exercise }) {
      const result = await execute({
        type: 'compile',
        payload: {
          files,
          entrypoint: exercise.entrypoints.backend,
          behaviorTests: exercise.behaviorTests,
          securityTests: exercise.securityTests,
        },
      })
      if (!result.accepted) return result
      const buildId = `lab-build-${exercise.id}-${++sequence}`
      builds.set(buildId, {
        source: files.backend.source,
        entrypoint: exercise.entrypoints.backend,
      })
      activeBuildId = buildId
      return { ...result, buildId }
    },

    async dispatch({ buildId, args }) {
      const build = builds.get(buildId)
      if (!build) return { ok: false, error: 'ไม่พบ Active Build' }
      return execute({
        type: 'dispatch',
        payload: { ...build, args },
      })
    },

    getActiveBuildId() {
      return activeBuildId
    },

    dispose() {
      builds.clear()
      activeBuildId = null
    },
  }
}
