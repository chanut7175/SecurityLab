import { executeLabCompile, executeLabDispatch } from './lab-runtime-engine.js'

globalThis.addEventListener('message', (event) => {
  const result = event.data.type === 'compile'
    ? executeLabCompile(event.data.payload)
    : executeLabDispatch(event.data.payload)
  globalThis.postMessage(result)
})
