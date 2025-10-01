import { useState, useEffect } from 'react'
import { Link } from 'react-router'
//import Counter from '../../components/components.tsx'


//this is your css file where you can style your buttons and such
//you can still use css parts from App.css, but also overwrite them

function ServerComms() {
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
      <div>
        <Link to = {"/"}> {/* here you link to the homepage, in App.tsx you can link new pages */}
          <button className= 'movePage left' onClick={() :void => {}}>
            Page {'<'}-- Go Home
          </button>
        </Link>
      </div>
    </div>
    
    
  );
}

export default ServerComms