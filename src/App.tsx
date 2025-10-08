import { Routes, Route, Link } from 'react-router'
import { useState } from 'react'
import './App.css'
import TemplatePage from './pages/TemplatePage/Template.tsx'
import Home from './pages/Home/Home.tsx'
import Robot from './pages/Robot/Robot.tsx';

function App(){

  // Define what our conencted robot should include
  type Robot = {
  id: string;
  name: string;
  port: number;
  }; 

  // (Acces to) the array of connected robots
  const [connectedRobots, setConnectedRobots] = useState<Robot[]>([]);

  return (
    <div>
      <header>
        <Link to={"/"}>Home</Link>
      </header>
      <main className={"flex-col align-center"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/template" element={<TemplatePage />} />
          <Route path="/robot" element={<Robot />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
