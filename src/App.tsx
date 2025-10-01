import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router'
import './App.css'
import TemplatePage from './pages/TemplatePage/Template.tsx'
import Home from './pages/Home/Home.tsx'

function App() {
  const [message, setMessage] = useState('');
  const [sseMessage, setSseMessage] = useState('');
  const [spoken, setSpoken] = useState<string>("");

  const sendMessage = async () => {
    try {
      const response = await fetch("http://localhost:8000/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });
      const data = await response.json();
      console.log(data);
    } catch (error) {
      console.error("Error sending message: ", error);
    }
  };

  useEffect(() => {
    const eventSource = new EventSource("http://localhost:8000/sse");

    eventSource.onmessage = (event) => {
      setSseMessage(event.data);

      try {
          const data = JSON.parse(event.data);
          if (data.speech) setSpoken(data.speech);
      } catch {}
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div className="App">
      <div>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage().then(() => setMessage(""))}
          placeholder="Enter a message"
        />
        <button onClick={sendMessage}>Send Message to Backend</button>
      </div>
      <div>
        <h2>Message from Server (SSE):</h2>
        <p>{sseMessage}</p>
      </div>
      <div>
        <h2>Spoken text (SSE):</h2>
        <p>{spoken}</p>
      </div>
    </div>
  );
/*
  function App(){
  
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/Template" element={<TemplatePage />} />
    </Routes>
  )
}
*/
export default App
