import { Routes, Route } from 'react-router'
import './App.css'
import TemplatePage from './pages/TemplatePage/Template.tsx'
import Home from './pages/Home/Home.tsx'
import ServerComms from './pages/ServerComms/ServerComms.tsx'

function App(){
  
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/Template" element={<TemplatePage />} />
      <Route path="/ServerComms" element = {<ServerComms />} />
    </Routes>
  )
}

export default App
