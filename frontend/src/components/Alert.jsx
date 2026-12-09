/** Mensaje de éxito o error. role="alert" hace que los lectores de pantalla lo anuncien. */
export default function Alert({ type = 'error', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`alert ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{children}</span>
      {onClose && (
        <button type="button" className="alert-close" aria-label="Cerrar mensaje" onClick={onClose}>×</button>
      )}
    </div>
  );
}
