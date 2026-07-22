import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

import { labs } from '../src/data/course.js'

let server
let IslandHub
let TheoryPanel
let QuizPanelView
let QuestHeader

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  })
  ;({ default: IslandHub } = await server.ssrLoadModule('/src/components/game/IslandHub.jsx'))
  ;({ default: TheoryPanel } = await server.ssrLoadModule('/src/components/game/TheoryPanel.jsx'))
  ;({ QuizPanelView } = await server.ssrLoadModule('/src/components/game/QuizPanel.jsx'))
  ;({ default: QuestHeader } = await server.ssrLoadModule('/src/components/game/QuestHeader.jsx'))
})

after(async () => server?.close())

test('Learning Hub exposes Overview, Theory, Quiz, and Lab without gating tabs', () => {
  const html = renderToStaticMarkup(React.createElement(IslandHub, {
    island: labs[0],
    activeTab: 'overview',
    onTabChange: () => {},
    labDone: 0,
    quizScore: 0,
  }, React.createElement('p', null, 'Hub content')))

  assert.match(html, /Overview/)
  assert.match(html, /Theory/)
  assert.match(html, /Quiz/)
  assert.match(html, /Lab/)
  assert.match(html, /role="tablist"/)
  assert.doesNotMatch(html, /disabled/)
})

test('Theory renders every section and a Common Mistakes review', () => {
  const island = labs[0]
  const html = renderToStaticMarkup(React.createElement(TheoryPanel, { island }))

  for (const section of island.theory.sections) assert.match(html, new RegExp(section.title))
  for (const mistake of island.commonMistakes) assert.match(html, new RegExp(mistake.title))
  assert.match(html, /Common Mistakes/)
  assert.match(html, /ไม่บังคับ/)
})

test('Quiz has four accessible choices, explicit checking, feedback, and 4/5 pass status', () => {
  const island = labs[0]
  const question = island.quiz[0]
  const html = renderToStaticMarkup(React.createElement(QuizPanelView, {
    island,
    questionIndex: 0,
    selectedChoiceId: question.correctChoiceId,
    checked: true,
    bestScore: 4,
    onSelect: () => {},
    onCheck: () => {},
    onRetry: () => {},
    onNavigate: () => {},
  }))

  assert.equal((html.match(/type="radio"/g) ?? []).length, 4)
  assert.match(html, /ตรวจคำตอบ/)
  assert.match(html, /ผ่าน Quiz แล้ว/)
  assert.match(html, /4\/5/)
  assert.match(html, new RegExp(question.choices[0].feedback))
})

test('marks exactly one selected Lab exercise as the current step', () => {
  const lab = labs[0]
  const html = renderToStaticMarkup(React.createElement(QuestHeader, {
    lab,
    exerciseIndex: 1,
    completed: new Set([lab.exercises[1].id]),
    selectExercise: () => {},
    onBack: () => {},
  }))

  assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1)
  assert.match(html, /class="active"[^>]*aria-current="step"/)
})
