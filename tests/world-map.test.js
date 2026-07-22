import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { finalProject, labs } from '../src/data/course.js'
import { createProgressModel } from '../src/progress.js'
import { getMissionState } from '../src/components/game/map-model.js'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { findHostElements } from './react-elements.js'

let server
let WorldMap

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  ;({ default: WorldMap } = await server.ssrLoadModule('/src/components/game/WorldMap.jsx'))
})

after(async () => server?.close())

const lab = {
  id: 'input-guardian',
  number: 1,
  title: 'Input Guardian',
  worldName: 'Input Forest',
  biome: 'input',
  exercises: [{ id: '1-1' }, { id: '1-2' }],
  skills: [],
  description: 'demo',
}

const labProgressIds = labs.flatMap((item) =>
  item.exercises.map((exercise) => exercise.id),
)

test('derives accessible mission states without hard locks', () => {
  assert.equal(getMissionState(lab, new Set(['1-1', '1-2']), 'other'), 'completed')
  assert.equal(getMissionState(lab, new Set(), lab.id), 'active')
  assert.equal(getMissionState(lab, new Set(), 'other'), 'available')
  assert.deepEqual(labs.map((item) => [item.biome, item.worldName]), [
    ['input', 'Untrusted Input'],
    ['identity', 'Authentication'],
    ['access', 'Authorization & Access Control'],
    ['session', 'Session, Cookie & CSRF'],
    ['operations', 'Secure Configuration'],
  ])
  assert.equal(finalProject.biome, 'boss')
  assert.equal(finalProject.worldName, 'Boss Fortress')
  assert.deepEqual(finalProject.skills, ['Session', 'Authentication', 'Authorization', 'Safe failure'])
})

test('renders mission nodes and selected mission details', () => {
  const html = renderToStaticMarkup(React.createElement(WorldMap, {
    labs: [lab],
    progress: createProgressModel({}),
    selectedId: lab.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /Cyber Archipelago/)
  assert.match(html, /class="island-map"/)
  assert.match(html, /เลือก Input Forest/)
  assert.match(html, /สถานะ กำลังทำ/)
  assert.match(html, /เข้าสู่ Learning Hub/)
  assert.match(html, /Boss Fortress/)
  const completedBossHtml = renderToStaticMarkup(React.createElement(WorldMap, {
    labs,
    progress: createProgressModel({ completedLabs: [...labProgressIds, 'final-project'] }),
    selectedId: 'final-project',
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(completedBossHtml, /เลือก Boss Fortress สถานะ ผ่านแล้ว/)
})

test('renders the ocean, five Lab islands, and a locked Boss island', () => {
  const html = renderToStaticMarkup(React.createElement(WorldMap, {
    labs,
    progress: createProgressModel({}),
    selectedId: finalProject.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /bgwater\.png/)
  for (let number = 1; number <= 5; number += 1) {
    assert.match(html, new RegExp(`island${number}-desktop\\.webp`))
    assert.match(html, new RegExp(`island${number}-thumb\\.webp`))
  }
  assert.match(html, /islandboss-desktop\.webp/)
  assert.match(html, /islandboss-thumb\.webp/)
  assert.match(html, /เลือก Boss Fortress สถานะ ล็อกอยู่/)
  assert.match(html, /aria-disabled="true"/)
  assert.match(html, /ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก/)
  assert.match(html, /disabled=""/)
})

test('unlocks the Boss entry after exactly 25 Lab exercises', () => {
  const html = renderToStaticMarkup(React.createElement(WorldMap, {
    labs,
    progress: createProgressModel({ completedLabs: labProgressIds }),
    selectedId: finalProject.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /เลือก Boss Fortress สถานะ พร้อมเล่น/)
  assert.doesNotMatch(html, /ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก/)
  assert.match(html, />เข้าสู่ Final Boss</)
})

function worldMapElement({ completedIds, selectedId = finalProject.id, onSelect, onEnterProject, labRecords = labs }) {
  return React.createElement(WorldMap, {
    labs: labRecords,
    progress: createProgressModel({ completedLabs: completedIds }),
    selectedId,
    onSelect,
    onEnterLab() {},
    onEnterProject,
  })
}

test('locked desktop/mobile Boss selection never enters through the Mission Card', () => {
  const selections = []
  let projectEntries = 0
  const root = worldMapElement({
    completedIds: [],
    onSelect: (id) => selections.push(id),
    onEnterProject: () => { projectEntries += 1 },
  })
  const buttons = findHostElements(root, (element) => element.type === 'button')
  const bossSelectors = buttons.filter((element) =>
    element.props['aria-label'] === 'เลือก Boss Fortress สถานะ ล็อกอยู่',
  )
  const entry = buttons.find((element) => element.props.className?.includes('enter-mission'))

  assert.equal(bossSelectors.length, 2, 'desktop island and mobile row both select the Boss card')
  bossSelectors.forEach((button) => button.props.onClick())
  entry.props.onClick?.()
  assert.deepEqual(selections, [finalProject.id, finalProject.id])
  assert.equal(entry.props.disabled, true)
  assert.equal(projectEntries, 0)
})

test('unlocked desktop/mobile Boss selection enters through the Mission Card callback', () => {
  const selections = []
  let projectEntries = 0
  const root = worldMapElement({
    completedIds: labProgressIds,
    onSelect: (id) => selections.push(id),
    onEnterProject: () => { projectEntries += 1 },
  })
  const buttons = findHostElements(root, (element) => element.type === 'button')
  const bossSelectors = buttons.filter((element) =>
    element.props['aria-label'] === 'เลือก Boss Fortress สถานะ พร้อมเล่น',
  )
  const entry = buttons.find((element) => element.props.className?.includes('enter-mission'))

  assert.equal(bossSelectors.length, 2, 'desktop island and mobile row both select the Boss card')
  bossSelectors.forEach((button) => button.props.onClick())
  assert.deepEqual(selections, [finalProject.id, finalProject.id])
  assert.equal(entry.props.disabled, false)
  entry.props.onClick()
  assert.equal(projectEntries, 1)
})

test('derives locked Boss readiness total from the supplied Lab records', () => {
  const html = renderToStaticMarkup(worldMapElement({
    completedIds: [],
    labRecords: [lab],
    onSelect() {},
    onEnterProject() {},
  }))

  assert.match(html, /ผ่านแล้ว 0 จาก 2 ภารกิจ/)
  assert.match(html, />0\/2 COMPLETE</)
  assert.doesNotMatch(html, />0\/25 COMPLETE</)
})

test('uses responsive WebP variants with lazy asynchronous image work', () => {
  const root = worldMapElement({
    completedIds: [],
    onSelect() {},
    onEnterProject() {},
  })
  const images = findHostElements(root, (element) =>
    element.type === 'img' && element.props.src.includes('/imgs/map/island'),
  )
  const desktop = images.filter((image) => image.props.src.includes('-desktop.webp'))
  const thumbnails = images.filter((image) => image.props.src.includes('-thumb.webp'))

  assert.equal(desktop.length, 6)
  assert.equal(thumbnails.length, 6)
  for (const image of images) {
    assert.equal(image.props.loading, 'lazy')
    assert.equal(image.props.decoding, 'async')
  }
})

test('renders five independently animated route segments', () => {
  const html = renderToStaticMarkup(worldMapElement({
    completedIds: [],
    onSelect() {},
    onEnterProject() {},
  }))

  assert.equal((html.match(/class="island-route"/g) ?? []).length, 5)
})
