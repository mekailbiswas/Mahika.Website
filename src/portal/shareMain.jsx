import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import SharePage from './SharePage.jsx'
import '../styles/tokens.css'
import '../styles/base.css'
import '../styles/sections.css'
import './portal.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SharePage />
  </StrictMode>,
)
