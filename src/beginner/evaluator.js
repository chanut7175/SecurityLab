import { parse } from 'acorn'
import { getSyntaxDiagnostic } from './syntax-help.js'

const MAX_SOURCE_LENGTH = 6000
const MAX_STEPS = 2000
const UNSAFE_KEYS = new Set(['__proto__', 'prototype', 'constructor'])

class LessonSyntaxError extends Error {}

function unsupported(node) {
  throw new LessonSyntaxError(`บทเรียนนี้ยังใช้ ${node.type} ไม่ได้ ลองใช้ตัวแปร, if และ return ตามตัวอย่าง`)
}

function propertyName(node, scope, budget) {
  const key = node.computed ? expression(node.property, scope, budget) : node.property.name
  if (UNSAFE_KEYS.has(String(key))) throw new LessonSyntaxError('ชื่อนี้ใช้ในบทเรียนไม่ได้')
  return key
}

function expression(node, scope, budget) {
  budget.steps += 1
  if (budget.steps > MAX_STEPS) throw new LessonSyntaxError('โค้ดทำงานนานเกินไป ลองเขียนให้สั้นลง')

  switch (node.type) {
    case 'Literal':
      if (node.regex || node.bigint !== undefined) return unsupported(node)
      return node.value
    case 'Identifier':
      if (Object.hasOwn(scope, node.name)) return scope[node.name]
      if (node.name === 'undefined') return undefined
      throw new LessonSyntaxError(`ไม่รู้จักตัวแปร ${node.name} ลองดูชื่อข้อมูลที่โจทย์ให้`)
    case 'ArrayExpression':
      return node.elements.map((item) => item ? expression(item, scope, budget) : undefined)
    case 'ObjectExpression': {
      const result = {}
      for (const property of node.properties) {
        if (property.type !== 'Property' || property.kind !== 'init' || property.method) unsupported(property)
        const key = property.computed
          ? expression(property.key, scope, budget)
          : property.key.name ?? property.key.value
        if (UNSAFE_KEYS.has(String(key))) throw new LessonSyntaxError('ชื่อนี้ใช้ในบทเรียนไม่ได้')
        result[key] = expression(property.value, scope, budget)
      }
      return result
    }
    case 'MemberExpression': {
      const object = expression(node.object, scope, budget)
      if (object == null) {
        if (node.optional) return undefined
        throw new TypeError('ข้อมูลบางส่วนยังไม่มี ลองตรวจค่าก่อนอ่านข้อมูลข้างใน')
      }
      const key = propertyName(node, scope, budget)
      if (typeof object === 'string' && key === 'length') return object.length
      if (Array.isArray(object) && key === 'length') return object.length
      if (typeof object === 'object' && Object.hasOwn(object, key)) return object[key]
      return undefined
    }
    case 'ChainExpression':
      return expression(node.expression, scope, budget)
    case 'UnaryExpression': {
      const value = expression(node.argument, scope, budget)
      if (node.operator === '!') return !value
      if (node.operator === 'typeof') return typeof value
      if (node.operator === '-') return -value
      if (node.operator === '+') return +value
      return unsupported(node)
    }
    case 'BinaryExpression': {
      const left = expression(node.left, scope, budget)
      const right = expression(node.right, scope, budget)
      switch (node.operator) {
        case '===': return left === right
        case '!==': return left !== right
        case '==': return left == right
        case '!=': return left != right
        case '>': return left > right
        case '>=': return left >= right
        case '<': return left < right
        case '<=': return left <= right
        case '+': return left + right
        case '-': return left - right
        case '*': return left * right
        case '/': return left / right
        case '%': return left % right
        default: return unsupported(node)
      }
    }
    case 'LogicalExpression': {
      const left = expression(node.left, scope, budget)
      if (node.operator === '&&') return left && expression(node.right, scope, budget)
      if (node.operator === '||') return left || expression(node.right, scope, budget)
      if (node.operator === '??') return left ?? expression(node.right, scope, budget)
      return unsupported(node)
    }
    case 'ConditionalExpression':
      return expression(node.test, scope, budget)
        ? expression(node.consequent, scope, budget)
        : expression(node.alternate, scope, budget)
    case 'TemplateLiteral':
      return node.quasis.reduce((text, part, index) => (
        text + (index > 0 ? String(expression(node.expressions[index - 1], scope, budget)) : '') + part.value.cooked
      ), '')
    case 'CallExpression': {
      if (node.optional || node.arguments.some((argument) => argument.type === 'SpreadElement')) return unsupported(node)
      const args = node.arguments.map((argument) => expression(argument, scope, budget))
      if (node.callee.type === 'Identifier') {
        if (node.callee.name === 'String' && args.length === 1) return String(args[0])
        if (node.callee.name === 'Number' && args.length === 1) return Number(args[0])
        return unsupported(node)
      }
      if (node.callee.type !== 'MemberExpression' || node.callee.computed) return unsupported(node)
      const method = node.callee.property.name
      const receiverNode = node.callee.object
      if (receiverNode.type === 'Identifier' && receiverNode.name === 'Number' && method === 'isInteger') {
        return args.length === 1 && Number.isInteger(args[0])
      }
      if (receiverNode.type === 'Identifier' && receiverNode.name === 'Array' && method === 'isArray') {
        return args.length === 1 && Array.isArray(args[0])
      }
      const receiver = expression(receiverNode, scope, budget)
      if (typeof receiver === 'string' && args.length === 0) {
        if (method === 'trim') return receiver.trim()
        if (method === 'toLowerCase') return receiver.toLowerCase()
        if (method === 'toUpperCase') return receiver.toUpperCase()
      }
      if ((Array.isArray(receiver) || typeof receiver === 'string') && method === 'includes' && args.length === 1) {
        return receiver.includes(args[0])
      }
      return unsupported(node)
    }
    case 'AssignmentExpression': {
      if (node.operator !== '=' || node.left.type !== 'Identifier' || !Object.hasOwn(scope, node.left.name)) return unsupported(node)
      const value = expression(node.right, scope, budget)
      scope[node.left.name] = value
      return value
    }
    default:
      return unsupported(node)
  }
}

