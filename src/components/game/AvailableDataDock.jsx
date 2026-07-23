export default function AvailableDataDock({ model, onOpenMobile, triggerRef }) {
  return (
    <aside className="available-data-dock" aria-label="Available Data ใกล้ Editor">
      <div className="available-data-dock__heading">
        <div><strong>Available Data</strong><small>{model.signature}</small></div>
        <button ref={triggerRef} className="contract-sheet-trigger pixel-button" type="button" onClick={onOpenMobile}>ดู Data Contract</button>
      </div>
      <ul>
        {model.availableFields.map((field) => (
          <li className={field.highlighted ? 'is-required' : ''} key={field.path}>
            <code>{field.path}</code>
            <span>{field.type}</span>
            {field.highlighted && <strong>ใช้ในจุดแก้</strong>}
            {field.highlightReason && <small>{field.highlightReason}</small>}
          </li>
        ))}
      </ul>
    </aside>
  )
}
