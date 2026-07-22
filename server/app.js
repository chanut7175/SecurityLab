import { randomUUID } from 'node:crypto'
import express from 'express'

import { createInitialData, resetData, verifyMockLogin } from './data.js'

const GENERIC_LOGIN_ERROR = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'

function validShortText(value, maximum) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maximum
}

export function apiErrorHandler(error, request, response, next) {
  void request
  void next
  if (error instanceof SyntaxError && Object.hasOwn(error, 'body')) {
    return response.status(400).json({ ok: false, error: 'รูปแบบข้อมูลไม่ถูกต้อง' })
  }
  return response.status(500).json({ ok: false, error: 'ระบบจำลองขัดข้อง กรุณาลองใหม่' })
}

export function createApp({ state = createInitialData() } = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))

  app.get('/api/health', (request, response) => {
    void request
    response.json({ ok: true, service: 'secure-quest-training-api' })
  })

  app.post('/api/login', (request, response) => {
    const user = verifyMockLogin(state.users, request.body?.username, request.body?.password)
    if (!user) return response.status(401).json({ ok: false, error: GENERIC_LOGIN_ERROR })
    return response.json({ ok: true, user })
  })

  app.get('/api/documents/:id', (request, response) => {
    const document = state.documents.find((candidate) => candidate.id === request.params.id)
    if (!document) return response.status(404).json({ ok: false, error: 'ไม่พบเอกสารจำลอง' })
    return response.json({ ok: true, document })
  })

  app.get('/api/comments', (request, response) => {
    void request
    response.json({ ok: true, comments: state.comments })
  })

  app.post('/api/comments', (request, response) => {
    const author = request.body?.author
    const text = request.body?.text
    if (!validShortText(author, 40) || !validShortText(text, 500)) {
      return response.status(400).json({ ok: false, error: 'กรอกชื่อและข้อความให้ถูกต้อง' })
    }
    const comment = { id: randomUUID(), author: author.trim(), text: text.trim() }
    state.comments.push(comment)
    return response.status(201).json({ ok: true, comment })
  })

  app.post('/api/reset', (request, response) => {
    void request
    resetData(state)
    response.json({ ok: true })
  })

  app.use('/api', (request, response) => {
    void request
    response.status(404).json({ ok: false, error: 'ไม่พบ API ที่เรียก' })
  })
  app.use(apiErrorHandler)

  return app
}
