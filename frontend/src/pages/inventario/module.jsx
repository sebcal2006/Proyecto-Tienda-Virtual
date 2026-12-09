import Inventory from './Inventory.jsx';
import InventoryProduct from './InventoryProduct.jsx';

const roles = ['INVENTORY_MANAGER', 'ADMIN'];

/** Módulo de inventario (el administrador solo consulta). */
export const routes = [
  { path: '/inventario', element: <Inventory />, roles, layout: 'staff' },
  { path: '/inventario/:id', element: <InventoryProduct />, roles, layout: 'staff' },
];

export const menu = [
  { to: '/inventario', label: 'Inventario', group: 'Operación', roles, order: 30 },
];
