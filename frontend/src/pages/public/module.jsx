import Login from './Login.jsx';
import Register from './Register.jsx';
import Catalog from './Catalog.jsx';
import ProductDetail from './ProductDetail.jsx';
import Forbidden from './Forbidden.jsx';

/** Páginas públicas: inicio de sesión, registro y catálogo. */
export const routes = [
  { path: '/login', element: <Login />, layout: 'none' },
  { path: '/registro', element: <Register />, layout: 'none' },
  { path: '/catalogo', element: <Catalog /> },
  { path: '/catalogo/:id', element: <ProductDetail /> },
  { path: '/acceso-denegado', element: <Forbidden /> },
];
