import { useEffect, useRef } from 'react';

/** Ventana de confirmación accesible (elemento <dialog> nativo). */
export default function ConfirmDialog({ open, title, children, confirmText = 'Confirmar', danger, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="dialog" onCancel={(e) => { e.preventDefault(); onCancel(); }} aria-labelledby="dialog-title">
      <h2 id="dialog-title">{title}</h2>
      <div>{children}</div>
      <div className="row end">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancelar</button>
        <button type="button" className={`btn${danger ? ' danger' : ''}`} onClick={onConfirm}>{confirmText}</button>
      </div>
    </dialog>
  );
}
