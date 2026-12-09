import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { setCartUnits } from '../../utils/cartStore.js';

/** Botón para agregar al carrito (RF-023). Visitantes: enlace a iniciar sesión. */
export default function AddToCart({ product, quantity = 1, onDone }) {
  const { user, hasRole } = useAuth();
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!user) return <Link className="btn ghost full" to="/login" state={{ from: `/catalogo/${product.id}` }}>Inicie sesión para comprar</Link>;
  if (!hasRole('CUSTOMER')) return null;

  async function add() {
    setBusy(true);
    try {
      const cart = await api.post('/cart/items', { productId: product.id, quantity });
      setCartUnits(cart.units);
      setMsg({ ok: true, text: 'Agregado al carrito' });
      onDone?.();
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="add-cart">
      <button type="button" className="btn full" disabled={!product.available || busy} onClick={add}>
        {product.available ? 'Agregar al carrito' : 'Agotado'}
      </button>
      {msg && <small className={msg.ok ? 'ok-text' : 'field-error'} role="status">{msg.text}</small>}
    </div>
  );
}
