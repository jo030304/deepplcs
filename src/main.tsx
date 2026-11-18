import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './explorer.css'
import App from './AppFlow.tsx'
import './ui-scale.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
