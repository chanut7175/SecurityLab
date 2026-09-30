import AccessConsolePreview from './previews/AccessConsolePreview'
import DeliveryConsolePreview from './previews/DeliveryConsolePreview'
import FormDatabasePreview from './previews/FormDatabasePreview'
import RenderedContentPreview from './previews/RenderedContentPreview'
import RequestQueryPreview from './previews/RequestQueryPreview'
import SessionConsolePreview from './previews/SessionConsolePreview'

const previews = {
  'form-database': FormDatabasePreview,
  'request-query': RequestQueryPreview,
  'rendered-content': RenderedContentPreview,
  'access-console': AccessConsolePreview,
  'session-console': SessionConsolePreview,
  'delivery-console': DeliveryConsolePreview,
}

export default function SimulationPreview(props) {
  const family = props.exercise.simulation.previewFamily
  const Preview = previews[family]
  if (!Preview) {
    throw new Error(`Unknown simulation preview family: ${family}`)
  }
  return <Preview {...props} />
}
