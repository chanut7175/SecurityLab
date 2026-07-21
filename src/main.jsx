import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource/pixelify-sans/700.css'
import './styles.css'
import './styles/pixel-tokens.css'
import './styles/pixel-shell.css'
import './styles/pixel-map.css'
import './styles/pixel-lab.css'
import './styles/pixel-motion.css'
import './styles/pixel-responsive.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)