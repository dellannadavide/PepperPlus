import { useEffect, useState } from 'react'

export default function ConnectedRobots() {
  
  const [connected, setConnected] = useState<boolean | null>(null);

  useEffect(() => {
    // We're excepting a stream of data like that looks like this: `data = False` or `data = True`
    const eventSource = new EventSource("http://localhost:8000/robot/ping_stream");
    eventSource.onmessage = (event) => {
    
      // Receive message and parse
      console.log("received message:", event.data);
      try {
        const data = JSON.parse(event.data);

        // Set connected to value.
        try {
          setConnected(data)
        }
        catch {
          console.log("couldnt extract connected from incoming ping data")
        }

      } catch {
        console.log("Ping message not in correct format:", event.data);
      }
    };
    return () => eventSource.close();
  }, []);

  return (
    <div>
      <h1>Is robot currently connected?</h1>
      <div>
        <h2>Robot is currently: {connected == null ? "checking..." : (connected ? "connected! 🟢" : "not connected... 🔴")} </h2>
        <h3>
          {connected == null ? "If checking continues, make sure CB is properly loaded with robot at least once." : ""}
        </h3>
      </div>
    </div>
  );
}
