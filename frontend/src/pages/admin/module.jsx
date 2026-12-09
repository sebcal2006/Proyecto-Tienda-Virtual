import Dashboard from './Dashboard.jsx';
import Users from './Users.jsx';
import UserForm from './UserForm.jsx';
import Products from './Products.jsx';
import ProductForm from './ProductForm.jsx';

const roles = ['ADMIN'];

/** Módulo del administrador: panel, usuarios y roles, productos. */
export const routes = [
  { path: '/admin', element: <Dashboard />, roles, layout: 'staff' },
  { path: '/admin/usuarios', element: <Users />, roles, layout: 'staff' },
  { path: '/admin/usuarios/nuevo', element: <UserForm />, roles, layout: 'staff' },
  { path: '/admin/usuarios/:id', element: <UserForm />, roles, layout: 'staff' },
  { path: '/admin/productos', element: <Products />, roles, layout: 'staff' },
  { path: '/admin/productos/nuevo', element: <ProductForm />, roles, layout: 'staff' },
  { path: '/admin/productos/:id', element: <ProductForm />, roles, layout: 'staff' },
];

export const menu = [
  { to: '/admin', label: 'Panel', group: 'Administración', roles, order: 10, end: true },
  { to: '/admin/usuarios', label: 'Usuarios y roles', group: 'Administración', roles, order: 11 },
  { to: '/admin/productos', label: 'Productos', group: 'Administración', roles, order: 12 },
];
