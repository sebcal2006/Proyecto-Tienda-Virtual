import { useId } from 'react';

/**
 * Campo de formulario con etiqueta asociada (for/id), ayuda y mensaje de error.
 * Las longitudes máximas se pasan en maxLength y coinciden con la base de datos.
 */
export default function Field({ label, error, hint, required, as = 'input', children, ...props }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const Control = as;
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label}{required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      <Control id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} aria-required={required || undefined} {...props}>
        {children}
      </Control>
      {hint && <small id={hintId} className="muted">{hint}</small>}
      {error && <small id={errorId} className="field-error">{error}</small>}
    </div>
  );
}
