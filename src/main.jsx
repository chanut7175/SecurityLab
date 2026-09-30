import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import BeginnerApp from './BeginnerApp'
import './beginner.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BeginnerApp />
  </StrictMode>,
)
