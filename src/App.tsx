import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('');
  const [sseMessage, setSseMessage] = useState('');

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
    };

    return () => {
      eventSource.close();
    };
  });

  return (
    <div className="App">
      <div>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter a message"
        />
        <button onClick={sendMessage}>Send Message to Backend</button>
      </div>
      <div>
        <h2>Message from Server (SSE):</h2>
        <p>{sseMessage}</p>
      </div>
    </div>
  );
}

export default App
