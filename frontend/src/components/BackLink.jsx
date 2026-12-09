import { Link } from 'react-router-dom';

/** Enlace "Volver" visible en las páginas de detalle (además del botón Atrás del navegador). */
export default function BackLink({ to, children }) {
  return <Link className="back" to={to}>← {children}</Link>;
}
