import './styles.css';

function Counter() {
  return <div className="counter">
    <output>0</output>
    <button>-100</button>
    <button>-1</button>
    <button>0</button>
    <button>+1</button>
    <button>+100</button>
  </div>;
}

export default function App() {
  return <main className="app">
    <Counter />
  </main>;
}
