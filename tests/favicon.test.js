import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('index declares the lightweight Secure Quest favicon', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  const icon = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8')

  assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg" \/>/)
  assert.match(icon, /<svg /)
  assert.ok(Buffer.byteLength(icon) < 2000)
})
