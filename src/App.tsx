import { Routes, Route, Link } from 'react-router'
import './App.css'
import TemplatePage from './pages/TemplatePage/Template.tsx'
import Home from './pages/Home/Home.tsx'

function App(){
  return (
    <div>
      <header>
        <Link to={"/"}>Home</Link>
      </header>
      <main className={"flex-col align-center"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/template" element={<TemplatePage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
