const clone = (value) => JSON.parse(JSON.stringify(value))

export function isSecureCompletion(result) {
  return result?.accepted === true && result?.behaviorPassed === true && result?.secure === true
}

export function createLabSession(exercise, draft = null) {
  return {
    exerciseId: exercise.id,
    sources: draft ?? {
      frontend: exercise.files.frontend.source,
      backend: exercise.files.backend.source,
    },
    activeBuildId: null,
    sourceDirty: false,
    buildStatus: 'not-applied',
    compiling: false,
    lastCompile: null,
    mockDatabase: clone(exercise.mockDatabase.seed),
    now: exercise.simulation.scenario.now,
    history: [],
    lastTrace: null,
    lastOutcome: null,
    guidance: {
      revealedHints: 0,
      solutionOpen: false,
      applyPending: false,
    },
  }
}

export function reduceLabSession(state, action) {
  switch (action.type) {
    case 'REVEAL_HINT':
      return {
        ...state,
        guidance: {
          ...state.guidance,
          revealedHints: Math.min(
            state.guidance.revealedHints + 1,
            action.hintCount,
          ),
        },
      }
    case 'TOGGLE_SOLUTION':
      return {
        ...state,
        guidance: {
          ...state.guidance,
          solutionOpen: !state.guidance.solutionOpen,
          applyPending: false,
        },
      }
    case 'REQUEST_SOLUTION_APPLY':
      return {
        ...state,
        guidance: { ...state.guidance, applyPending: true },
      }
    case 'CANCEL_SOLUTION_APPLY':
      return {
        ...state,
        guidance: { ...state.guidance, applyPending: false },
      }
    case 'CONFIRM_SOLUTION_APPLY': {
      const sources = { ...state.sources }
      for (const layer of ['frontend', 'backend']) {
        if (action.exercise.files[layer].editable) {
          sources[layer] = action.exercise.officialSolution[layer]
        }
      }
      return {
        ...state,
        sources,
        activeBuildId: null,
        sourceDirty: true,
        buildStatus: 'not-applied',
        lastCompile: null,
        lastTrace: null,
        lastOutcome: null,
        guidance: { ...state.guidance, applyPending: false },
      }
    }
    case 'EDIT_FILE':
      return {
        ...state,
        sources: { ...state.sources, [action.layer]: action.source },
        sourceDirty: true,
        lastCompile: null,
        lastTrace: null,
        lastOutcome: null,
      }
    case 'COMPILE_START':
      return {
        ...state,
        compiling: true,
        sourceDirty: true,
        lastCompile: null,
        lastTrace: null,
        lastOutcome: null,
      }
    case 'COMPILE_RESULT':
      return action.result.accepted
        ? {
            ...state,
            compiling: false,
            sourceDirty: false,
            lastCompile: action.result,
            activeBuildId: action.result.buildId,
            buildStatus: isSecureCompletion(action.result) ? 'secure' : 'insecure',
          }
        : { ...state, compiling: false, lastCompile: action.result }
    case 'SIMULATION_RESULT':
      return {
        ...state,
        mockDatabase: clone(action.mockDatabase),
        lastTrace: clone(action.trace),
        history: [...state.history, clone(action.trace)],
        lastOutcome: clone(action.outcome ?? null),
      }
    case 'ADVANCE_TIME':
      return { ...state, now: state.now + action.milliseconds }
    case 'RESET_SIMULATION':
      return {
        ...state,
        mockDatabase: clone(action.exercise.mockDatabase.seed),
        now: action.exercise.simulation.scenario.now,
        history: [],
        lastTrace: null,
        lastOutcome: null,
      }
    case 'RESET_CODE':
      return {
        ...state,
        sources: {
          frontend: action.exercise.files.frontend.source,
          backend: action.exercise.files.backend.source,
        },
        activeBuildId: null,
        sourceDirty: true,
        buildStatus: 'not-applied',
        lastCompile: null,
        lastTrace: null,
        lastOutcome: null,
      }
    case 'RESET_ALL':
      return createLabSession(action.exercise)
    default:
      return state
  }
}
