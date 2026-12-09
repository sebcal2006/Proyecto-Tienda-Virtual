import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import BackLink from '../../components/BackLink.jsx';
import Field from '../../components/Field.jsx';
import AddToCart from './AddToCart.jsx';
import { formatMoney } from '../../utils/format.js';

/** RF-010. */
export default function ProductDetail() {
  const { id } = useParams();
  const { data: p, error, loading } = useApi(() => api.get(`/catalog/products/${id}`), [id]);
  const [qty, setQty] = useState(1);

  return (
    <>
      <BackLink to="/catalogo">Volver al catálogo</BackLink>
      <Alert>{error}</Alert>
      {loading ? <Loading /> : p && (
        <div className="detail">
          <div className="thumb big" aria-hidden="true">{p.name.charAt(0)}</div>
          <div>
            <span className="cat">{p.category.name}</span>
            <h1>{p.name}</h1>
            <p className="muted">Código {p.code}</p>
            <p className="price big">{formatMoney(p.price)}</p>
            {p.description && <p className="text-wrap">{p.description}</p>}
            <p className={`stock${!p.available ? ' out' : p.lowStock ? ' low' : ''}`}>
              {p.available ? `${p.stock} unidades disponibles` : 'Agotado'}
            </p>
            {p.available && (
              <div className="row">
                <Field label="Cantidad" type="number" min={1} max={p.stock} value={qty} className="qty"
                       onChange={(e) => setQty(Math.max(1, Math.min(p.stock, Number(e.target.value) || 1)))} />
              </div>
            )}
            <AddToCart product={p} quantity={qty} />
          </div>
        </div>
      )}
    </>
  );
}
