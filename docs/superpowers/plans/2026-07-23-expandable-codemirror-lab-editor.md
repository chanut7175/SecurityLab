# Expandable CodeMirror Lab Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the plain Lab textarea with a syntax-highlighted CodeMirror 6 editor and add a desktop toggle that expands the editor without shrinking the Battle Log.

**Architecture:** `ChallengeWorkspace` owns the presentation-only expanded state because it controls the shared workbench. `CodeBattleConsole` renders the toggle and delegates text editing to a focused `JavaScriptCodeEditor` wrapper; the existing `code` React state remains the only value consumed by draft persistence, reset, solution application, runner, and grading.

**Tech Stack:** React 18, CodeMirror 6, Vite 6, CSS Grid, Node test runner, ESLint

## Global Constraints

- Keep the current side-by-side desktop layout as the default.
- Expanded mode must move the unchanged Battle Log below a full-width editor.
- At 1000px or less, retain the existing stacked layout and hide the redundant toggle.
- Preserve all curriculum data, runner behavior, grading behavior, draft identity, XP, and completion state.
- Use two-space indentation and JavaScript syntax highlighting.
- Do not add autocomplete, minimap, lint popovers, formatting, or multi-file features.
- Do not redesign the Battle Log.

---

### Task 1: Add the CodeMirror 6 editor boundary

**Files:**
- Create: `src/components/game/JavaScriptCodeEditor.jsx`
- Create: `tests/javascript-code-editor.test.js`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: `{ value: string, onChange: (nextCode: string) => void }`
- Produces: `JavaScriptCodeEditor`, a controlled React component with the accessible name `JavaScript code`

- [ ] **Step 1: Install the focused CodeMirror dependencies**

Run:

```powershell
npm install @uiw/react-codemirror @codemirror/commands @codemirror/lang-javascript @codemirror/language @codemirror/theme-one-dark @codemirror/view
```

Expected: `package.json` and `package-lock.json` contain the six direct dependencies and npm exits successfully.

- [ ] **Step 2: Write the failing editor contract test**

Create `tests/javascript-code-editor.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const editorUrl = new URL('../src/components/game/JavaScriptCodeEditor.jsx', import.meta.url)

test('configures a controlled accessible JavaScript CodeMirror editor', () => {
  assert.equal(existsSync(editorUrl), true, 'JavaScriptCodeEditor.jsx must exist')
  const source = readFileSync(editorUrl, 'utf8')

  assert.match(source, /@uiw\/react-codemirror/)
  assert.match(source, /javascript\(\)/)
  assert.match(source, /oneDark/)
  assert.match(source, /indentUnit\.of\('  '\)/)
  assert.match(source, /indentWithTab/)
  assert.match(source, /EditorView\.contentAttributes\.of/)
  assert.match(source, /'aria-label': 'JavaScript code'/)
  assert.match(source, /value=\{value\}/)
  assert.match(source, /onChange=\{onChange\}/)
})
```

- [ ] **Step 3: Run the editor test and verify RED**

Run:

```powershell
node --test tests/javascript-code-editor.test.js
```

Expected: FAIL with `JavaScriptCodeEditor.jsx must exist`.

- [ ] **Step 4: Implement the focused CodeMirror wrapper**

Create `src/components/game/JavaScriptCodeEditor.jsx`:

```jsx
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
  codeFolding: false,
  completionKeymap: false,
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
```

- [ ] **Step 5: Run the editor test and verify GREEN**

Run:

```powershell
node --test tests/javascript-code-editor.test.js
```

Expected: PASS with one passing test and zero failures.

- [ ] **Step 6: Commit the editor boundary**

```powershell
git add package.json package-lock.json src/components/game/JavaScriptCodeEditor.jsx tests/javascript-code-editor.test.js
git commit -m "feat: add JavaScript CodeMirror editor"
```

---

### Task 2: Add the expanded editor interaction without changing Battle Log state

**Files:**
- Modify: `src/components/game/CodeBattleConsole.jsx`
- Modify: `src/App.jsx`
- Modify: `tests/drafts.test.js`
- Create: `tests/editor-expansion.test.js`

**Interfaces:**
- Consumes: `CodeBattleConsole` props `expanded: boolean` and `onToggleExpanded: () => void`
- Produces: workbench modifier `battle-workbench--editor-expanded` and an `aria-pressed` toggle

- [ ] **Step 1: Write the failing expansion and integration tests**

