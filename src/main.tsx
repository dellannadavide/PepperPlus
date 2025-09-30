import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import VisualProgrammingUI from "./visualProgrammingUI/VisProgUI.tsx";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
      <VisualProgrammingUI />
  </StrictMode>,
)
