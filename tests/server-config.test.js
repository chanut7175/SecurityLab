import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const rootUrl = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, rootUrl), 'utf8')

test('backend defaults to port 5174 and a loopback host', () => {
  const server = read('server/server.js')
  assert.match(server, /SECURE_QUEST_API_PORT\s*\?\?\s*['"]5174['"]/)
  assert.match(server, /SECURE_QUEST_API_HOST\s*\?\?\s*['"]127\.0\.0\.1['"]/)
})

test('Vite proxies relative API requests to the training backend', () => {
  const vite = read('vite.config.js')
  assert.match(vite, /port:\s*5173/)
  assert.match(vite, /strictPort:\s*true/)
  assert.match(vite, /['"]\/api['"]\s*:\s*\{[\s\S]*target:\s*['"]http:\/\/127\.0\.0\.1:5174['"]/)
})

test('root scripts start the beginner client and keep the legacy API available', () => {
  const packageJson = JSON.parse(read('package.json'))
  assert.equal(packageJson.scripts['dev:client'], 'vite')
  assert.equal(packageJson.scripts['dev:server'], 'node --watch server/server.js')
  assert.equal(packageJson.scripts.start, 'node server/server.js')
  assert.equal(packageJson.scripts.dev, 'vite')
  assert.match(packageJson.scripts['dev:legacy'], /concurrently/)
  assert.ok(packageJson.dependencies.express)
  assert.ok(packageJson.devDependencies.concurrently)
})

test('ESLint applies Node globals to backend source files', () => {
  const eslint = read('eslint.config.js')
  assert.match(eslint, /files:\s*\[['"]server\/\*\*\/\*\.js['"]\]/)
  assert.match(eslint, /files:\s*\[['"]server\/\*\*\/\*\.js['"]\][\s\S]*globals:\s*globals\.node/)
})