function statements(items, scope, budget) {
  for (const item of items) {
    budget.steps += 1
    if (budget.steps > MAX_STEPS) throw new LessonSyntaxError('โค้ดทำงานนานเกินไป ลองเขียนให้สั้นลง')
    if (item.type === 'ReturnStatement') return { returned: true, value: item.argument ? expression(item.argument, scope, budget) : undefined }
    if (item.type === 'VariableDeclaration') {
      for (const declaration of item.declarations) {
        if (declaration.id.type !== 'Identifier') unsupported(declaration)
        scope[declaration.id.name] = declaration.init ? expression(declaration.init, scope, budget) : undefined
      }
      continue
    }
    if (item.type === 'IfStatement') {
      const branch = expression(item.test, scope, budget) ? item.consequent : item.alternate
      if (branch) {
        const result = statements(branch.type === 'BlockStatement' ? branch.body : [branch], scope, budget)
        if (result.returned) return result
      }
      continue
    }
    if (item.type === 'BlockStatement') {
      const result = statements(item.body, scope, budget)
      if (result.returned) return result
      continue
    }
    if (item.type === 'ExpressionStatement') {
      expression(item.expression, scope, budget)
      continue
    }
    unsupported(item)
  }
  return { returned: false, value: undefined }
}

function same(actual, expected) {
  if (Object.is(actual, expected)) return true
  if (Array.isArray(actual) && Array.isArray(expected)) {
    return actual.length === expected.length && actual.every((value, index) => same(value, expected[index]))
  }
  if (actual && expected && typeof actual === 'object' && typeof expected === 'object') {
    const actualKeys = Object.keys(actual).sort()
    const expectedKeys = Object.keys(expected).sort()
    return same(actualKeys, expectedKeys) && actualKeys.every((key) => same(actual[key], expected[key]))
  }
  return false
}

export function evaluateBeginnerCode({ source, functionName, cases = [] }) {
  try {
    if (typeof source !== 'string' || source.length === 0 || source.length > MAX_SOURCE_LENGTH) {
      throw new LessonSyntaxError('โค้ดต้องมีเนื้อหาและยาวไม่เกิน 6,000 ตัวอักษร')
    }
    const program = parse(source, { ecmaVersion: 2022 })
    if (program.body.length !== 1 || program.body[0].type !== 'FunctionDeclaration') {
      throw new LessonSyntaxError('บทเรียนนี้ให้เขียนฟังก์ชันเดียวตามตัวอย่าง')
    }
    const fn = program.body[0]
    if (fn.id?.name !== functionName || fn.async || fn.generator || fn.params.some((param) => param.type !== 'Identifier')) {
      throw new LessonSyntaxError(`ชื่อฟังก์ชันและวงเล็บรับข้อมูลควรเป็น ${functionName}(...) ตามโจทย์`)
    }
    const results = cases.map((item) => {
      const scope = Object.create(null)
      const args = structuredClone(item.args)
      fn.params.forEach((param, index) => { scope[param.name] = args[index] })
      try {
        const actual = statements(fn.body.body, scope, { steps: 0 }).value
        return { id: item.id, label: item.label, args, expected: item.expected, actual, passed: same(actual, item.expected) }
      } catch (error) {
        if (error instanceof LessonSyntaxError) throw error
        return { id: item.id, label: item.label, args, expected: item.expected, actual: undefined, passed: false, error: error.message }
      }
    })
    return { ok: true, passed: results.length > 0 && results.every((item) => item.passed), results }
  } catch (error) {
    return {
      ok: false,
      passed: false,
      results: [],
      error: error instanceof LessonSyntaxError ? error.message : getSyntaxDiagnostic(source)?.message ?? 'โค้ดยังอ่านไม่ออก ลองตรวจวงเล็บ เครื่องหมาย และชื่อฟังก์ชันอีกครั้ง',
    }
  }
}
