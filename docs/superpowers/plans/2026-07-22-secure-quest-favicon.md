# Secure Quest Favicon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display `src/imgs/SClogo1.png` as the Secure Quest browser-tab favicon without changing any in-page UI.

**Architecture:** Declare the existing PNG as the document icon in the Vite HTML entry point. Add one Node test that reads `index.html` and locks the favicon type and source path, then verify Vite bundles the asset during a production build.

**Tech Stack:** HTML, Vite 6, Node.js built-in test runner

## Global Constraints

- Keep the in-page `SECURE QUEST` header and all layout unchanged.
- Reuse `src/imgs/SClogo1.png`; do not duplicate or convert the image.
- The production build must resolve the source image into a bundled favicon asset.

---

### Task 1: Declare and verify the Secure Quest favicon

**Files:**
- Modify: `index.html:4`
- Create: `tests/favicon.test.js`

**Interfaces:**
- Consumes: the existing PNG asset at `src/imgs/SClogo1.png`
- Produces: an HTML `<link rel="icon" type="image/png" href="/src/imgs/SClogo1.png" />` declaration for browser and Vite consumption

- [ ] **Step 1: Write the failing favicon declaration test**

Create `tests/favicon.test.js`:

```js
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('index declares the Secure Quest PNG favicon', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')

  assert.match(
    html,
    /<link rel="icon" type="image\/png" href="\/src\/imgs\/SCLogo\.png" \/>/,
  )
})
```

- [ ] **Step 2: Run the focused test and verify the missing declaration fails**

Run: `node --test tests/favicon.test.js`

Expected: FAIL in `index declares the Secure Quest PNG favicon` because `index.html` does not yet contain the matching `<link>` element.

- [ ] **Step 3: Add the minimal favicon declaration**

Insert the favicon declaration after the charset metadata in `index.html`:

```html
<meta charset="UTF-8" />
<link rel="icon" type="image/png" href="/src/imgs/SClogo1.png" />
```

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `node --test tests/favicon.test.js`

Expected: 1 test passes and 0 tests fail.

- [ ] **Step 5: Run project verification**

Run: `npm test`

Expected: all tests pass, including `tests/favicon.test.js`.

Run: `npm run lint`

Expected: ESLint exits successfully with no errors.

Run: `npm run build`

Expected: Vite exits successfully and emits the favicon image under `dist/assets/` with a hashed filename.

Inspect: `dist/index.html`

Expected: its `rel="icon"` declaration points to the generated hashed PNG under `/assets/`.

- [ ] **Step 6: Commit the focused change if the user requests a commit**

```bash
git add index.html tests/favicon.test.js
git commit -m "feat: use Secure Quest favicon"
```

