import { Link } from 'react-router-dom';

export default function Forbidden() {
  return (
    <div className="card narrow">
      <h1>Acceso denegado</h1>
      <p>Su rol no tiene permiso para esta opción.</p>
      <Link className="btn" to="/">Ir al inicio</Link>
    </div>
  );
}
