import { observer } from 'mobx-react-lite';
import { CounterStore, store } from './Store';
import './styles.css';

type Props = { counter: CounterStore };

const Counter = observer(({ counter }: Props) => {
  const { value, add, reset, setValue } = counter;

  return <div className="counter">
    <input aria-label="Value" value={value}
      onChange={e => setValue(e.target.value)} />
    <button className="remove" aria-label="Remove"
      onClick={() => store.removeCounter(counter)}>X</button>
    <button onClick={() => add(-100)}>-100</button>
    <button onClick={() => add(-1)}>-1</button>
    <button onClick={() => reset()}>0</button>
    <button onClick={() => add(1)}>+1</button>
    <button onClick={() => add(100)}>+100</button>
  </div>;
});

function App() {
  return <main className="app">
    <div className="total">
      <output>{store.sum}</output>
    </div>
    {store.counters.map(counter => (
      <Counter key={counter.id} counter={counter} />
    ))}
    {store.canAddMoreCounters && (
      <button onClick={store.addCounter}>+</button>
    )}
  </main>;
}

export default observer(App);
