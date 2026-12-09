import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Empty from '../../components/Empty.jsx';
import Badge from '../../components/Badge.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

/** RF-041 (generar factura) y RF-042 (consultar facturas). */
export default function Billing() {
  const { hasRole } = useAuth();
  const billing = hasRole('BILLING_MANAGER');
  const pending = useApi(() => (billing ? api.get('/invoices/pending') : Promise.resolve([])), [billing]);
  const invoices = useApi(() => api.get('/invoices'), []);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function generate(order) {
    setError('');
    try {
      const inv = await api.post('/invoices', { orderId: order.id });
      navigate(`/facturacion/${inv.id}`, { state: { flash: `Factura ${inv.number} generada` } });
    } catch (err) {
      setError(err.message);
      pending.reload();
    }
  }

  return (
    <>
      <h1>Facturación</h1>
      <Alert onClose={() => setError('')}>{error || pending.error || invoices.error}</Alert>
      {billing && (
        <div className="card">
          <h2>Pedidos por facturar</h2>
          <p className="muted">Pedidos no cancelados sin factura; los pedidos en línea deben tener el pago aprobado.</p>
          {pending.loading ? <Loading /> : pending.data?.length === 0 ? <Empty>No hay pedidos pendientes de facturar.</Empty> : (
            <table className="stack">
              <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Canal</th><th>Estado</th><th className="money">Total</th><th><span className="skip">Acción</span></th></tr></thead>
              <tbody>
                {pending.data?.map((o) => (
                  <tr key={o.id}>
                    <td data-label="Pedido"><b>{o.code}</b></td>
                    <td data-label="Fecha">{formatDate(o.createdAt)}</td>
                    <td data-label="Cliente"><span className="truncate">{o.customerName}</span></td>
                    <td data-label="Canal">{o.channelLabel}</td>
                    <td data-label="Estado"><Badge value={o.status.value} label={o.status.label} /></td>
                    <td data-label="Total" className="money">{formatMoney(o.total)}</td>
                    <td data-label=""><button type="button" className="btn btn-small" onClick={() => generate(o)}>Generar factura</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      <div className="card">
        <h2>Facturas generadas</h2>
        {!billing && <p className="muted">Consulta de solo lectura (administrador).</p>}
        {invoices.loading ? <Loading /> : invoices.data?.length === 0 ? <Empty>Aún no hay facturas.</Empty> : (
          <table className="stack">
            <thead><tr><th>Número</th><th>Fecha</th><th>Pedido</th><th>Cliente</th><th className="money">Subtotal</th><th className="money">IVA</th><th className="money">Total</th><th><span className="skip">Ver</span></th></tr></thead>
            <tbody>
              {invoices.data?.map((i) => (
                <tr key={i.id}>
                  <td data-label="Número"><b>{i.number}</b></td>
                  <td data-label="Fecha">{formatDate(i.issuedAt)}</td>
                  <td data-label="Pedido">{i.orderCode}</td>
                  <td data-label="Cliente"><span className="truncate">{i.customer.name}</span></td>
                  <td data-label="Subtotal" className="money">{formatMoney(i.subtotal)}</td>
                  <td data-label="IVA" className="money">{formatMoney(i.tax)}</td>
                  <td data-label="Total" className="money"><b>{formatMoney(i.total)}</b></td>
                  <td data-label=""><Link to={`/facturacion/${i.id}`}>Ver factura</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
