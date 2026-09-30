import { parse, tokenizer } from 'acorn'

const closing = { '{': '}', '(': ')', '[': ']' }

function lastUnclosedBracket(source) {
  const tokens = tokenizer(source, { ecmaVersion: 2022, locations: true })
  const stack = []
  try {
    while (true) {
      const token = tokens.getToken()
      const mark = token.type.label
      if (mark === 'eof') return stack.at(-1) ?? null
      if (closing[mark]) {
        stack.push({ mark, from: token.start, to: token.end, line: token.loc.start.line })
      } else if (['}', ')', ']'].includes(mark)) {
        if (closing[stack.at(-1)?.mark] !== mark) return null
        stack.pop()
      }
    }
  } catch {
    return null
  }
}

export function getSyntaxDiagnostic(source) {
  try {
    parse(source, { ecmaVersion: 2022, locations: true })
    return null
  } catch (error) {
    if (!error.loc) return null
    const unclosed = error.pos === source.length ? lastUnclosedBracket(source) : null
    if (unclosed) {
      return {
        from: unclosed.from,
        to: unclosed.to,
        line: unclosed.line,
        severity: 'error',
        message: `บรรทัด ${unclosed.line}: เปิด ${unclosed.mark} ไว้ แต่ยังขาด ${closing[unclosed.mark]} ปิด`,
      }
    }
    const from = Math.min(error.pos, Math.max(0, source.length - 1))
    const mark = source[error.pos]
    const detail = mark === '}' ? 'มี } เกินมาหรือปิดผิดตำแหน่ง' : 'โค้ดตรงนี้ยังอ่านไม่ออก ลองตรวจวงเล็บและเครื่องหมาย'
    return {
      from,
      to: Math.min(source.length, from + 1),
      line: error.loc.line,
      severity: 'error',
      message: `บรรทัด ${error.loc.line}: ${detail}`,
    }
  }
}
