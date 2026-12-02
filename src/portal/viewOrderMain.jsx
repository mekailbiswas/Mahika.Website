import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ViewOrderPage from './ViewOrderPage.jsx'
import '../styles/tokens.css'
import '../styles/base.css'
import '../styles/sections.css'
import './portal.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ViewOrderPage />
  </StrictMode>,
)
