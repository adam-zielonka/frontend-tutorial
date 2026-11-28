import { useState } from 'react'
// This is how you can import assets
import reactLogo from './assets/react.svg'
import './App.css'

function App() {
  // Hook for keeping the state of the app
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <img src={reactLogo} className="logo" alt="React logo" />
        <h1>Get started</h1>
        <p>
          Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
        </p>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <section id="next-steps">
        <h2>Documentation</h2>
        <p>Your questions, answered</p>
        <ul>
          <li>
            <a href="https://vite.dev/" target="_blank">
              Explore Vite
            </a>
          </li>
          <li>
            <a href="https://react.dev/" target="_blank">
              Learn more
            </a>
          </li>
        </ul>
      </section>
    </>
  )
}

export default App
