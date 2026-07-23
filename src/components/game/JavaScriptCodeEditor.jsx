import CodeMirror from '@uiw/react-codemirror'
import { indentWithTab } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { indentUnit } from '@codemirror/language'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView, keymap } from '@codemirror/view'

const editorExtensions = [
  javascript(),
  indentUnit.of('  '),
  keymap.of([indentWithTab]),
  EditorView.contentAttributes.of({
    'aria-label': 'JavaScript code',
    spellcheck: 'false',
    autocapitalize: 'off',
    autocomplete: 'off',
  }),
]

const basicSetup = {
  autocompletion: false,
  bracketMatching: true,
  closeBrackets: false,
  completionKeymap: false,
  codeFolding: false,
  foldGutter: false,
  highlightActiveLine: true,
  highlightActiveLineGutter: true,
  lineNumbers: true,
}

export default function JavaScriptCodeEditor({ value, onChange }) {
  return (
    <CodeMirror
      className="javascript-code-editor"
      value={value}
      minHeight="340px"
      theme={oneDark}
      extensions={editorExtensions}
      basicSetup={basicSetup}
      onChange={onChange}
    />
  )
}
