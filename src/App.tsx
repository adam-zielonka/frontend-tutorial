import { useState } from 'react';
import './styles.css';

export default function App() {
  const [loaded, setLoaded] = useState(0);

  return (
    <main>
      <h1>Shipment loading</h1>
      <section>
        <p>{loaded} / 10 pallets loaded</p>
        <button onClick={() => setLoaded(loaded + 1)}>
          Load pallet
        </button>
      </section>
    </main>
  );
}
