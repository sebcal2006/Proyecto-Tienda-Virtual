import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import Field from '../../components/Field.jsx';
import Alert from '../../components/Alert.jsx';

const empty = { name: '', email: '', phone: '', password: '', confirm: '' };

/** RF-004: registro del cliente. Mismas reglas que el backend. */
export function validateRegister(f) {
  const e = {};
  if (f.name.trim().length < 3) e.name = 'El nombre debe tener entre 3 y 100 caracteres';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'El correo no es válido';
  if (f.phone && !/^[0-9+ ]{7,20}$/.test(f.phone)) e.phone = 'El teléfono debe tener entre 7 y 20 dígitos';
  if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/[0-9]/.test(f.password)) {
    e.password = 'La contraseña no cumple los requisitos de seguridad';
  }
  if (f.confirm !== f.password) e.confirm = 'Las contraseñas no coinciden';
  return e;
}

export default function Register() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = validateRegister(form);
    setErrors(v);
    if (Object.keys(v).length) { setError('Revise los campos marcados'); return; }
    setSending(true);
    setError('');
    try {
      await api.post('/auth/register', { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
      navigate('/login?registrado');
    } catch (err) {
      setError(err.message);
      setErrors(err.fields);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth-card">
        <Link className="brand big" to="/catalogo">Tienda<span>Virtual</span></Link>
        <h1>Crear cuenta</h1>
        <Alert>{error}</Alert>
        <form onSubmit={submit} noValidate className="form">
          <Field label="Nombre completo" required minLength={3} maxLength={100} autoComplete="name"
                 value={form.name} onChange={set('name')} error={errors.name} />
          <Field label="Correo electrónico" type="email" required maxLength={120} autoComplete="email"
                 value={form.email} onChange={set('email')} error={errors.email} />
          <Field label="Teléfono" type="tel" maxLength={20} inputMode="tel" autoComplete="tel"
                 value={form.phone} onChange={set('phone')} error={errors.phone} />
          <Field label="Contraseña" type="password" required minLength={8} maxLength={72} autoComplete="new-password"
                 hint="Mínimo 8 caracteres, con letras y números." value={form.password} onChange={set('password')} error={errors.password} />
          <Field label="Confirmar contraseña" type="password" required maxLength={72} autoComplete="new-password"
                 value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
          <button className="btn full" disabled={sending}>{sending ? 'Creando…' : 'Crear cuenta'}</button>
        </form>
        <p className="muted center">¿Ya tiene cuenta? <Link to="/login">Inicie sesión</Link></p>
      </div>
    </main>
  );
}
