import Deliveries from './Deliveries.jsx';

/** Módulo del domiciliario. */
export const routes = [
  { path: '/domiciliario', element: <Deliveries />, roles: ['COURIER'], layout: 'staff' },
];

export const menu = [
  { to: '/domiciliario', label: 'Mis entregas', group: 'Domicilios', roles: ['COURIER'], order: 50 },
];
