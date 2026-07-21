import MissionCard from './MissionCard'
import TrainerStatus from './TrainerStatus'
import IslandNode from './IslandNode'
import { finalProject } from '../../data/course'
import {
  getBossState,
  getMissionState,
  isBossUnlocked,
  MAP_NODE_LAYOUT,
} from './map-model'
import bgwater from '../../imgs/bgwater.png'
import island1 from '../../imgs/map/island1-transparent.png'
import island2 from '../../imgs/map/island2-transparent.png'
import island3 from '../../imgs/map/island3-transparent.png'
import island4 from '../../imgs/map/island4-transparent.png'
import island5 from '../../imgs/map/island5-transparent.png'
import islandBoss from '../../imgs/map/islandboss-transparent.png'

export { getMissionState } from './map-model'

const LAB_ISLANDS = [island1, island2, island3, island4, island5]
const STATE_LABELS = {
  completed: 'ผ่านแล้ว',
  active: 'กำลังทำ',
  available: 'พร้อมเล่น',
  locked: 'ล็อกอยู่',
}

export default function WorldMap({ labs, progress, selectedId, onSelect, onEnterLab, onEnterProject }) {
  const { completed, cleared, total, xp } = progress
  const bossSelected = selectedId === finalProject.id
  const selected = bossSelected ? finalProject : labs.find((lab) => lab.id === selectedId) ?? labs[0]
  const active = labs.find((lab) => lab.exercises.some((exercise) => !completed.has(exercise.id))) ?? labs.at(-1)
  const bossUnlocked = isBossUnlocked(labs, completed)
  const bossState = getBossState(completed, bossUnlocked)
  const completedLabExercises = labs.reduce(
    (sum, lab) => sum + lab.exercises.filter((exercise) => completed.has(exercise.id)).length,
    0,
  )
  const bossReadiness = { done: completedLabExercises, total: 25 }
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
          <div
            className="island-map"
            style={{ '--ocean-background': `url(${bgwater})` }}
            role="group"
            aria-label="แผนที่ภารกิจ Cyber Archipelago"
          >
            <svg className="island-routes" viewBox="0 0 100 56" aria-hidden="true">
              <path d="M12 39 C20 35 22 26 27 25 S39 38 44 39 S55 26 59 25 S70 38 74 39 S84 28 89 27" />
            </svg>
            {labs.map((lab, index) => (
              <IslandNode
                key={lab.id}
                mission={lab}
                image={LAB_ISLANDS[index]}
                marker={index + 1}
                state={getMissionState(lab, completed, active?.id)}
                selected={selected?.id === lab.id}
                layout={MAP_NODE_LAYOUT[index]}
                onSelect={onSelect}
              />
            ))}
            <IslandNode
              mission={finalProject}
              image={islandBoss}
              marker="B"
              state={bossState}
              selected={selectedIsFinal}
              locked={!bossUnlocked}
              layout={MAP_NODE_LAYOUT[5]}
              onSelect={onSelect}
            />
          </div>
          <div className="mobile-quest-path" aria-label="เส้นทางภารกิจสำหรับมือถือ">
            {labs.map((lab, index) => {
              const state = getMissionState(lab, completed, active?.id)
              return (
                <button
                  className={selected?.id === lab.id ? 'is-selected' : ''}
                  type="button"
                  key={lab.id}
                  aria-label={`เลือก ${lab.worldName} สถานะ ${STATE_LABELS[state]}`}
                  onClick={() => onSelect(lab.id)}
                >
                  <img className="mobile-island-thumb" src={LAB_ISLANDS[index]} alt="" />
                  <span aria-hidden="true">{index + 1}</span>
                  <strong>{lab.worldName}</strong>
                  <small>{STATE_LABELS[state]}</small>
                </button>
              )
            })}
            <button
              className={selectedIsFinal ? 'is-selected boss-path' : 'boss-path'}
              type="button"
              aria-label={`เลือก Boss Fortress สถานะ ${STATE_LABELS[bossState]}`}
              aria-disabled={!bossUnlocked || undefined}
              onClick={() => onSelect(finalProject.id)}
            >
              <img className="mobile-island-thumb" src={islandBoss} alt="" />
              <span aria-hidden="true">B</span>
              <strong>Boss Fortress</strong>
              <small>{STATE_LABELS[bossState]}</small>
            </button>
          </div>
        </div>
        <aside className="world-status-stack">
          <MissionCard
            mission={selected}
            completed={completed}
            finalMission={selectedIsFinal}
            locked={selectedIsFinal && !bossUnlocked}
            readiness={selectedIsFinal ? bossReadiness : null}
            onEnter={selectedIsFinal ? (bossUnlocked ? onEnterProject : undefined) : () => onEnterLab(selected.number - 1, 0)}
          />
          <TrainerStatus completedCount={cleared} total={total} xp={xp} />
        </aside>
      </div>
    </section>
  )
}
