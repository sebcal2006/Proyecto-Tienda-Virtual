import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { api, query } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Empty from '../../components/Empty.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { formatMoney } from '../../utils/format.js';

/** RF-005 a RF-007: productos activos e inactivos. */
export default function Products() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [text, setText] = useState(q);
  const { data, error, loading, reload } = useApi(() => api.get(`/admin/products${query({ q })}`), [q]);
  const [msg, setMsg] = useState({ ok: location.state?.flash });
  const [pending, setPending] = useState(null);

  async function setActive(p, active, confirmed = false) {
    setMsg({});
    try {
      const res = await api.patch(`/admin/products/${p.id}/active`, { active, confirmed });
      setMsg({ ok: `Producto ${res.code} ${active ? 'activado' : 'desactivado: ya no se vende en ningún canal'}` });
      reload();
    } catch (err) {
      // RF-007 CA-02: el producto está en una venta en curso, se pide confirmación
      if (err.status === 409 && err.data?.requiresConfirmation) setPending({ product: p, message: err.message });
      else setMsg({ error: err.message });
    }
  }

  return (
    <>
      <div className="title-row">
        <h1>Productos</h1>
        <Link className="btn" to="/admin/productos/nuevo">Nuevo producto</Link>
      </div>
      <form className="filters" role="search" onSubmit={(e) => { e.preventDefault(); setParams(text.trim() ? { q: text.trim() } : {}); }}>
        <Field label="Buscar" placeholder="Nombre o código" maxLength={120} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn">Buscar</button>
      </form>
      <Alert onClose={() => setMsg({})}>{error || msg.error}</Alert>
      <Alert type="ok" onClose={() => setMsg({})}>{msg.ok}</Alert>
      <div className="card">
        {loading ? <Loading /> : data?.length === 0 ? <Empty>No hay productos con ese criterio.</Empty> : (
          <table className="stack">
            <thead><tr><th>Producto</th><th>Código</th><th>Categoría</th><th className="money">Precio</th><th className="money">Existencia</th><th>Estado</th><th><span className="skip">Acciones</span></th></tr></thead>
            <tbody>
              {data?.map((p) => (
                <tr key={p.id}>
                  <td data-label="Producto"><b className="truncate">{p.name}</b></td>
                  <td data-label="Código">{p.code}</td>
                  <td data-label="Categoría">{p.category.name}</td>
                  <td data-label="Precio" className="money">{formatMoney(p.price)}</td>
                  <td data-label="Existencia" className="money">{p.stock}</td>
                  <td data-label="Estado"><Badge tone={p.active ? 'green' : 'red'} label={p.active ? 'Activo' : 'Inactivo'} /></td>
                  <td data-label="">
                    <div className="row">
                      <Link to={`/admin/productos/${p.id}`} aria-label={`Editar ${p.name}`}>Editar</Link>
                      {p.active
                        ? <button type="button" className="link danger" onClick={() => setActive(p, false)}>Desactivar</button>
                        : <button type="button" className="link" onClick={() => setActive(p, true)}>Activar</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <ConfirmDialog open={Boolean(pending)} title={`¿Desactivar ${pending?.product.name}?`} danger confirmText="Sí, desactivar"
                     onCancel={() => setPending(null)}
                     onConfirm={() => { const p = pending.product; setPending(null); setActive(p, false, true); }}>
        <p>{pending?.message}</p>
      </ConfirmDialog>
    </>
  );
}
