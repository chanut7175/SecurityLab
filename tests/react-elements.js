import React from 'react'

export function findHostElements(root, predicate) {
  const matches = []

  function visit(node) {
    if (Array.isArray(node)) {
      node.forEach(visit)
      return
    }

    if (!React.isValidElement(node)) return

    if (typeof node.type === 'function') {
      visit(node.type(node.props))
      return
    }

    if (typeof node.type === 'string' && predicate(node)) matches.push(node)
    visit(node.props.children)
  }

  visit(root)
  return matches
}
