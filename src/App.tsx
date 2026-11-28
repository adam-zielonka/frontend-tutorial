import { observer } from 'mobx-react-lite';
import { store } from './Store';
import './styles.css';

const Counter = observer(() => {
  const { value, add, reset } = store;

  return <div className="counter">
    <output>{value}</output>
    <button onClick={() => add(-100)}>-100</button>
    <button onClick={() => add(-1)}>-1</button>
    <button onClick={() => reset()}>0</button>
    <button onClick={() => add(1)}>+1</button>
    <button onClick={() => add(100)}>+100</button>
  </div>;
});

export default function App() {
  return <main className="app">
    <Counter />
  </main>;
}
