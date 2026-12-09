import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Empty from '../../components/Empty.jsx';
import Badge from '../../components/Badge.jsx';
import BackLink from '../../components/BackLink.jsx';
import Field from '../../components/Field.jsx';
import { formatDateTime } from '../../utils/format.js';

function StockForm({ title, danger, onSubmit }) {
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  return (
    <form className="card form" noValidate onSubmit={async (e) => {
      e.preventDefault();
      const n = Number(quantity);
      if (!Number.isInteger(n) || n <= 0) { setError('La cantidad debe ser mayor que cero'); return; }
      setError('');
      if (await onSubmit(n, notes.trim())) { setQuantity(''); setNotes(''); }
    }}>
      <h2>{title}</h2>
      <Field label="Cantidad" type="number" min={1} max={100000} required value={quantity}
             onChange={(e) => setQuantity(e.target.value)} error={error} />
      <Field label="Nota" maxLength={200} placeholder={danger ? 'Producto dañado, ajuste…' : 'Compra a proveedor, devolución…'}
             value={notes} onChange={(e) => setNotes(e.target.value)} />
      <button className={`btn${danger ? ' danger' : ''}`}>{danger ? 'Restar del inventario' : 'Sumar al inventario'}</button>
    </form>
  );
}

/** RF-011 (entrada), RF-012 (salida) y RF-014 (historial). El administrador solo consulta. */
export default function InventoryProduct() {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const { data, setData, error, loading } = useApi(() => api.get(`/inventory/products/${id}`), [id]);
  const [msg, setMsg] = useState({});

  const change = (kind) => async (quantity, notes) => {
    setMsg({});
    try {
      setData(await api.post(`/inventory/products/${id}/${kind}`, { quantity, notes }));
      setMsg({ ok: kind === 'entries' ? `Entrada registrada: +${quantity} unidades` : `Salida registrada: −${quantity} unidades` });
      return true;
    } catch (err) {
      setMsg({ error: err.message });
      return false;
    }
  };

  const p = data?.product;
  return (
    <>
      <BackLink to="/inventario">Volver al inventario</BackLink>
      <Alert onClose={() => setMsg({})}>{error || msg.error}</Alert>
      <Alert type="ok" onClose={() => setMsg({})}>{msg.ok}</Alert>
      {loading ? <Loading /> : p && (
        <>
          <h1>{p.name} <Badge tone="gray" label={p.code} /> {!p.active && <Badge tone="red" label="Inactivo" />}</h1>
          <div className="kpis"><div className="kpi"><span>Existencia actual</span><b>{p.stock}</b><small>unidades</small></div></div>
          {hasRole('INVENTORY_MANAGER') && (
            <div className="two-col">
              <StockForm title="Registrar entrada" onSubmit={change('entries')} />
              <StockForm title="Registrar salida" danger onSubmit={change('exits')} />
            </div>
          )}
          <div className="card">
            <h2>Historial de movimientos</h2>
            {data.movements.length === 0 ? <Empty>Sin movimientos registrados.</Empty> : (
              <table className="stack">
                <thead><tr><th>Fecha</th><th>Tipo</th><th className="money">Cantidad</th><th>Detalle</th><th>Pedido</th><th>Registró</th></tr></thead>
                <tbody>
                  {data.movements.map((m) => (
                    <tr key={m.id}>
                      <td data-label="Fecha">{formatDateTime(m.createdAt)}</td>
                      <td data-label="Tipo"><Badge tone={m.type === 'ENTRY' ? 'green' : 'amber'} label={m.type === 'ENTRY' ? 'Entrada' : 'Salida'} /></td>
                      <td data-label="Cantidad" className="money">{m.type === 'ENTRY' ? '+' : '−'}{m.quantity}</td>
                      <td data-label="Detalle"><span className="truncate">{m.notes}</span></td>
                      <td data-label="Pedido">{m.orderCode || '—'}</td>
                      <td data-label="Registró">{m.user?.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </>
  );
}
