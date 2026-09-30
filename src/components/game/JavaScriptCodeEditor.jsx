import { useEffect, useRef } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { indentWithTab } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { indentUnit } from '@codemirror/language'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView, keymap } from '@codemirror/view'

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

export default function JavaScriptCodeEditor({
  value,
  onChange,
  jumpToEditablePoint,
  readOnly = false,
  ariaLabel = 'JavaScript code',
}) {
  const editorExtensions = [
    javascript(),
    indentUnit.of('  '),
    keymap.of([indentWithTab]),
    EditorView.editable.of(!readOnly),
    EditorView.contentAttributes.of({
      'aria-label': ariaLabel,
      spellcheck: 'false',
      autocapitalize: 'off',
      autocomplete: 'off',
    }),
  ]
  const editorRef = useRef(null)
  useEffect(() => {
    const id = jumpToEditablePoint?.id
    const view = editorRef.current
    if (!id || !view) return
    const marker = '// TODO(' + id + '):'
    const source = view.state.doc.toString()
    const markerAt = source.indexOf(marker)
    if (markerAt < 0) return
    const line = view.state.doc.lineAt(markerAt)
    const end = markerAt > line.from ? markerAt : line.to
    view.dispatch({ selection: { anchor: line.from, head: end }, effects: EditorView.scrollIntoView(line.from, { y: 'center' }) })
    view.focus()
  }, [jumpToEditablePoint])
  return (
    <CodeMirror
      className="javascript-code-editor"
      value={value}
      minHeight="340px"
      theme={oneDark}
      extensions={editorExtensions}
      editable={!readOnly}
      basicSetup={basicSetup}
      onChange={onChange}
      onCreateEditor={(view) => { editorRef.current = view }}
    />
  )
}
