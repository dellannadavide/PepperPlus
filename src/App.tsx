import { Routes, Route, Link } from 'react-router'
import { useState } from 'react'
import './App.css'
import TemplatePage from './pages/TemplatePage/Template.tsx'
import Home from './pages/Home/Home.tsx'
import Robot from './pages/Robot/Robot.tsx';
<<<<<<< HEAD
import ConnectedRobots from './pages/ConnectedRobots/ConnectedRobots.tsx'
=======
import VisProg from "./pages/VisProgPage/VisProg.tsx";
>>>>>>> origin/dev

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
          <Route path="/editor" element={<VisProg />} />
          <Route path="/robot" element={<Robot />} />
          <Route
          path="/ConnectedRobots"
          // Pass the useState to the page to update from there
          element={
            <ConnectedRobots
               connectedRobots={connectedRobots}
               setConnectedRobots={setConnectedRobots}
             />
            }
          />
        </Routes>
      </main>
    </div>
  )
}

export default App
