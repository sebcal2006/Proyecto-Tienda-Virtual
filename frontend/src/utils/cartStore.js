import { useEffect, useSyncExternalStore } from 'react';
import { api } from '../api/client.js';

// Número de unidades en el carrito, compartido entre la barra superior y las páginas del cliente.
// No es una copia del carrito: el carrito vive en la base de datos y se consulta a la API.
let units = 0;
const listeners = new Set();

export function setCartUnits(n) {
  units = n || 0;
  listeners.forEach((l) => l());
}

export function useCartUnits(isCustomer) {
  const value = useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => units
  );
  useEffect(() => {
    if (!isCustomer) { setCartUnits(0); return; }
    api.get('/cart').then((c) => setCartUnits(c.units)).catch(() => {});
  }, [isCustomer]);
  return value;
}
