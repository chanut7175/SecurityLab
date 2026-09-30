import PreviewFrame from './PreviewFrame'

export default function FormDatabasePreview(props) {
  const scenario = props.exercise.simulation.scenario
  const fields = scenario.formFields ?? Object.entries(scenario.request ?? {}).map(
    ([name, value]) => ({ name, label: name, value }),
  )
  return (
    <PreviewFrame {...props} family="form-database" familyLabel="Form + Mock Database">
      <form onSubmit={(event) => event.preventDefault()}>
        {fields.map((field) => (
          <label key={field.name}>
            {field.label}
            <input
              name={field.name}
              value={String(field.value ?? '')}
              type={field.type ?? 'text'}
              readOnly
            />
          </label>
        ))}
      </form>
    </PreviewFrame>
  )
}
