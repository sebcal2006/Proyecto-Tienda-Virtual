import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Empty from '../../components/Empty.jsx';
import Badge from '../../components/Badge.jsx';
import { formatMoney } from '../../utils/format.js';

/** Panel del administrador con indicadores. */
export default function Dashboard() {
  const { data: d, error, loading } = useApi(() => api.get('/admin/dashboard'), []);
  return (
    <>
      <h1>Panel del administrador</h1>
      <Alert>{error}</Alert>
      {loading ? <Loading /> : d && (
        <>
          <div className="kpis">
            <div className="kpi"><span>Ventas (sin cancelados)</span><b>{formatMoney(d.sales)}</b><small>{d.orderCount} pedidos</small></div>
            <Link className="kpi" to="/pedidos?estado=PENDING"><span>Pendientes</span><b>{d.pending}</b><small>por preparar</small></Link>
            <Link className="kpi" to="/pedidos?estado=IN_PREPARATION"><span>En preparación</span><b>{d.preparing}</b><small>{d.onTheWay} en camino</small></Link>
            <Link className="kpi" to="/inventario?bajo=1"><span>Existencia baja</span><b>{d.lowStock.length}</b><small>10 unidades o menos</small></Link>
            <Link className="kpi" to="/admin/usuarios"><span>Usuarios</span><b>{d.userCount}</b><small>todas las cuentas</small></Link>
            <Link className="kpi" to="/facturacion"><span>Facturas</span><b>{d.invoiceCount}</b><small>generadas</small></Link>
          </div>
          <div className="two-col">
            <section className="card">
              <h2>Últimos pedidos</h2>
              <table className="stack">
                <thead><tr><th>Pedido</th><th>Cliente</th><th>Estado</th><th className="money">Total</th></tr></thead>
                <tbody>
                  {d.latestOrders.map((o) => (
                    <tr key={o.id}>
                      <td data-label="Pedido"><Link to={`/pedidos/${o.id}`}>{o.code}</Link></td>
                      <td data-label="Cliente"><span className="truncate">{o.customerName}</span></td>
                      <td data-label="Estado"><Badge value={o.status.value} label={o.status.label} /></td>
                      <td data-label="Total" className="money">{formatMoney(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <section className="card">
              <h2>Productos por reponer</h2>
              {d.lowStock.length === 0 ? <Empty>Todos los productos tienen existencia suficiente.</Empty> : (
                <ul className="timeline">
                  {d.lowStock.map((p) => (
                    <li key={p.id}>
                      <Link to={`/inventario/${p.id}`}>{p.name}</Link>
                      <span className={`stock${p.stock === 0 ? ' out' : ' low'}`}>{p.stock} unidades</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
