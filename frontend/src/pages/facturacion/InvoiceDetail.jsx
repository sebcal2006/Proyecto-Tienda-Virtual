import { useLocation, useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import BackLink from '../../components/BackLink.jsx';
import { formatDateTime, formatMoney } from '../../utils/format.js';

/** Factura lista para imprimir o guardar como PDF desde el navegador. */
export default function InvoiceDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { data: inv, error, loading } = useApi(() => api.get(`/invoices/${id}`), [id]);
  return (
    <>
      <div className="row no-print">
        <BackLink to="/facturacion">Volver a facturación</BackLink>
        <button type="button" className="btn btn-small" onClick={() => window.print()}>Imprimir o guardar como PDF</button>
      </div>
      <div className="no-print"><Alert type="ok">{location.state?.flash}</Alert></div>
      <Alert>{error}</Alert>
      {loading ? <Loading /> : inv && (
        <article className="card">
          <header className="invoice-head">
            <div>
              <div className="brand big-left">Tienda<span>Virtual</span></div>
              <p className="muted">Productos de tecnología</p>
            </div>
            <div className="r">
              <h1 className="invoice-title">Factura de venta</h1>
              <p><b>{inv.number}</b></p>
              <p className="muted">{formatDateTime(inv.issuedAt)}</p>
            </div>
          </header>
          <dl>
            <dt>Cliente</dt><dd>{inv.customer.name}</dd>
            {inv.customer.document && (<><dt>Documento</dt><dd>{inv.customer.document}</dd></>)}
            <dt>Pedido</dt><dd>{inv.orderCode} · {inv.channelLabel}</dd>
            <dt>Expedida por</dt><dd>{inv.issuedBy?.name}</dd>
          </dl>
          <table>
            <thead><tr><th>Producto</th><th className="money">Cant.</th><th className="money">Precio</th><th className="money">Valor</th></tr></thead>
            <tbody>
              {inv.items.map((i) => (
                <tr key={i.productId}>
                  <td>{i.code} · {i.name}</td>
                  <td className="money">{i.quantity}</td>
                  <td className="money">{formatMoney(i.unitPrice)}</td>
                  <td className="money">{formatMoney(i.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan={3} className="r">Subtotal</td><td className="money">{formatMoney(inv.subtotal)}</td></tr>
              <tr><td colSpan={3} className="r">IVA 19 %</td><td className="money">{formatMoney(inv.tax)}</td></tr>
              <tr><td colSpan={3} className="r"><b>Total</b></td><td className="money total">{formatMoney(inv.total)}</td></tr>
            </tfoot>
          </table>
        </article>
      )}
    </>
  );
}
