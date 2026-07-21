import MissionCard from './MissionCard'
import TrainerStatus from './TrainerStatus'
import { BiomeEmblem } from './PixelArt'
import { finalProject } from '../../data/course'

const POSITIONS = [[17, 63], [31, 30], [49, 54], [67, 27], [80, 60]]

const STATE_LABELS = {
  completed: 'ผ่านแล้ว',
  active: 'กำลังทำ',
  available: 'พร้อมเล่น',
}

// eslint-disable-next-line react-refresh/only-export-components
export function getMissionState(lab, completed, activeLabId) {
  if (lab.exercises.every((exercise) => completed.has(exercise.id))) return 'completed'
  if (lab.id === activeLabId) return 'active'
  return 'available'
}

function MapNode({ lab, position, selected, state, onSelect }) {
  const [x, y] = position
  return (
    <g className={`map-node map-node--${state}${selected ? ' is-selected' : ''}`} transform={`translate(${x} ${y})`}>
      <rect x="-7" y="-7" width="14" height="14" rx="1" />
      <foreignObject x="-6" y="-6" width="12" height="12">
        <button type="button" aria-label={`เลือก ${lab.worldName} สถานะ ${STATE_LABELS[state]}`} onClick={() => onSelect(lab.id)}>
          <BiomeEmblem biome={lab.biome} label="" />
        </button>
      </foreignObject>
    </g>
  )
}

export default function WorldMap({ labs, progress, selectedId, onSelect, onEnterLab, onEnterProject }) {
  const { completed, cleared, total, xp } = progress
  const bossSelected = selectedId === finalProject.id
  const selected = bossSelected ? finalProject : labs.find((lab) => lab.id === selectedId) ?? labs[0]
  const active = labs.find((lab) => lab.exercises.some((exercise) => !completed.has(exercise.id))) ?? labs.at(-1)
  const bossState = completed.has(finalProject.id) ? 'completed' : 'available'
  const selectedIsFinal = selected?.id === finalProject.id

  return (
    <section className="world-screen" aria-labelledby="world-title">
      <header className="world-heading">
        <span>WORLD MAP</span>
        <h1 id="world-title">Cyber Archipelago</h1>
        <p>เลือกพื้นที่ฝึก แล้วพิชิตภารกิจ Web Security ทีละด่าน</p>
      </header>
      <div className="world-layout">
        <div className="archipelago-frame">
          <svg className="archipelago-map" viewBox="0 0 100 76" role="group" aria-label="แผนที่ภารกิจ Cyber Archipelago">
            <path className="ocean" d="M1 1h98v74H1z" />
            <path className="route" d="M17 63 31 30 49 54 67 27 80 60 93 38" />
            {labs.map((lab, index) => (
              <MapNode
                key={lab.id}
                lab={lab}
                position={POSITIONS[index]}
                selected={selected?.id === lab.id}
                state={getMissionState(lab, completed, active?.id)}
                onSelect={onSelect}
              />
            ))}
            <g className={`map-node map-node--boss${selectedIsFinal ? ' is-selected' : ''}`} transform="translate(93 38)">
              <rect x="-7" y="-7" width="14" height="14" rx="1" />
              <foreignObject x="-6" y="-6" width="12" height="12">
                <button type="button" aria-label={`เลือก Boss Fortress สถานะ ${STATE_LABELS[bossState]}`} onClick={() => onSelect(finalProject.id)}>♛</button>
              </foreignObject>
            </g>
          </svg>
          <div className="mobile-quest-path" aria-label="เส้นทางภารกิจสำหรับมือถือ">
            {labs.map((lab, index) => {
              const state = getMissionState(lab, completed, active?.id)
              return <button className={selected?.id === lab.id ? 'is-selected' : ''} type="button" key={lab.id} aria-label={`เลือก ${lab.worldName} สถานะ ${STATE_LABELS[state]}`} onClick={() => onSelect(lab.id)}><span>{index + 1}</span><strong>{lab.worldName}</strong><small>{STATE_LABELS[state]}</small></button>
            })}
            <button className={selectedIsFinal ? 'is-selected boss-path' : 'boss-path'} type="button" aria-label={`เลือก Boss Fortress สถานะ ${STATE_LABELS[bossState]}`} onClick={() => onSelect(finalProject.id)}><span>♛</span><strong>Boss Fortress</strong><small>{STATE_LABELS[bossState]}</small></button>
          </div>
        </div>
        <aside className="world-status-stack">
          <MissionCard
            mission={selected}
            completed={completed}
            finalMission={selectedIsFinal}
            onEnter={selectedIsFinal ? onEnterProject : () => onEnterLab(selected.number - 1, 0)}
          />
          <TrainerStatus completedCount={cleared} total={total} xp={xp} />
        </aside>
      </div>
    </section>
  )
}