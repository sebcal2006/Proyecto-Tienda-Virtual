import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import Field from '../../components/Field.jsx';
import Alert from '../../components/Alert.jsx';
import { landingFor } from '../../utils/roles.js';

/** RF-001. El rol no se elige: lo asigna el backend según el usuario. */
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const info = params.has('registrado') ? 'Cuenta creada. Ya puede iniciar sesión'
    : params.has('salida') ? 'Sesión cerrada'
    : params.has('expirada') ? 'La sesión venció. Inicie sesión de nuevo' : '';

  async function submit(e) {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Ingrese el correo y la contraseña'); return; }
    setSending(true);
    setError('');
    try {
      const user = await login(email.trim(), password);
      navigate(location.state?.from || landingFor(user), { replace: true });
    } catch (err) {
      setError(err.message);
      setPassword('');
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth-card">
        <Link className="brand big" to="/catalogo">Tienda<span>Virtual</span></Link>
        <h1>Iniciar sesión</h1>
        <Alert type="ok">{info}</Alert>
        <Alert>{error}</Alert>
        <form onSubmit={submit} noValidate className="form">
          <Field label="Correo electrónico" type="email" autoComplete="username" required maxLength={120}
                 value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          <Field label="Contraseña" type="password" autoComplete="current-password" required maxLength={72}
                 value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn full" disabled={sending}>{sending ? 'Ingresando…' : 'Ingresar'}</button>
        </form>
        <p className="muted center">¿No tiene cuenta? <Link to="/registro">Regístrese</Link></p>
        <p className="center"><Link to="/catalogo">← Volver al catálogo</Link></p>
      </div>
    </main>
  );
}
