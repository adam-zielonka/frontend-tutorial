import { useState } from 'react';
import { ThemeProvider } from '@ui5/webcomponents-react/ThemeProvider';
import { Button } from '@ui5/webcomponents-react/Button';
import './styles.css';

export default function App() {
  const [loaded, setLoaded] = useState(0);

  return (
    <ThemeProvider>
      <main>
        <h1>Shipment loading</h1>
        <section>
          <p>{loaded} / 10 pallets loaded</p>
          <Button onClick={() => setLoaded(loaded + 1)}>
            Load pallet
          </Button>
        </section>
      </main>
    </ThemeProvider>
  );
}
