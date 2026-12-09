import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="card narrow">
      <h1>Página no encontrada</h1>
      <p>La dirección no existe o fue cambiada.</p>
      <Link className="btn" to="/">Ir al inicio</Link>
    </div>
  );
}
