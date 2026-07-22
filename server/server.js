import { createApp } from './app.js'

const port = Number.parseInt(process.env.SECURE_QUEST_API_PORT ?? '5174', 10)
const host = process.env.SECURE_QUEST_API_HOST ?? '127.0.0.1'

const server = createApp().listen(port, host, () => {
  console.log(`Secure Quest training API ready at http://${host}:${port}`)
})

function shutdown() {
  server.close(() => process.exit(0))
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
