function formatValue(value) {
  return JSON.stringify(value, null, 2)
}

function ContractField({ field }) {
  return (
    <li className={field.highlighted ? 'contract-field contract-field--required' : 'contract-field'}>
      <div>
        <code>{field.path}</code>
        <span>{field.type}</span>
        {field.highlighted && <strong>ใช้ในจุดแก้ {field.usedByEdits.join(', ')}</strong>}
      </div>
      <p>{field.description}</p>
      <small>แหล่งข้อมูล: {field.source} · ตัวอย่าง: <code>{formatValue(field.example)}</code></small>
      {field.highlightReason && <em>{field.highlightReason}</em>}
    </li>
  )
}

export function ContractDetails({ model, compact = false }) {
  return (
    <div className={compact ? 'contract-details contract-details--compact' : 'contract-details'}>
      <section className="contract-group" aria-labelledby={compact ? undefined : 'contract-parameters'}>
        {!compact && <h3 id="contract-parameters">Input Contract</h3>}
        <ul className="contract-field-list">
          {model.availableFields.map((field) => <ContractField key={field.path} field={field} />)}
        </ul>
      </section>

      {!compact && (
        <>
          <section className="contract-group" aria-labelledby="contract-examples">
            <h3 id="contract-examples">ตัวอย่าง Input → Output</h3>
            <div className="contract-example-grid">
              {model.examples.map((example) => (
                <article key={example.label}>
                  <strong>{example.label}</strong>
                  <div><span>Arguments</span><pre>{formatValue(example.args)}</pre></div>
                  <div><span>Output</span><pre>{formatValue(example.output)}</pre></div>
                </article>
              ))}
            </div>
          </section>

          <section className="contract-group" aria-labelledby="contract-return">
            <h3 id="contract-return">Return Contract</h3>
            <p><code>{model.returns.displayShape}</code> <span>({model.returns.type})</span></p>
            <ul className="contract-return-list">
              {model.returns.fields.map((field) => (
                <li key={field.path}><code>{field.path}</code><span>{field.type}</span></li>
              ))}
            </ul>
          </section>

          <section className="contract-group contract-branches" aria-labelledby="contract-branches">
            <h3 id="contract-branches">✓ ผลลัพธ์ที่ปลอดภัย</h3>
            {model.branches.map((branch) => (
              <article key={branch.id}>
                <strong>{branch.id}</strong>
                <p>{branch.when}</p>
                <code>{branch.displayShape}</code>
              </article>
            ))}
          </section>

          <section className="contract-group contract-vulnerabilities" aria-labelledby="contract-vulnerabilities">
            <h3 id="contract-vulnerabilities">⚠ พฤติกรรมของ Starter ที่ต้องแก้</h3>
            {model.knownVulnerableBehaviors.map((behavior) => (
              <article key={behavior.id}>
                <strong>{behavior.id}</strong>
                <p>{behavior.when}</p>
                <small>ผลที่ควรไป: {behavior.expectedBranchId}</small>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  )
}

export default function DataContractPanel({ model }) {
  return (
    <section className="data-contract-panel" aria-labelledby="data-contract-heading">
      <header>
        <div><span aria-hidden="true">▦</span><div><strong id="data-contract-heading">Data Contract</strong><small>ข้อมูลที่ใช้ได้จริงใน Mission นี้</small></div></div>
        <code>{model.signature}</code>
        <span className="contract-version">Schema v{model.schemaVersion}</span>
      </header>
      <ContractDetails model={model} />
    </section>
  )
}
