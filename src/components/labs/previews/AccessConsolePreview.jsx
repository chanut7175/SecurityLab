import PreviewFrame from './PreviewFrame'

export default function AccessConsolePreview(props) {
  const scenario = props.exercise.simulation.scenario
  return (
    <PreviewFrame {...props} family="access-console" familyLabel="Trusted Identity + Protected Resource">
      <article><h3>Trusted Server Identity</h3><pre>{JSON.stringify(scenario.trustedIdentity ?? {}, null, 2)}</pre></article>
      <article><h3>Protected Resource</h3><pre>{JSON.stringify(scenario.resource ?? {}, null, 2)}</pre></article>
    </PreviewFrame>
  )
}
