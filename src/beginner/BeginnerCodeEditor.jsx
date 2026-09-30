import CodeMirror from '@uiw/react-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { indentUnit } from '@codemirror/language'
import { linter, lintGutter } from '@codemirror/lint'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'
import { getSyntaxDiagnostic } from './syntax-help.js'

const basicSetup = {
  autocompletion: false,
  bracketMatching: true,
  closeBrackets: true,
  codeFolding: false,
  foldGutter: false,
  highlightActiveLine: true,
  lineNumbers: true,
}

const extensions = [
  javascript(),
  indentUnit.of('  '),
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({
    'aria-label': 'โค้ด JavaScript ของคุณ',
    spellcheck: 'false',
    autocapitalize: 'off',
    autocomplete: 'off',
  }),
  linter((view) => {
    const warning = getSyntaxDiagnostic(view.state.doc.toString())
    return warning ? [warning] : []
  }, { delay: 650 }),
  lintGutter(),
]

export default function BeginnerCodeEditor({ value, onChange }) {
  return (
    <CodeMirror
      className="beginner-code"
      value={value}
      minHeight="180px"
      theme={oneDark}
      basicSetup={basicSetup}
      extensions={extensions}
      onChange={onChange}
    />
  )
}
