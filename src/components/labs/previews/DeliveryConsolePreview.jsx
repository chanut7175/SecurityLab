import PreviewFrame from './PreviewFrame'

export default function DeliveryConsolePreview(props) {
  const scenario = props.exercise.simulation.scenario
  return (
    <PreviewFrame {...props} family="delivery-console" familyLabel="Response Headers">
      <article><h3>Request</h3><pre>{JSON.stringify(scenario.request ?? {}, null, 2)}</pre></article>
      <article><h3>Response Headers</h3><pre>{JSON.stringify(scenario.responseHeaders ?? {}, null, 2)}</pre></article>
    </PreviewFrame>
  )
}
