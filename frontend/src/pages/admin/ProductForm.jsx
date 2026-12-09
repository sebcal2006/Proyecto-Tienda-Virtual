import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import useApi from '../../components/useApi.js';
import Alert from '../../components/Alert.jsx';
import Loading from '../../components/Loading.jsx';
import Field from '../../components/Field.jsx';
import BackLink from '../../components/BackLink.jsx';

/** RF-005 (registrar) y RF-006 (modificar). El producto nuevo entra con existencia 0. */
export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const categories = useApi(() => api.get('/catalog/categories'), []);
  const product = useApi(() => (editing ? api.get(`/admin/products/${id}`) : Promise.resolve(null)), [id]);
  const [form, setForm] = useState({ code: '', name: '', description: '', price: '', categoryId: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const p = product.data;
    if (p) setForm({ code: p.code, name: p.name, description: p.description || '', price: p.price, categoryId: p.category.id });
  }, [product.data]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = {};
    if (!editing && !/^[A-Za-z0-9-]{1,30}$/.test(form.code.trim())) v.code = 'El código solo admite letras, números y guiones (máximo 30)';
    if (form.name.trim().length < 3) v.name = 'El nombre debe tener entre 3 y 120 caracteres';
    const price = Number(form.price);
    if (form.price === '' || Number.isNaN(price)) v.price = 'Ingrese el precio';
    else if (price < 0) v.price = 'El precio no puede ser negativo';
    else if (price === 0) v.price = 'El precio debe ser mayor que cero';
    if (!form.categoryId) v.categoryId = 'Seleccione una categoría';
    setErrors(v);
    if (Object.keys(v).length) { setError('Revise los campos marcados'); return; }
    setError('');
    const body = { code: form.code.trim(), name: form.name.trim(), description: form.description.trim(), price, categoryId: Number(form.categoryId) };
    try {
      const saved = editing ? await api.put(`/admin/products/${id}`, body) : await api.post('/admin/products', body);
      navigate('/admin/productos', { state: { flash: editing ? `Producto ${saved.code} actualizado`
        : `Producto ${saved.code} creado con existencia 0. Las unidades se cargan con una entrada de inventario` } });
    } catch (err) {
      setError(err.message);
      setErrors(err.fields);
    }
  }

  if (categories.loading || product.loading) return <Loading />;
  return (
    <div className="narrow">
      <BackLink to="/admin/productos">Volver a productos</BackLink>
      <h1>{editing ? `Editar ${product.data?.name || ''}` : 'Nuevo producto'}</h1>
      <Alert>{error || categories.error || product.error}</Alert>
      <form className="card form" onSubmit={submit} noValidate>
        <Field label="Código" required={!editing} maxLength={30} placeholder="ACC-010" value={form.code} onChange={set('code')}
               error={errors.code} disabled={editing}
               hint={editing ? 'El código no se cambia porque identifica al producto en ventas y facturas.' : undefined} />
        <Field label="Nombre" required minLength={3} maxLength={120} value={form.name} onChange={set('name')} error={errors.name} />
        <Field label="Descripción" as="textarea" maxLength={500} value={form.description} onChange={set('description')}
               error={errors.description} hint={`${form.description.length}/500`} />
        <Field label="Precio (COP)" type="number" required min={1} step="0.01" inputMode="decimal" value={form.price}
               onChange={set('price')} error={errors.price} />
        <Field label="Categoría" as="select" required value={form.categoryId} onChange={set('categoryId')} error={errors.categoryId}>
          <option value="">Seleccione…</option>
          {(categories.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Field>
        {editing
          ? <p className="muted">Existencia actual: {product.data?.stock} unidades (se cambia desde Inventario).</p>
          : <p className="muted">El producto se crea con existencia 0. Las unidades se cargan desde Inventario con una entrada.</p>}
        <button className="btn">{editing ? 'Guardar cambios' : 'Crear producto'}</button>
      </form>
    </div>
  );
}
