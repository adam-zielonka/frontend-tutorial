import { useState } from 'react'
import './App.css'

function App() {
  // Hook for keeping the state of the app
  const [count, setCount] = useState(0)

  return (
    <section id="center">
      <h1>Counter</h1>
      <button
        type="button"
        className="counter"
        onClick={() => setCount((count) => count + 1)}
      >
        Count is {count}
      </button>
    </section>
  )
}

export default App
