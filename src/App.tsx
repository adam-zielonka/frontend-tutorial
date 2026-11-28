import { observer } from 'mobx-react-lite';
import { store } from './Store';
import './styles.css';

function App() {
  const { ramps, status, error, init } = store;

  return <div className="App">
    <header className="Header">
      <h1>ShippingBoard Lite</h1>
    </header>
    {status === 'loading' && <p className="Message">Loading ramps…</p>}
    {status === 'error' && <p className="Message" role="alert">
      Could not load the ramps. {error}
      <button onClick={init}>Retry</button>
    </p>}
    <main className="Content">
      {ramps.map(ramp => (
        <section key={ramp.id} className="Ramp">
          <header>{ramp.description}</header>
        </section>
      ))}
    </main>
  </div>;
}

export default observer(App);
