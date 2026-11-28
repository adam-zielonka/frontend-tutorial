import { observer } from 'mobx-react-lite';
import { store } from './Store';
import './styles.css';

function App() {
  return <div className="App">
    <header className="Header">
      <h1>ShippingBoard Lite</h1>
    </header>
    <main className="Content">
      {store.ramps.map(ramp => (
        <section key={ramp.id} className="Ramp">
          <header>{ramp.description}</header>
        </section>
      ))}
    </main>
  </div>;
}

export default observer(App);
