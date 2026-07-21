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
  assert.match(html, /เลือก Input Forest/)
  assert.match(html, /สถานะ กำลังทำ/)
  assert.match(html, /เข้าสู่ Lab/)
  assert.match(html, /Boss Fortress/)
  const completedBossHtml = renderToStaticMarkup(React.createElement(WorldMap, {
    labs: [lab],
    progress: createProgressModel(['final-project']),
    selectedId: 'final-project',
    onSelect() {},
    onEnterLab() {},
    onEnterProject() {},
  }))
  assert.match(completedBossHtml, /เลือก Boss Fortress สถานะ ผ่านแล้ว/)
})
