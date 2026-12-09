import { useId } from 'react';

export default function Checkbox({ label, hint, ...props }) {
  const id = useId();
  return (
    <div className="check">
      <input type="checkbox" id={id} {...props} />
      <label htmlFor={id}>{label}{hint && <small className="muted"> {hint}</small>}</label>
    </div>
  );
}
