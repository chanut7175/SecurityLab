import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('index declares the Secure Quest PNG favicon', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')

  assert.match(
    html,
    /<link rel="icon" type="image\/png" href="\/src\/imgs\/SClogo1\.png" \/>/,
  )
})
