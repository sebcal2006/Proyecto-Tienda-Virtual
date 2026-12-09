import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, query } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Empty from '../../components/Empty.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import Checkbox from '../../components/Checkbox.jsx';
import { formatDateTime } from '../../utils/format.js';

/** RF-013: existencias con alerta de reposición. */
export default function Inventory() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const lowStock = params.get('bajo') === '1';
  const [text, setText] = useState(q);
  const products = useApi(() => api.get(`/inventory/products${query({ q, lowStock })}`), [q, lowStock]);
  const latest = useApi(() => api.get('/inventory/movements'), []);
  const units = (products.data || []).reduce((s, p) => s + p.stock, 0);

  const apply = (next) => setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)));

  return (
    <>
      <h1>Inventario</h1>
      <form className="filters" role="search" onSubmit={(e) => { e.preventDefault(); apply({ q: text.trim(), bajo: lowStock ? '1' : '' }); }}>
        <Field label="Buscar" placeholder="Nombre o código" maxLength={120} value={text} onChange={(e) => setText(e.target.value)} />
        <Checkbox label="Solo existencia baja (10 o menos)" checked={lowStock}
                  onChange={(e) => apply({ q, bajo: e.target.checked ? '1' : '' })} />
        <button className="btn">Buscar</button>
      </form>
      <Alert>{products.error}</Alert>
      <div className="card">
        {products.loading ? <Loading /> : products.data?.length === 0 ? <Empty>No hay productos con ese criterio.</Empty> : (
          <table className="stack">
            <thead><tr><th>Producto</th><th>Código</th><th>Categoría</th><th className="money">Existencia</th><th>Estado</th><th><span className="skip">Detalle</span></th></tr></thead>
            <tbody>
              {products.data?.map((p) => (
                <tr key={p.id}>
                  <td data-label="Producto"><b>{p.name}</b> {!p.active && <Badge tone="gray" label="Inactivo" />}</td>
                  <td data-label="Código">{p.code}</td>
                  <td data-label="Categoría">{p.category.name}</td>
                  <td data-label="Existencia" className="money"><b>{p.stock}</b></td>
                  <td data-label="Estado">
                    <span className={`stock${p.stock === 0 ? ' out' : p.stock <= 10 ? ' low' : ''}`}>
                      {p.stock === 0 ? 'Agotado' : p.stock <= 10 ? 'Reponer' : 'Suficiente'}
                    </span>
                  </td>
                  <td data-label=""><Link to={`/inventario/${p.id}`}>Movimientos</Link></td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={3} className="r"><b>Total de unidades</b></td><td className="money total">{units}</td><td colSpan={2} /></tr></tfoot>
          </table>
        )}
      </div>
      <div className="card">
        <h2>Últimos movimientos</h2>
        {latest.data?.length === 0 ? <Empty>Sin movimientos registrados.</Empty> : (
          <table className="stack">
            <thead><tr><th>Fecha</th><th>Producto</th><th>Movimiento</th><th>Detalle</th><th>Registró</th></tr></thead>
            <tbody>
              {(latest.data || []).map((m) => (
                <tr key={m.id}>
                  <td data-label="Fecha">{formatDateTime(m.createdAt)}</td>
                  <td data-label="Producto">{m.productName}</td>
                  <td data-label="Movimiento"><Badge tone={m.type === 'ENTRY' ? 'green' : 'amber'} label={`${m.type === 'ENTRY' ? '+' : '−'}${m.quantity}`} /></td>
                  <td data-label="Detalle"><span className="truncate">{m.notes}</span></td>
                  <td data-label="Registró">{m.user?.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
