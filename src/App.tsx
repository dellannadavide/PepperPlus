import { Routes, Route } from 'react-router'
import './App.css'
import TemplatePage from './pages/TemplatePage/Template.tsx'
import Home from './pages/Home/Home.tsx'

function App(){
  
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/Template" element={<TemplatePage />} />
    </Routes>
  )
}

export default App
