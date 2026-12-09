import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Badge from '../../components/Badge.jsx';

/** RF-002 y RF-003: usuarios con sus roles y estado. */
export default function Users() {
  const location = useLocation();
  const { data, error, loading } = useApi(() => api.get('/admin/users'), []);
  return (
    <>
      <div className="title-row">
        <h1>Usuarios y roles</h1>
        <Link className="btn" to="/admin/usuarios/nuevo">Nuevo usuario</Link>
      </div>
      <Alert type="ok">{location.state?.flash}</Alert>
      <Alert>{error}</Alert>
      <div className="card">
        {loading ? <Loading /> : (
          <table className="stack">
            <thead><tr><th>Nombre</th><th>Correo</th><th>Roles</th><th>Estado</th><th><span className="skip">Editar</span></th></tr></thead>
            <tbody>
              {data?.map((u) => (
                <tr key={u.id}>
                  <td data-label="Nombre"><b>{u.name}</b></td>
                  <td data-label="Correo"><span className="truncate">{u.email}</span></td>
                  <td data-label="Roles">{u.roles.map((r) => <Badge key={r.id} tone="blue" label={r.label} />)}</td>
                  <td data-label="Estado"><Badge tone={u.active ? 'green' : 'red'} label={u.active ? 'Activo' : 'Inactivo'} /></td>
                  <td data-label=""><Link to={`/admin/usuarios/${u.id}`} aria-label={`Editar ${u.name}`}>Editar</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
