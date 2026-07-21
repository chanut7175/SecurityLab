import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { finalProject, labs } from '../src/data/course.js'
import { createProgressModel } from '../src/progress.js'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let WorldMap
let getMissionState

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  ;({ default: WorldMap, getMissionState } = await server.ssrLoadModule('/src/components/game/WorldMap.jsx'))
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
    ['input', 'Input Forest'],
    ['identity', 'Identity City'],
    ['access', 'Access Arena'],
    ['session', 'Session Harbor'],
    ['ops', 'Ops Observatory'],
  ])
  assert.equal(finalProject.biome, 'boss')
  assert.equal(finalProject.worldName, 'Boss Fortress')
  assert.deepEqual(finalProject.skills, ['Session', 'Authentication', 'Authorization', 'Safe failure'])
})

test('renders mission nodes and selected mission details', () => {
  const html = renderToStaticMarkup(React.createElement(WorldMap, {
    labs: [lab],
    progress: createProgressModel([]),
    selectedId: lab.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /Cyber Archipelago/)
  assert.match(html, /class="island-map"/)
  assert.match(html, /เลือก Input Forest/)
  assert.match(html, /สถานะ กำลังทำ/)
  assert.match(html, /เข้าสู่ Lab/)
  assert.match(html, /Boss Fortress/)
  const completedBossHtml = renderToStaticMarkup(React.createElement(WorldMap, {
    labs,
    progress: createProgressModel([...labProgressIds, 'final-project']),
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
    progress: createProgressModel([]),
    selectedId: finalProject.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /bgwater\.png/)
  for (let number = 1; number <= 5; number += 1) {
    assert.match(html, new RegExp(`island${number}-transparent\\.png`))
  }
  assert.match(html, /islandboss-transparent\.png/)
  assert.match(html, /เลือก Boss Fortress สถานะ ล็อกอยู่/)
  assert.match(html, /aria-disabled="true"/)
  assert.match(html, /ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก/)
  assert.match(html, /disabled=""/)
})

test('unlocks the Boss entry after exactly 25 Lab exercises', () => {
  const html = renderToStaticMarkup(React.createElement(WorldMap, {
    labs,
    progress: createProgressModel(labProgressIds),
    selectedId: finalProject.id,
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(html, /เลือก Boss Fortress สถานะ พร้อมเล่น/)
  assert.doesNotMatch(html, /ผ่าน Lab 1–5 ให้ครบเพื่อปลดล็อก/)
  assert.match(html, />เข้าสู่ Final Boss</)
})
