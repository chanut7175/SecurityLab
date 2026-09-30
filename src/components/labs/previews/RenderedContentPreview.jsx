import PreviewFrame from './PreviewFrame'

export default function RenderedContentPreview(props) {
  const scenario = props.exercise.simulation.scenario
  return (
    <PreviewFrame {...props} family="rendered-content" familyLabel="Browser Rendering">
      <article>
        <h3>Rendered as text</h3>
        <output>{scenario.renderedText ?? ''}</output>
      </article>
    </PreviewFrame>
  )
}
