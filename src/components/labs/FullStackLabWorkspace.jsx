import { useEffect, useMemo, useReducer, useState } from 'react'
import GoalCompanion from '../game/GoalCompanion'
import FullStackEditor from './FullStackEditor'
import LabChecks from './LabChecks'
import LabLearningSupport from './LabLearningSupport'
import MissionRunAlert from './MissionRunAlert'
import SimulationPreview from './SimulationPreview'
import SystemInspector from './SystemInspector'
import V3MissionBrief from './V3MissionBrief'
import { getSimulationAdapter } from '../../lab-simulations/simulation-registry'
import {
  createLabSession,
  isSecureCompletion,
  reduceLabSession,
} from '../../lab-session/lab-session'
import {
  clearV3Draft,
  readV3Draft,
  writeV3Draft,
} from '../../lab-session/v3-drafts'

export default function FullStackLabWorkspace({ exercise, runtime, onSecureComplete }) {
  const initialDraft = useMemo(
    () => readV3Draft(exercise.id),
    [exercise.id],
  )
  const [state, dispatch] = useReducer(
    reduceLabSession,
    null,
    () => createLabSession(exercise, initialDraft),
  )
  const [activeLayer, setActiveLayer] = useState('backend')
  const [runAlert, setRunAlert] = useState(null)
  const simulationAdapter = useMemo(
    () => getSimulationAdapter(exercise.simulation.adapter),
    [exercise.simulation.adapter],
  )
  const companionChallenge = {
    id: exercise.id,
    title: exercise.title,
    scenario: exercise.story,
    objective: exercise.securityDecision,
    concept: exercise.threat,
    rules: exercise.rules,
  }

  useEffect(() => {
    writeV3Draft(exercise.id, state.sources)
  }, [exercise.id, state.sources])

  useEffect(() => () => runtime.dispose(), [runtime])

  async function compileAndApply() {
    dispatch({ type: 'COMPILE_START' })
    const result = await runtime.compile({
      files: {
        frontend: {
          ...exercise.files.frontend,
          source: state.sources.frontend,
        },
        backend: {
          ...exercise.files.backend,
          source: state.sources.backend,
        },
      },
      exercise,
    })
    dispatch({ type: 'COMPILE_RESULT', result })
    const outcome = isSecureCompletion(result) ? 'success' : 'failure'
    setRunAlert({ id: Date.now(), outcome })
    if (outcome === 'success') onSecureComplete?.(exercise.id, result)
  }

  async function runAction(type, payload) {
    if (!state.activeBuildId || state.sourceDirty) return
    const action = { type, payload }
    const args = simulationAdapter.createArgs({ exercise, state, action })
    const result = await runtime.dispatch({
      buildId: state.activeBuildId,
      args,
    })
    if (!result.ok) {
      dispatch({
        type: 'SIMULATION_RESULT',
        mockDatabase: state.mockDatabase,
        trace: {
          browser: { action: type },
          request: {},
          backendDecision: { error: result.error },
          databaseChanges: { before: null, after: null },
          response: { status: 500 },
          ui: { state: 'error' },
          securityFindings: [{
            id: 'runtime-error',
            severity: 'danger',
            message: result.error,
          }],
        },
      })
      return
    }
    const next = simulationAdapter.applyOutput({
      exercise,
      state,
      action,
      output: result.output,
    })
    dispatch({ type: 'SIMULATION_RESULT', ...next })
  }

  function resetCode() {
    clearV3Draft(exercise.id)
    dispatch({ type: 'RESET_CODE', exercise })
  }

  return (
    <main className="full-stack-lab-workspace">
      <MissionRunAlert
        key={runAlert?.id}
        outcome={runAlert?.outcome}
        onDismiss={() => setRunAlert(null)}
      />
      <V3MissionBrief exercise={exercise} />
      <div className="full-stack-lab-workspace__grid">
        <FullStackEditor
          exercise={exercise}
          sources={state.sources}
          activeLayer={activeLayer}
          onLayerChange={setActiveLayer}
          onSourceChange={(layer, source) => {
            dispatch({ type: 'EDIT_FILE', layer, source })
          }}
          onRun={compileAndApply}
          onResetCode={resetCode}
          running={state.compiling}
        />
        <div className="full-stack-lab-workspace__preview">
          <SimulationPreview
            exercise={exercise}
            state={state}
            disabled={!state.activeBuildId || state.sourceDirty}
            onAction={runAction}
            onAdvanceTime={(milliseconds) => {
              dispatch({ type: 'ADVANCE_TIME', milliseconds })
            }}
            onReset={() => {
              dispatch({ type: 'RESET_SIMULATION', exercise })
            }}
          />
        </div>
      </div>
      <LabChecks
        compileResult={state.lastCompile}
        buildStatus={state.buildStatus}
      />
      <LabLearningSupport
        exercise={exercise}
        guidanceState={state.guidance}
        onRevealHint={() => {
          dispatch({ type: 'REVEAL_HINT', hintCount: exercise.guidance.hints.length })
        }}
        onToggleSolution={() => dispatch({ type: 'TOGGLE_SOLUTION' })}
        onRequestApply={() => dispatch({ type: 'REQUEST_SOLUTION_APPLY' })}
        onConfirmApply={() => {
          dispatch({ type: 'CONFIRM_SOLUTION_APPLY', exercise })
        }}
        onCancelApply={() => dispatch({ type: 'CANCEL_SOLUTION_APPLY' })}
      />
      <SystemInspector trace={state.lastTrace} history={state.history} />
      <GoalCompanion challenge={companionChallenge} />
    </main>
  )
}
