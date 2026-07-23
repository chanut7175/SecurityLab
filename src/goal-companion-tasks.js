const GUIDANCE_LEVELS = new Set([
  'guided',
  'supported',
  'applied',
  'combined',
  'independent',
])

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function cleanPaths(value) {
  return Array.isArray(value) ? value.filter((path) => cleanText(path)) : []
}

function readMarkers(starterCode) {
  const markers = []
  const counts = new Map()

  for (const line of String(starterCode ?? '').split(/\r?\n/)) {
    const match = line.match(/\/\/\s*TODO\(([^)]+)\):/)
    if (!match) continue

    const id = cleanText(match[1])
    const marker = {
      id,
      unsafeCode: cleanText(line.slice(0, match.index)),
    }
    markers.push(marker)
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }

  return markers.filter((marker) => marker.id && counts.get(marker.id) === 1)
}

function fallbackPrompt(guidanceLevel, securityRole, requiredPaths) {
  const role = cleanText(securityRole) || 'ทำให้ Security decision ปลอดภัย'
  const paths = requiredPaths.join(', ')
  const dataCategories = [...new Set(requiredPaths.map((path) => (
    cleanText(path).split(/[.[\]]/)[0]
  )).filter(Boolean))]
  const categoryHint = dataCategories.length > 0
    ? dataCategories.join(', ')
    : 'ข้อมูลที่เกี่ยวข้อง'

  if (guidanceLevel === 'guided') {
    const dataHint = paths ? ` โดยใช้ ${paths}` : ''
    return `Starter ยังไม่บังคับกฎ “${role}” โค้ดบรรทัดนี้ควรเปลี่ยนอย่างไร${dataHint}?`
  }
  if (guidanceLevel === 'supported') {
    return `ข้อมูลที่ประกาศไว้ส่วนใดควรถูกใช้เพื่อ${role}?`
  }
  if (guidanceLevel === 'applied') {
    return `ตรวจข้อมูลกลุ่ม ${categoryHint}: Starter ตัดสินใจเรื่อง “${role}” ไม่ปลอดภัยอย่างไร?`
  }
  if (guidanceLevel === 'combined') {
    return `หากไม่แก้ Starter จะไม่บังคับ policy “${role}” จุดนี้ควรเปลี่ยน decision อย่างไร?`
  }
  return `ปรับจุดนี้ให้${role}`
}

export function buildGoalCompanionTasks(challenge = {}) {
  const regions = Array.isArray(challenge.editableRegions) ? challenge.editableRegions : []
  if (regions.length === 0) return []

  const regionCounts = new Map()
  for (const region of regions) {
    const id = cleanText(region?.id)
    regionCounts.set(id, (regionCounts.get(id) ?? 0) + 1)
  }

  const regionById = new Map(regions.map((region) => [cleanText(region?.id), region]))
  const rawLevel = cleanText(challenge.progressionLevel)
  const guidanceLevel = GUIDANCE_LEVELS.has(rawLevel) ? rawLevel : 'independent'
  const coachEdits = challenge.coach?.edits
  const overrides = coachEdits && typeof coachEdits === 'object' ? coachEdits : {}

  return readMarkers(challenge.starterCode)
    .filter((marker) => regionCounts.get(marker.id) === 1 && regionById.has(marker.id))
    .map((marker, index) => {
      const region = regionById.get(marker.id)
      const override = overrides[marker.id]
      const metadata = override && typeof override === 'object' ? override : {}
      const securityRole = cleanText(region.securityRole)
      const requiredPaths = cleanPaths(region.requiredPaths)
      const unsafeCode = cleanText(metadata.unsafeCode) || marker.unsafeCode
      const prompt = cleanText(metadata.prompt)
        || fallbackPrompt(guidanceLevel, securityRole, requiredPaths)

      return {
        id: marker.id,
        number: index + 1,
        securityRole,
        requiredPaths,
        unsafeCode,
        prompt,
        guidanceLevel,
      }
    })
}
