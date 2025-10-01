// src/components/Counter.tsx
import { useState } from 'react'
//import style from './Counter.module.css' // optional, if you want a CSS module for reset button
import '../App.css'

function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div className="card">
      <button onClick={() => setCount((count) => count + 3)}>
        count is {count}
      </button>
      <button className='reset' onClick={() => setCount(0)}>
        Reset Counter
      </button>
    </div>
  )
}
export default Counter