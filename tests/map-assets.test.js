import test from 'node:test'
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'
import { build } from 'vite'

const immutableHashes = {
  'bgwater.png': '25121adf5b5d52f680863870d4917638bbd9793cd69949862d9b5c5fac92f0d6',
  'island1.png': '46bd3fc95b30b7aeb6e516260fc69181305961a42a5ba3394b6feb4f1f2a65f9',
  'island2.png': '55ce85db68673981125925025091f59a5384c269e976f58ddf7d484c18e1cf10',
  'island3.png': '501f24789d3b0988f8dd932b7039eb6377cc85a542a9059e53ab4fa1f6397edb',
  'island4.png': '44b63c9f5497b0c749a850a0caae1269b3df76213d583ece0855175eeb36b7e0',
  'island5.png': 'a2599be27a0af261d4eeda1845f407af06bac664a7d14cb81b40932fc024d3d6',
  'islandboss.png': 'fbe535a61d04c2c6e06f3dc88f5ea808e11eca6f3b3f3c94aa23e52cda020a92',
  'map/island1-transparent.png': '80fdaedc3640435c9b8c004df98599c45526a871bf1f65d221dfc4d4025a264d',
  'map/island2-transparent.png': 'e57f71fec0e10965854ad26cee5fc1fa975be7ef0d57e87d653f1013557afb7e',
  'map/island3-transparent.png': 'fdd77e004f5f15561126d7047e53aad09cb5f1dbadab6329407606ece6b3d98b',
  'map/island4-transparent.png': 'e31b3fcdb7279fab5fb83a4c234c1632f22598cee614e06feef9e8d069db1d3e',
  'map/island5-transparent.png': 'bfddf01fa0a38e2c656ef3cccfccc05189f180bb20740fe1f90b7d33eed47c4c',
  'map/islandboss-transparent.png': 'e332aa63dab0704ca8849928a28da503651ff1a95c8831071b632b0c2b00cf17',
}

const cleanedNames = [
  'island1-transparent.png',
  'island2-transparent.png',
  'island3-transparent.png',
  'island4-transparent.png',
  'island5-transparent.png',
  'islandboss-transparent.png',
]

const optimizedDimensions = {
  'island1-desktop.webp': [512, 512],
  'island2-desktop.webp': [512, 512],
  'island3-desktop.webp': [512, 512],
  'island4-desktop.webp': [512, 512],
  'island5-desktop.webp': [512, 512],
  'islandboss-desktop.webp': [512, 341],
  'island1-thumb.webp': [96, 96],
  'island2-thumb.webp': [96, 96],
  'island3-thumb.webp': [96, 96],
  'island4-thumb.webp': [96, 96],
  'island5-thumb.webp': [96, 96],
  'islandboss-thumb.webp': [96, 64],
}

function assetUrl(relativePath) {
  return new URL('../src/imgs/' + relativePath, import.meta.url)
}

function paeth(left, up, upperLeft) {
  const estimate = left + up - upperLeft
  const leftDistance = Math.abs(estimate - left)
  const upDistance = Math.abs(estimate - up)
  const upperLeftDistance = Math.abs(estimate - upperLeft)
  if (leftDistance <= upDistance && leftDistance <= upperLeftDistance) return left
  return upDistance <= upperLeftDistance ? up : upperLeft
}

