import { finalProject } from '../../data/course.js'

export const MAP_NODE_LAYOUT = Object.freeze([
  { key: 'lab-1', x: 2, y: 44, size: 21 },
  { key: 'lab-2', x: 17, y: 22, size: 20 },
  { key: 'lab-3', x: 33, y: 45, size: 22 },
  { key: 'lab-4', x: 49, y: 20, size: 20 },
  { key: 'lab-5', x: 64, y: 44, size: 21 },
  { key: 'boss', x: 79, y: 18, size: 20 },
])

export function getMissionState(lab, completed, activeLabId) {
  if (lab.exercises.every((exercise) => completed.has(exercise.id))) return 'completed'
  if (lab.id === activeLabId) return 'active'
  return 'available'
}

export function isBossUnlocked(labRecords, completed) {
  return labRecords.every((lab) =>
    lab.exercises.every((exercise) => completed.has(exercise.id)),
  )
}

export function getBossState(completed, unlocked) {
  if (!unlocked) return 'locked'
  if (completed.has(finalProject.id)) return 'completed'
  return 'available'
}

export function guardProjectView(requestedView, bossUnlocked) {
  if (requestedView === 'project' && !bossUnlocked) return 'map'
  return requestedView
}

export function getNextLabView(labIndex, labCount, bossUnlocked) {
  if (labIndex < labCount - 1) return 'lab'
  return guardProjectView('project', bossUnlocked)
}

export function createNextMissionHandler({
  labIndex,
  labCount,
  bossUnlocked,
  openLab,
  navigate,
}) {
  return function handleNextMission() {
    const nextView = getNextLabView(labIndex, labCount, bossUnlocked)
    if (nextView === 'lab') openLab(labIndex + 1, 0)
    else navigate(nextView)
  }
}
