import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Field from '../../components/Field.jsx';
import Checkbox from '../../components/Checkbox.jsx';
import BackLink from '../../components/BackLink.jsx';

/** RF-002 (crear, modificar, desactivar) y RF-003 (asignar roles). */
export default function UserForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const roles = useApi(() => api.get('/admin/roles'), []);
  const user = useApi(() => (editing ? api.get(`/admin/users/${id}`) : Promise.resolve(null)), [id]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', active: true, roleIds: [] });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (user.data) {
      const u = user.data;
      setForm({ name: u.name, email: u.email, phone: u.phone || '', password: '', active: u.active, roleIds: u.roles.map((r) => r.id) });
    }
  }, [user.data]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const toggleRole = (rid) => setForm({ ...form, roleIds: form.roleIds.includes(rid) ? form.roleIds.filter((x) => x !== rid) : [...form.roleIds, rid] });

  async function submit(e) {
    e.preventDefault();
    const v = {};
    if (form.name.trim().length < 3) v.name = 'El nombre debe tener entre 3 y 100 caracteres';
    if (!editing && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) v.email = 'El correo no es válido';
    if ((!editing || form.password) && (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password))) {
      v.password = 'La contraseña no cumple los requisitos de seguridad';
    }
    if (form.roleIds.length === 0) v.roleIds = 'Seleccione al menos un rol';
    setErrors(v);
    if (Object.keys(v).length) { setError('Revise los campos marcados'); return; }
    setError('');
    const body = { ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() };
    try {
      const saved = editing ? await api.put(`/admin/users/${id}`, body) : await api.post('/admin/users', body);
      navigate('/admin/usuarios', { state: { flash: `Usuario ${saved.email} ${editing ? 'actualizado' : 'creado'}` } });
    } catch (err) {
      setError(err.message);
      setErrors(err.fields);
    }
  }

  if (roles.loading || user.loading) return <Loading />;
  return (
    <div className="narrow">
      <BackLink to="/admin/usuarios">Volver a usuarios</BackLink>
      <h1>{editing ? `Editar ${user.data?.name || ''}` : 'Nuevo usuario'}</h1>
      <Alert>{error || roles.error || user.error}</Alert>
      <form className="card form" onSubmit={submit} noValidate>
        <Field label="Nombre completo" required minLength={3} maxLength={100} value={form.name} onChange={set('name')} error={errors.name} />
        <Field label="Correo electrónico" type="email" required={!editing} maxLength={120} value={form.email}
               onChange={set('email')} error={errors.email} disabled={editing}
               hint={editing ? 'El correo no se cambia porque identifica al usuario.' : undefined} />
        <Field label="Teléfono" type="tel" maxLength={20} value={form.phone} onChange={set('phone')} error={errors.phone} />
        <Field label={editing ? 'Nueva contraseña (déjela vacía para no cambiarla)' : 'Contraseña'} type="password"
               required={!editing} minLength={8} maxLength={72} autoComplete="new-password" value={form.password}
               onChange={set('password')} error={errors.password} hint="Mínimo 8 caracteres, con letras y números." />
        <fieldset aria-describedby={errors.roleIds ? 'roles-error' : undefined}>
          <legend>Roles <span className="req" aria-hidden="true">*</span></legend>
          {(roles.data || []).map((r) => (
            <Checkbox key={r.id} label={r.label} hint={r.description} checked={form.roleIds.includes(r.id)} onChange={() => toggleRole(r.id)} />
          ))}
          {errors.roleIds && <small id="roles-error" className="field-error">{errors.roleIds}</small>}
        </fieldset>
        <Checkbox label="Cuenta activa" hint="(si se desactiva, el usuario no puede iniciar sesión)" checked={form.active} onChange={set('active')} />
        <button className="btn">{editing ? 'Guardar cambios' : 'Crear usuario'}</button>
      </form>
    </div>
  );
}
