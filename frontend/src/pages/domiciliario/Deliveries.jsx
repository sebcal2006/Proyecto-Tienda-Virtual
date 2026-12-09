import { useState } from 'react';
import { api } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Empty from '../../components/Empty.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { formatDateTime, formatMoney } from '../../utils/format.js';

/** RF-036 (mis entregas), RF-037 (en camino) y RF-038 (entrega o incidencia). */
export default function Deliveries() {
  const { data, error, loading, reload } = useApi(() => api.get('/deliveries/mine'), []);
  const [msg, setMsg] = useState({});
  const [incident, setIncident] = useState({});
  const [incidentError, setIncidentError] = useState({});

  async function act(path, body, ok) {
    setMsg({});
    try {
      await api.post(path, body);
      setMsg({ ok });
      reload();
    } catch (err) {
      setMsg({ error: err.message });
    }
  }

  const active = (data || []).filter((d) => d.status !== 'DELIVERED');
  const done = (data || []).filter((d) => d.status === 'DELIVERED');

  return (
    <>
      <h1>Mis entregas</h1>
      <Alert onClose={() => setMsg({})}>{error || msg.error}</Alert>
      <Alert type="ok" onClose={() => setMsg({})}>{msg.ok}</Alert>
      {loading ? <Loading /> : (
        <>
          {active.length === 0 && <div className="card"><Empty>Sin entregas pendientes.</Empty></div>}
          <ul className="grid wide" aria-label="Entregas pendientes">
            {active.map((d) => (
              <li key={d.id} className="card">
                <div className="title-row">
                  <h2>{d.orderCode}</h2>
                  <Badge value={d.status} label={d.statusLabel} />
                </div>
                <dl>
                  <dt>Cliente</dt><dd>{d.customerName}</dd>
                  <dt>Teléfono</dt><dd>{d.customerPhone ? <a href={`tel:${d.customerPhone}`}>{d.customerPhone}</a> : '—'}</dd>
                  <dt>Dirección</dt><dd>{d.address.address}, {d.address.city}</dd>
                  {d.address.reference && (<><dt>Referencia</dt><dd>{d.address.reference}</dd></>)}
                  <dt>Pedido</dt><dd>{d.units} unidades · {formatMoney(d.total)}</dd>
                  <dt>Asignado</dt><dd>{formatDateTime(d.assignedAt)}</dd>
                </dl>
                {d.incident && <Alert>Incidencia: {d.incident}</Alert>}
                {d.status === 'ASSIGNED' && (
                  <button type="button" className="btn full" onClick={() => act(`/deliveries/${d.id}/on-the-way`, {}, `Pedido ${d.orderCode} en camino`)}>
                    Salí a entregar (en camino)
                  </button>
                )}
                {d.status === 'ON_THE_WAY' && (
                  <>
                    <button type="button" className="btn full" onClick={() => act(`/deliveries/${d.id}/delivered`, {}, `Entrega del pedido ${d.orderCode} confirmada`)}>
                      Confirmar entrega
                    </button>
                    <details>
                      <summary>El cliente no recibió el pedido</summary>
                      <form className="form" noValidate onSubmit={(e) => {
                        e.preventDefault();
                        const text = (incident[d.id] || '').trim();
                        if (!text) { setIncidentError({ [d.id]: 'Describa la incidencia' }); return; }
                        setIncidentError({});
                        act(`/deliveries/${d.id}/incident`, { incident: text }, `Incidencia registrada para el pedido ${d.orderCode}`);
                      }}>
                        <Field label="Qué pasó" as="textarea" maxLength={300} required placeholder="Ej.: nadie atendió en la dirección"
                               value={incident[d.id] || ''} onChange={(e) => setIncident({ ...incident, [d.id]: e.target.value })}
                               error={incidentError[d.id]} hint={`${(incident[d.id] || '').length}/300`} />
                        <button className="btn danger">Registrar incidencia</button>
                      </form>
                    </details>
                  </>
                )}
              </li>
            ))}
          </ul>
          {done.length > 0 && (
            <div className="card">
              <h2>Entregados</h2>
              <table className="stack">
                <thead><tr><th>Pedido</th><th>Cliente</th><th>Ciudad</th><th>Entregado</th></tr></thead>
                <tbody>
                  {done.map((d) => (
                    <tr key={d.id}>
                      <td data-label="Pedido"><b>{d.orderCode}</b></td>
                      <td data-label="Cliente">{d.customerName}</td>
                      <td data-label="Ciudad">{d.address.city}</td>
                      <td data-label="Entregado">{formatDateTime(d.deliveredAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
