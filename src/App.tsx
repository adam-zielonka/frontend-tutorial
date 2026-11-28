import { shipments } from './shipments';
import './styles.css';

export default function App() {
  return (
    <main>
      <h1>Shipments</h1>
      <ul>
        {shipments.map(shipment => (
          <li key={shipment.id}>
            <strong>{shipment.id}</strong> {shipment.customer}: {shipment.pallets} pallets, {shipment.status}
            <span> · {shipment.priority}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