Create `tests/editor-expansion.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const consoleSource = readFileSync(
  new URL('../src/components/game/CodeBattleConsole.jsx', import.meta.url),
  'utf8',
)

test('ChallengeWorkspace owns presentation-only editor expansion state', () => {
  assert.match(app, /const \[editorExpanded, setEditorExpanded\] = useState\(false\)/)
  assert.match(app, /battle-workbench--editor-expanded/)
  assert.match(app, /expanded=\{editorExpanded\}/)
  assert.match(app, /onToggleExpanded=\{\(\) => setEditorExpanded\(\(current\) => !current\)\}/)
})

test('CodeBattleConsole exposes an accessible expansion toggle', () => {
  assert.match(consoleSource, /aria-pressed=\{expanded\}/)
  assert.match(consoleSource, /expanded \? '▣ กลับ Side-by-side' : '⛶ ขยาย Editor'/)
  assert.match(consoleSource, /onClick=\{onToggleExpanded\}/)
  assert.match(consoleSource, /<JavaScriptCodeEditor value=\{code\} onChange=\{onCodeChange\}/)
  assert.doesNotMatch(consoleSource, /<textarea/)
})
```

Update the existing assertion in `tests/drafts.test.js`:

```js
assert.match(app, /onCodeChange=\{updateCode\}/)
```

- [ ] **Step 2: Run the interaction tests and verify RED**

Run:

```powershell
node --test tests/editor-expansion.test.js tests/drafts.test.js
```

Expected: FAIL because `editorExpanded`, the toggle, and direct string `onCodeChange` integration do not exist.

- [ ] **Step 3: Replace the textarea console with the controlled CodeMirror boundary**

Replace `src/components/game/CodeBattleConsole.jsx` with:

```jsx
import { UI_COPY } from '../../ui-copy'
import JavaScriptCodeEditor from './JavaScriptCodeEditor'

export default function CodeBattleConsole({
  code,
  lineCount,
  running,
  project,
  expanded,
  onCodeChange,
  onToggleExpanded,
  onRun,
  onReset,
}) {
  return (
    <section className="code-battle-console" aria-label="พื้นที่เขียนโค้ด">
      <header>
        <strong>
          {project ? 'CODE BATTLE · solution.js' : 'VULNERABLE STARTER · แก้เฉพาะ TODO'}
        </strong>
        <span>{lineCount} บรรทัด · JavaScript</span>
        <button
          className="editor-expand-button"
          type="button"
          aria-pressed={expanded}
          onClick={onToggleExpanded}
        >
          {expanded ? '▣ กลับ Side-by-side' : '⛶ ขยาย Editor'}
        </button>
      </header>
      <div className="editor-area">
        <JavaScriptCodeEditor value={code} onChange={onCodeChange} />
      </div>
      <footer>
        <button className="run-button pixel-button" type="button" onClick={onRun} disabled={running}>
          ⚡ {running ? UI_COPY.runningMission : UI_COPY.runMission}
        </button>
        <button className="tool-button pixel-button" type="button" onClick={onReset}>
          ↻ {UI_COPY.reset}
        </button>
        <span className="runner-boundary">
          Pure JS · No DOM · {project ? '2s' : '1.5s'} timeout
        </span>
      </footer>
    </section>
  )
}
```

- [ ] **Step 4: Move layout state into ChallengeWorkspace and delete textarea-only Tab handling**

In `src/App.jsx`, add beside the existing UI state:

```jsx
const [editorExpanded, setEditorExpanded] = useState(false)
```

Delete `handleEditorKeyDown` because CodeMirror owns indentation, selection,
and caret behavior.

Replace the workbench render with:

```jsx
<div className={'battle-workbench ' + (editorExpanded ? 'battle-workbench--editor-expanded' : '')}>
  <CodeBattleConsole
    code={code}
    lineCount={lineCount}
    running={running}
    project={project}
    expanded={editorExpanded}
    onCodeChange={updateCode}
    onToggleExpanded={() => setEditorExpanded((current) => !current)}
    onRun={compileAndTest}
    onReset={resetCode}
  />
  <BattleLog result={result} running={running} formatOutput={formatOutput} />
</div>
```

- [ ] **Step 5: Run the interaction tests and verify GREEN**

Run:

```powershell
node --test tests/editor-expansion.test.js tests/drafts.test.js tests/javascript-code-editor.test.js
```

Expected: PASS with zero failures.

- [ ] **Step 6: Commit the state and component integration**

```powershell
git add src/App.jsx src/components/game/CodeBattleConsole.jsx tests/drafts.test.js tests/editor-expansion.test.js
git commit -m "feat: add expandable Lab editor mode"
```

---

### Task 3: Style CodeMirror and preserve the full-size Battle Log

**Files:**
- Modify: `src/styles/pixel-lab.css`
- Modify: `src/styles/pixel-responsive.css`
- Modify: `tests/lab-ui-regression.test.js`

**Interfaces:**
- Consumes: `.javascript-code-editor`, `.editor-expand-button`, and `.battle-workbench--editor-expanded`
- Produces: desktop side-by-side and expanded stacked layouts without reducing Battle Log width

- [ ] **Step 1: Write the failing layout and editor-theme assertions**

Add to `tests/lab-ui-regression.test.js`:

