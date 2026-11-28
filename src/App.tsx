import { useState } from 'react';
import { ThemeProvider } from '@ui5/webcomponents-react/ThemeProvider';
import { Button } from '@ui5/webcomponents-react/Button';
import { ProgressIndicator } from '@ui5/webcomponents-react/ProgressIndicator';
import '@ui5/webcomponents-icons/dist/add.js';
import '@ui5/webcomponents-icons/dist/refresh.js';
import './styles.css';

const capacity = 10;

export default function App() {
  const [loaded, setLoaded] = useState(0);

  return (
    <ThemeProvider>
      <main>
        <h1>Shipment loading</h1>
        <section>
          <p>{loaded} / {capacity} pallets loaded</p>
          <ProgressIndicator
            value={(loaded / capacity) * 100}
            accessibleName="Shipment loading"
          />
          <Button
            icon="add"
            design="Emphasized"
            disabled={loaded >= capacity}
            onClick={() => setLoaded(loaded + 1)}
          >
            Load pallet
          </Button>
          <Button icon="refresh" onClick={() => setLoaded(0)}>
            Reset
          </Button>
        </section>
      </main>
    </ThemeProvider>
  );
}
