# Secure Quest Favicon Design

## Goal

Replace the browser-tab favicon with the existing `src/imgs/SClogo1.png` image. Keep the in-page `SECURE QUEST` header and all layout unchanged.

## Implementation

Add a PNG favicon declaration to `index.html`:

```html
<link rel="icon" type="image/png" href="/src/imgs/SClogo1.png" />
```

Vite will resolve and bundle the referenced source asset for production builds. The existing source image remains in place; no duplicate or converted asset is required.

## Verification

- Run `npm run build` and confirm it succeeds.
- Confirm the generated HTML contains a favicon reference to a bundled asset.
- Do not change the visible header, navigation, or page layout.

