import PreviewFrame from './PreviewFrame'

export default function RequestQueryPreview(props) {
  const scenario = props.exercise.simulation.scenario
  return (
    <PreviewFrame {...props} family="request-query" familyLabel="Request + Query Inspector">
      <article><h3>Request</h3><pre>{JSON.stringify(scenario.request ?? {}, null, 2)}</pre></article>
      <article><h3>Query Inspector</h3><pre>{JSON.stringify(scenario.query ?? {}, null, 2)}</pre></article>
    </PreviewFrame>
  )
}
