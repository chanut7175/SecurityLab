const STATE_LABELS = {
  completed: 'ผ่านแล้ว',
  active: 'กำลังทำ',
  available: 'พร้อมเล่น',
  locked: 'ล็อกอยู่',
}

export default function IslandNode({
  mission,
  image,
  marker,
  state,
  selected,
  locked = false,
  layout,
  onSelect,
}) {
  const style = {
    '--island-left': `${layout.x}%`,
    '--island-top': `${layout.y}%`,
    '--island-width': `${layout.size}%`,
  }

  return (
    <button
      className={`island-node island-node--${state}${selected ? ' is-selected' : ''}`}
      style={style}
      type="button"
      aria-label={`เลือก ${mission.worldName} สถานะ ${STATE_LABELS[state]}`}
      aria-disabled={locked || undefined}
      onClick={() => onSelect(mission.id)}
    >
      <img src={image} alt="" draggable="false" loading="lazy" decoding="async" />
      <span className="island-marker" aria-hidden="true">{marker}</span>
      <span className="island-caption">{mission.worldName}</span>
      {state === 'completed' && <span className="island-state-badge" aria-hidden="true">✓</span>}
      {locked && <span className="island-lock" aria-hidden="true">🔒</span>}
    </button>
  )
}
