import { Routes, Route } from 'react-router'
import './App.css'
import VisProg from './pages/VisProgPage/VisProg.tsx'
import Home from './pages/Home/Home.tsx'


function App(){
  
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/visprog" element={<VisProg />} />
    </Routes>
  )
}

export default App
