import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const assetNames = [
  'island1-transparent.png',
  'island2-transparent.png',
  'island3-transparent.png',
  'island4-transparent.png',
  'island5-transparent.png',
  'islandboss-transparent.png',
]

test('provides six local alpha-capable island assets at usable resolution', () => {
  for (const name of assetNames) {
    const bytes = readFileSync(new URL(`../src/imgs/map/${name}`, import.meta.url))
    assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], name)
    const width = bytes.readUInt32BE(16)
    const height = bytes.readUInt32BE(20)
    const colorType = bytes[25]
    assert.ok(width >= 768 && height >= 768, `${name}: ${width}x${height}`)
    assert.ok(colorType === 4 || colorType === 6, `${name}: PNG color type ${colorType} has no alpha`)
  }
})
