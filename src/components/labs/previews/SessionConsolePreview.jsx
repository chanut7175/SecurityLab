import PreviewFrame from './PreviewFrame'

export default function SessionConsolePreview(props) {
  const scenario = props.exercise.simulation.scenario
  return (
    <PreviewFrame {...props} family="session-console" familyLabel="Session State">
      <article><h3>Request Source</h3><pre>{JSON.stringify(scenario.requestSource ?? {}, null, 2)}</pre></article>
      <article><h3>Session Policy</h3><pre>{JSON.stringify(scenario.policy ?? {}, null, 2)}</pre></article>
    </PreviewFrame>
  )
}