```js
test('expands the editor above a full-width Battle Log without shrinking either panel', () => {
  assert.match(
    labCss,
    /\.battle-workbench--editor-expanded\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/,
  )
  assert.match(
    labCss,
    /\.battle-workbench--editor-expanded \.code-battle-console\s*\{[^}]*border-right:\s*0[^}]*border-bottom:/,
  )
  assert.match(labCss, /\.javascript-code-editor \.cm-editor\s*\{[^}]*min-height:\s*340px/)
  assert.match(labCss, /\.javascript-code-editor \.cm-scroller\s*\{[^}]*overflow:\s*auto/)
  assert.match(labCss, /\.editor-expand-button:focus-visible\s*\{[^}]*outline:/)
  assert.match(
    responsiveCss,
    /@media \(max-width:\s*1000px\)[\s\S]*\.editor-expand-button\s*\{[^}]*display:\s*none/,
  )
})
```

- [ ] **Step 2: Run the layout test and verify RED**

Run:

```powershell
node --test tests/lab-ui-regression.test.js
```

Expected: FAIL because expanded mode, CodeMirror, and mobile toggle selectors are not styled.

- [ ] **Step 3: Add the desktop expanded layout and CodeMirror pixel styling**

Add to `src/styles/pixel-lab.css` near the existing workbench rules:

```css
.code-battle-console > header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.code-battle-console > header > strong { margin-right: auto; }
.editor-expand-button {
  flex: 0 0 auto;
  min-height: 34px;
  padding: 6px 10px;
  border: 2px solid var(--pixel-border);
  color: #e8f8de;
  background: #243124;
  box-shadow: 2px 2px 0 #07130b;
  font-family: var(--pixel-font);
  font-size: var(--font-meta);
}
.editor-expand-button:focus-visible {
  outline: 3px solid var(--pixel-warning);
  outline-offset: 3px;
}
.editor-area { min-width: 0; }
.javascript-code-editor,
.javascript-code-editor .cm-editor { min-width: 0; }
.javascript-code-editor .cm-editor {
  min-height: 340px;
  color: #e8f8de;
  background: var(--pixel-editor);
  font-size: var(--font-code);
}
.javascript-code-editor .cm-scroller {
  overflow: auto;
  font-family: "Cascadia Code", Consolas, monospace;
}
.javascript-code-editor .cm-gutters {
  border-right: 2px solid color-mix(in srgb, #e8f8de 16%, transparent);
  color: #64729a;
  background: #0e1525;
}
.javascript-code-editor .cm-activeLine,
.javascript-code-editor .cm-activeLineGutter {
  background: color-mix(in srgb, var(--pixel-accent) 10%, transparent);
}

@media (min-width: 1001px) {
  .battle-workbench--editor-expanded {
    grid-template-columns: minmax(0, 1fr);
  }
  .battle-workbench--editor-expanded .code-battle-console {
    border-right: 0;
    border-bottom: 3px solid var(--pixel-border);
  }
}
```

- [ ] **Step 4: Hide the redundant expansion control in the existing stacked breakpoint**

Inside `@media (max-width: 1000px)` in `src/styles/pixel-responsive.css`, add:

```css
.editor-expand-button { display: none; }
```

- [ ] **Step 5: Run focused editor and layout tests and verify GREEN**

Run:

```powershell
node --test tests/javascript-code-editor.test.js tests/editor-expansion.test.js tests/drafts.test.js tests/lab-ui-regression.test.js tests/battle-log.test.js
```

Expected: PASS with zero failures.

- [ ] **Step 6: Commit the responsive presentation**

```powershell
git add src/styles/pixel-lab.css src/styles/pixel-responsive.css tests/lab-ui-regression.test.js
git commit -m "style: preserve Battle Log in expanded editor mode"
```

---

### Task 4: Full regression and production verification

**Files:**
- Verify only; no planned source changes

**Interfaces:**
- Consumes: the complete implementation from Tasks 1–3
- Produces: evidence that the editor feature does not regress curriculum, runner, draft, or responsive behavior

- [ ] **Step 1: Run the full automated test suite**

```powershell
npm test
```

Expected: exit code 0 with zero failed tests.

- [ ] **Step 2: Run lint**

```powershell
npm run lint
```

Expected: exit code 0 with zero ESLint errors.

- [ ] **Step 3: Run the production build**

```powershell
npm run build
```

Expected: exit code 0 and a completed Vite production build.

- [ ] **Step 4: Perform the browser acceptance check**

At desktop width above 1000px:

1. Open a Lab mission and verify JavaScript tokens have distinct colors.
2. Edit code, switch to expanded mode, and verify the text and cursor state remain.
3. Run the mission and verify the Battle Log appears below at full width.
4. Return to side-by-side and verify the result remains present.
5. Reset and Apply Solution and verify CodeMirror immediately reflects the controlled value.

At width 1000px or less:

1. Verify the workbench remains stacked.
2. Verify the expand toggle is hidden.
3. Verify editing, Run, Reset, and Battle Log remain usable.

- [ ] **Step 5: Inspect the final diff**

```powershell
git diff --check
git status --short
```

Expected: no whitespace errors and no generated `dist` changes retained after verification.