function decodeRgbaPng(bytes) {
  assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])
  let offset = 8
  let header
  const compressed = []

  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset)
    const type = bytes.toString('ascii', offset + 4, offset + 8)
    const data = bytes.subarray(offset + 8, offset + 8 + length)
    if (type === 'IHDR') header = data
    if (type === 'IDAT') compressed.push(data)
    offset += length + 12
    if (type === 'IEND') break
  }

  assert.ok(header, 'PNG must contain IHDR')
  const width = header.readUInt32BE(0)
  const height = header.readUInt32BE(4)
  assert.equal(header[8], 8, 'decoder contract requires 8-bit PNG')
  assert.equal(header[9], 6, 'decoder contract requires RGBA PNG')
  assert.equal(header[12], 0, 'decoder contract requires non-interlaced PNG')

  const bytesPerPixel = 4
  const rowBytes = width * bytesPerPixel
  const filtered = inflateSync(Buffer.concat(compressed))
  const rgba = Buffer.alloc(rowBytes * height)
  let inputOffset = 0

  for (let y = 0; y < height; y += 1) {
    const filter = filtered[inputOffset]
    inputOffset += 1
    const rowOffset = y * rowBytes
    const previousRowOffset = rowOffset - rowBytes

    for (let x = 0; x < rowBytes; x += 1) {
      const raw = filtered[inputOffset]
      inputOffset += 1
      const left = x >= bytesPerPixel ? rgba[rowOffset + x - bytesPerPixel] : 0
      const up = y > 0 ? rgba[previousRowOffset + x] : 0
      const upperLeft = y > 0 && x >= bytesPerPixel
        ? rgba[previousRowOffset + x - bytesPerPixel]
        : 0
      let predictor = 0
      if (filter === 1) predictor = left
      else if (filter === 2) predictor = up
      else if (filter === 3) predictor = Math.floor((left + up) / 2)
      else if (filter === 4) predictor = paeth(left, up, upperLeft)
      else assert.equal(filter, 0, 'unsupported PNG filter ' + filter)
      rgba[rowOffset + x] = (raw + predictor) & 0xff
    }
  }

  return { width, height, rgba }
}

function readWebpDimensions(bytes) {
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  let offset = 12

  while (offset + 8 <= bytes.length) {
    const type = bytes.toString('ascii', offset, offset + 4)
    const length = bytes.readUInt32LE(offset + 4)
    const dataOffset = offset + 8
    if (type === 'VP8X') {
      return [bytes.readUIntLE(dataOffset + 4, 3) + 1, bytes.readUIntLE(dataOffset + 7, 3) + 1]
    }
    if (type === 'VP8 ') {
      return [bytes.readUInt16LE(dataOffset + 6) & 0x3fff, bytes.readUInt16LE(dataOffset + 8) & 0x3fff]
    }
    if (type === 'VP8L') {
      const bits = bytes.readUInt32LE(dataOffset + 1)
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]
    }
    offset = dataOffset + length + (length % 2)
  }

  assert.fail('WebP dimension chunk not found')
}

test('preserves the immutable source and cleaned PNG byte hashes', () => {
  for (const [relativePath, expectedHash] of Object.entries(immutableHashes)) {
    const bytes = readFileSync(assetUrl(relativePath))
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expectedHash, relativePath)
  }
})

test('proves every cleaned island contains transparent and opaque pixels', () => {
  for (const name of cleanedNames) {
    const { width, height, rgba } = decodeRgbaPng(readFileSync(assetUrl('map/' + name)))
    let transparent = false
    let opaque = false
    for (let offset = 3; offset < rgba.length && !(transparent && opaque); offset += 4) {
      if (rgba[offset] === 0) transparent = true
      if (rgba[offset] === 255) opaque = true
    }
    assert.ok(width >= 768 && height >= 768, name + ': ' + width + 'x' + height)
    assert.ok(transparent, name + ' must contain a fully transparent pixel')
    assert.ok(opaque, name + ' must contain a fully opaque pixel')
  }
})

test('provides deterministic WebP desktop and 42px-class thumbnail variants', () => {
  for (const [name, dimensions] of Object.entries(optimizedDimensions)) {
    const bytes = readFileSync(assetUrl('map/' + name))
    assert.deepEqual(readWebpDimensions(bytes), dimensions, name)
  }
})

test('keeps the emitted runtime map image payload below 2.5 MiB', async () => {
  const projectRoot = fileURLToPath(new URL('..', import.meta.url))
  const output = await build({
    root: projectRoot,
    configFile: fileURLToPath(new URL('../vite.config.js', import.meta.url)),
    logLevel: 'silent',
    build: { write: false },
  })
  const entries = (Array.isArray(output) ? output : [output]).flatMap((bundle) => bundle.output)
  const mapAssets = entries.filter((entry) =>
    entry.type === 'asset'
      && /(?:bgwater|island(?:[1-5]|boss)).*\.(?:png|webp)$/.test(entry.fileName),
  )
  const totalBytes = mapAssets.reduce((total, entry) =>
    total + (typeof entry.source === 'string' ? Buffer.byteLength(entry.source) : entry.source.byteLength),
  0)

  assert.equal(mapAssets.length, 13, mapAssets.map((entry) => entry.fileName).join(', '))
  assert.ok(totalBytes <= 2.5 * 1024 * 1024, 'map assets emit ' + totalBytes + ' bytes')
})
