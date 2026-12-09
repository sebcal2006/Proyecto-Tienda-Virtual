import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, query } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Empty from '../../components/Empty.jsx';
import Field from '../../components/Field.jsx';
import AddToCart from './AddToCart.jsx';
import { formatMoney } from '../../utils/format.js';

/** RF-008 y RF-009. Los filtros quedan en la URL, así el botón Atrás del navegador los conserva. */
export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const categoryId = params.get('categoria') || '';
  const [text, setText] = useState(q);

  const categories = useApi(() => api.get('/catalog/categories'), []);
  const products = useApi(() => api.get(`/catalog/products${query({ q, categoryId })}`), [q, categoryId]);

  function search(e) {
    e.preventDefault();
    setParams(Object.fromEntries(Object.entries({ q: text.trim(), categoria: categoryId }).filter(([, v]) => v)));
  }

  const filtered = Boolean(q || categoryId);

  return (
    <>
      <h1>Catálogo de productos</h1>
      <form className="filters" onSubmit={search} role="search">
        <Field label="Buscar" placeholder="Nombre o código" maxLength={120} value={text}
               onChange={(e) => setText(e.target.value)} />
        <Field label="Categoría" as="select" value={categoryId}
               onChange={(e) => setParams(Object.fromEntries(Object.entries({ q, categoria: e.target.value }).filter(([, v]) => v)))}>
          <option value="">Todas</option>
          {(categories.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Field>
        <button className="btn">Buscar</button>
        {filtered && <button type="button" className="btn ghost" onClick={() => { setText(''); setParams({}); }}>Limpiar</button>}
      </form>

      <Alert>{products.error}</Alert>
      {products.loading ? <Loading /> : (
        <>
          {products.data?.length === 0 && (
            <Empty>{filtered ? 'No se encontraron productos con ese criterio.' : 'No hay productos disponibles en este momento.'}</Empty>
          )}
          <ul className="grid" aria-label="Productos">
            {(products.data || []).map((p) => (
              <li key={p.id} className="card product">
                <Link to={`/catalogo/${p.id}`} className="thumb" aria-hidden="true" tabIndex={-1}>{p.name.charAt(0)}</Link>
                <span className="cat">{p.category.name}</span>
                <h2 className="product-name"><Link to={`/catalogo/${p.id}`}>{p.name}</Link></h2>
                <p className="price">{formatMoney(p.price)}</p>
                <p className={`stock${!p.available ? ' out' : p.lowStock ? ' low' : ''}`}>
                  {p.available ? `${p.stock} disponibles` : 'Agotado'}
                </p>
                <AddToCart product={p} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
