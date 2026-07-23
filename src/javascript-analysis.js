import { parse } from 'acorn'

export function analyzeJavaScript(source) {
  const comments = []

  try {
    const ast = parse(source, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      ranges: true,
      onComment: comments,
    })

    return { ok: true, ast, comments }
  } catch (error) {
    return {
      ok: false,
      error: {
        message: error.message,
        line: error.loc?.line ?? null,
        column: error.loc?.column ?? null,
      },
      comments,
    }
  }
}

export function walkAst(node, visit, parent = null) {
  if (!node || typeof node !== 'object') return
  if (typeof node.type === 'string') visit(node, parent)

  for (const [key, value] of Object.entries(node)) {
    if (['parent', 'loc', 'range', 'start', 'end'].includes(key)) continue
    if (Array.isArray(value)) {
      value.forEach((child) => walkAst(child, visit, node))
    } else if (value && typeof value.type === 'string') {
      walkAst(value, visit, node)
    }
  }
}

function identifierRoot(node) {
  if (node?.type === 'Identifier') return node.name
  if (node?.type === 'MemberExpression') return identifierRoot(node.object)
  return null
}

function memberPath(node) {
  if (node?.type === 'Identifier') {
    return { path: node.name, root: node.name, dynamic: false }
  }
  if (node?.type !== 'MemberExpression') return null

  const object = memberPath(node.object)
  const root = object?.root ?? identifierRoot(node.object)
  if (!root) return null

  if (node.computed && node.property?.type !== 'Literal') {
    return { path: null, root, dynamic: true }
  }

  const property = node.computed ? node.property.value : node.property.name
  if (typeof property !== 'string' || object?.dynamic) {
    return { path: null, root, dynamic: true }
  }

  return {
    path: `${object.path}.${property}`,
    root,
    dynamic: false,
  }
}

export function collectMemberAccesses(ast) {
  const accesses = []

  walkAst(ast, (node, parent) => {
    if (node.type !== 'MemberExpression') return
    if (parent?.type === 'MemberExpression' && parent.object === node) return

    const access = memberPath(node)
    if (!access) return
    accesses.push({
      ...access,
      calledAsMethod: parent?.type === 'CallExpression' && parent.callee === node,
      start: node.start,
      end: node.end,
    })
  })

  return accesses
}
