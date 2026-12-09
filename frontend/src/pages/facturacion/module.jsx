import Billing from './Billing.jsx';
import InvoiceDetail from './InvoiceDetail.jsx';

const roles = ['BILLING_MANAGER', 'ADMIN'];

/** Módulo de facturación (el administrador solo consulta). */
export const routes = [
  { path: '/facturacion', element: <Billing />, roles, layout: 'staff' },
  { path: '/facturacion/:id', element: <InvoiceDetail />, roles, layout: 'staff' },
];

export const menu = [
  { to: '/facturacion', label: 'Facturación', group: 'Operación', roles, order: 31 },
];
