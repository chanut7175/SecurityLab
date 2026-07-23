import { analyzeJavaScript } from './javascript-analysis.js'

const MARKER_PATTERN = /TODO\(([^)]+)\):/
const METADATA_KEYS = new Set(['start', 'end', 'range', 'loc', 'raw'])

function isAstNode(value) {
  return Boolean(value) && typeof value === 'object' && typeof value.type === 'string'
}

function childPath(parentPath, key, index) {
  const segment = index === undefined ? key : `${key}[${index}]`
  return parentPath ? `${parentPath}.${segment}` : segment
}

function collectNodes(node, path = '', records = []) {
  if (!isAstNode(node)) return records
  records.push({ node, path })

  for (const [key, value] of Object.entries(node)) {
    if (METADATA_KEYS.has(key)) continue
    if (Array.isArray(value)) {
      value.forEach((child, index) => {
        if (isAstNode(child)) collectNodes(child, childPath(path, key, index), records)
      })
    } else if (isAstNode(value)) {
      collectNodes(value, childPath(path, key), records)
    }
  }

  return records
}

function isStatement(node) {
  return node.type.endsWith('Statement')
    || node.type.endsWith('Declaration')
    || node.type === 'VariableDeclaration'
}

function expressionForStatement(statement) {
  if (statement.type === 'VariableDeclaration' && statement.declarations.length === 1) {
    return statement.declarations[0].init
  }
  if (statement.type === 'ReturnStatement') return statement.argument
  if (statement.type === 'ExpressionStatement') {
    return statement.expression.type === 'AssignmentExpression'
      ? statement.expression.right
      : statement.expression
  }
  return null
}

function sameLineBeforeComment(source, node, comment) {
  return node.end <= comment.start && !source.slice(node.end, comment.start).includes('\n')
}

function bindMarker({ source, comment, kind, records }) {
  const candidates = kind === 'property-value'
    ? records.filter(({ node }) => node.type === 'Property')
    : records.filter(({ node }) => isStatement(node))
  const nearest = candidates
    .filter(({ node }) => sameLineBeforeComment(source, node, comment))
    .sort((left, right) => right.node.end - left.node.end)[0]

  if (!nearest) return null
  if (kind === 'statement') return nearest

  const target = kind === 'property-value'
    ? nearest.node.value
    : expressionForStatement(nearest.node)
  if (!target) return null
  return records.find(({ node }) => node === target) ?? null
}

function normalizeAst(value, path = '', replacements = new Map()) {
  if (replacements.has(path)) {
    return { type: 'EditableRegion', id: replacements.get(path) }
  }
  if (Array.isArray(value)) {
    return value.map((item, index) => normalizeAst(item, `${path}[${index}]`, replacements))
  }
  if (!value || typeof value !== 'object') return value

  return Object.keys(value).sort().reduce((result, key) => {
    if (METADATA_KEYS.has(key)) return result
    const nextPath = path ? `${path}.${key}` : key
    result[key] = normalizeAst(value[key], nextPath, replacements)
    return result
  }, {})
}

function sameAst(left, right) {
  return JSON.stringify(normalizeAst(left)) === JSON.stringify(normalizeAst(right))
}

function parseMarkers(analysis) {
  return analysis.comments.flatMap((comment) => {
    const match = comment.value.match(MARKER_PATTERN)
    return match ? [{ id: match[1], comment }] : []
  })
}

export function validateEditableRegions({ starterCode, solution, editableRegions = [] }) {
  const errors = []
  const starterAnalysis = analyzeJavaScript(starterCode)
  const solutionAnalysis = analyzeJavaScript(solution)

  if (!starterAnalysis.ok) errors.push(`Starter syntax error: ${starterAnalysis.error.message}`)
  if (!solutionAnalysis.ok) errors.push(`Solution syntax error: ${solutionAnalysis.error.message}`)
  if (!starterAnalysis.ok || !solutionAnalysis.ok) {
    return { valid: false, errors, starterRegions: [], solutionRegions: [] }
  }

  const regionById = new Map(editableRegions.map((region) => [region.id, region]))
  const markers = parseMarkers(starterAnalysis)
  const solutionMarkers = parseMarkers(solutionAnalysis)
  const markerIds = new Set()
  const starterNodes = collectNodes(starterAnalysis.ast)
  const solutionNodes = collectNodes(solutionAnalysis.ast)
  const solutionByPath = new Map(solutionNodes.map((record) => [record.path, record]))
  const starterRegions = []
  const solutionRegions = []

  if (solutionMarkers.length > 0) errors.push('Solution contains an unresolved TODO marker')

  for (const marker of markers) {
    if (markerIds.has(marker.id)) {
      errors.push(`Starter contains duplicate marker ${marker.id}`)
      continue
    }
    markerIds.add(marker.id)

    const metadata = regionById.get(marker.id)
    if (!metadata) {
      errors.push(`Starter references unknown editable region ${marker.id}`)
      continue
    }

    const starterRecord = bindMarker({
      source: starterCode,
      comment: marker.comment,
      kind: metadata.kind,
      records: starterNodes,
    })
    if (!starterRecord) {
      errors.push(`Cannot bind marker ${marker.id} to a ${metadata.kind} node`)
      continue
    }

    const solutionRecord = solutionByPath.get(starterRecord.path)
    if (!solutionRecord) {
      errors.push(`Solution is missing structural address for ${marker.id}`)
      continue
    }

    starterRegions.push({ id: marker.id, path: starterRecord.path, node: starterRecord.node })
    solutionRegions.push({ id: marker.id, path: starterRecord.path, node: solutionRecord.node })
    if (sameAst(starterRecord.node, solutionRecord.node)) {
      errors.push(`Solution must change editable region ${marker.id}`)
    }
  }

  for (const region of editableRegions) {
    if (!markerIds.has(region.id)) errors.push(`Starter is missing marker ${region.id}`)
  }

  const starterReplacements = new Map(starterRegions.map((region) => [region.path, region.id]))
  const solutionReplacements = new Map(solutionRegions.map((region) => [region.path, region.id]))
  const starterScaffold = normalizeAst(starterAnalysis.ast, '', starterReplacements)
  const solutionScaffold = normalizeAst(solutionAnalysis.ast, '', solutionReplacements)

  if (JSON.stringify(starterScaffold) !== JSON.stringify(solutionScaffold)) {
    errors.push('Solution changes code outside editable regions')
  }

  return {
    valid: errors.length === 0,
    errors,
    starterRegions,
    solutionRegions,
  }
}
