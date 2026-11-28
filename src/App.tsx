import { useState } from 'react';
import './styles.css';

function Counter() {
  const [value, setValue] = useState(0);

  return <div className="counter">
    <output>{value}</output>
    <button onClick={() => setValue(value - 100)}>-100</button>
    <button onClick={() => setValue(value - 1)}>-1</button>
    <button onClick={() => setValue(0)}>0</button>
    <button onClick={() => setValue(value + 1)}>+1</button>
    <button onClick={() => setValue(value + 100)}>+100</button>
  </div>;
}

export default function App() {
  return <main className="app">
    <Counter />
  </main>;
}
