import { Routes, Route, Link } from 'react-router'
import { useState } from 'react'
import './App.css'
import TemplatePage from './pages/TemplatePage/Template.tsx'
import Home from './pages/Home/Home.tsx'
import ServerComms from './pages/ServerComms/ServerComms.tsx'
import ConnectedRobots from './pages/ConnectedRobots/ConnectedRobots.tsx'
import Logging from './pages/Logging/Logging.tsx'
import VisProg from "./pages/VisProgPage/VisProg.tsx";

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
      {/* Should not use inline styles like this */}
      <Link style={{position: "fixed", top: "1rem", left: "50%", translate: "-50%"}} to={"/"}>Home</Link>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/Template" element={<TemplatePage />} />
        <Route path="/ServerComms" element = {<ServerComms />} />
        <Route path="/visprog" element={<VisProg />} />
        <Route path="/logging" element = {<Logging />} />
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
    </div>
  )
}

export default App
