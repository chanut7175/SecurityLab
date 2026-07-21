### Task 1: Theme Foundation and Local Pixel Font

**Files:**
- Create: `src/theme.js`
- Create: `src/hooks/useTheme.js`
- Create: `tests/theme.test.js`
- Modify: `index.html`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/main.jsx`

**Interfaces:**
- Produces: `THEME_KEY`, `isTheme(value)`, `resolveTheme(savedTheme, prefersDark)`, `readStoredTheme(storage)`, `writeStoredTheme(theme, storage)`, `shouldFollowSystem(savedTheme)`, `applyTheme(theme, root)`.
- Produces: `useTheme() -> { theme: 'light' | 'dark', toggleTheme(): void }`.
- Consumes later: `GameShell` receives `theme` and `onToggleTheme` from `App`.

- [ ] **Step 1: Write failing theme tests**

Create `tests/theme.test.js` with six Node tests covering:
1. only `light` and `dark` are valid;
2. a saved choice wins, otherwise system preference decides;
3. `applyTheme` updates a document-like root;
4. storage helpers validate values and survive unavailable storage;
5. system changes are followed only before an explicit override;
6. `index.html` uses `secure-quest-theme` before `/src/main.jsx` and checks `prefers-color-scheme: dark`.

- [ ] **Step 2: Run the theme tests and confirm RED**

Run: `node tests/theme.test.js`  
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/theme.js`.

- [ ] **Step 3: Implement the pure theme helpers**

Create `src/theme.js` exporting:
- `THEME_KEY = 'secure-quest-theme'`
- `isTheme(value)`
- `resolveTheme(savedTheme, prefersDark)`
- `readStoredTheme(storage)` with try/catch and invalid-value rejection
- `writeStoredTheme(theme, storage)` returning a boolean
- `shouldFollowSystem(savedTheme)`
- `applyTheme(theme, root = document.documentElement)` using a light fallback

- [ ] **Step 4: Implement the hook with safe storage and system tracking**

Create `src/hooks/useTheme.js`. It must:
- safely obtain `window.localStorage`;
- initialize from saved preference or `matchMedia('(prefers-color-scheme: dark)')`;
- apply theme changes to the root;
- follow system changes only before an explicit override;
- persist an explicit light/dark toggle;
- return `{ theme, toggleTheme }`.

- [ ] **Step 5: Add the pre-paint bootstrap**

Insert a theme-color meta element and an inline bootstrap before the module script in `index.html`. It must read `secure-quest-theme` safely, fall back to the system dark preference, and set `document.documentElement.dataset.theme` before React loads.

- [ ] **Step 6: Bundle Pixelify Sans locally**

Run: `npm install @fontsource/pixelify-sans`  
Expected: dependency added to `package.json`, lockfile updated, no install errors.

Add before application CSS imports in `src/main.jsx`:

```js
import '@fontsource/pixelify-sans/700.css'
import './styles.css'
```

- [ ] **Step 7: Verify Task 1**

Run: `node tests/theme.test.js`  
Expected: 6 tests, 6 pass, 0 fail.

Run: `npm run lint`  
Expected: exit 0.

Checkpoint: theme resolution, safe persistence, pre-paint bootstrap, and local display font are independently available.

Global constraints for this task:
- Light/Night modes use semantic theme state and persist the user's explicit choice.
- First visit follows system preference.
- Bootstrap runs before React to prevent a wrong-theme flash.
- Storage failures must never break the UI.
- Pixelify Sans is local and used only as the pixel display font later; readable Thai typography remains separate.
- Do not initialize Git, commit, or touch files outside this task.
