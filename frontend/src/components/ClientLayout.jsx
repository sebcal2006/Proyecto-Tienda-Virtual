import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { isStaff, landingFor } from '../utils/roles.js';
import { useCartUnits } from '../utils/cartStore.js';

/** Barra superior para visitantes y clientes. */
export default function ClientLayout() {
  const { user, hasRole, logout } = useAuth();
  const units = useCartUnits(hasRole('CUSTOMER'));
  const navigate = useNavigate();
  return (
    <>
      <a className="skip" href="#main">Saltar al contenido</a>
      <header className="topbar">
        <Link className="brand" to="/catalogo">Tienda<span>Virtual</span></Link>
        <nav aria-label="Navegación principal">
          <NavLink to="/catalogo">Catálogo</NavLink>
          {hasRole('CUSTOMER') && (
            <>
              <NavLink to="/mis-pedidos">Mis pedidos</NavLink>
              <NavLink to="/carrito" aria-label={`Carrito, ${units} unidades`}>
                Carrito <span className="pill">{units}</span>
              </NavLink>
            </>
          )}
          {user && isStaff(user) && <NavLink to={landingFor(user)}>Mi módulo</NavLink>}
          {user ? (
            <>
              <span className="who">{user.name}</span>
              <button type="button" className="link" onClick={() => { logout(); navigate('/login?salida'); }}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Iniciar sesión</NavLink>
              <Link className="btn btn-small" to="/registro">Crear cuenta</Link>
            </>
          )}
        </nav>
      </header>
      <main id="main" className="container">
        <Outlet />
      </main>
    </>
  );
}
