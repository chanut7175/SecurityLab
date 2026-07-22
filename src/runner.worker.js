import { executeChallenge } from './runner-engine.js'

globalThis.addEventListener('message', (event) => {
  globalThis.postMessage(executeChallenge(event.data))
})
