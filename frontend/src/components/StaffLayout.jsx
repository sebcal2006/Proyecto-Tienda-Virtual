import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { menu } from '../modules.js';

/**
 * Diseño del personal: menú lateral que en pantallas menores de 1024 px se
 * convierte en un panel desplegable con el botón "Menú". Solo muestra las
 * opciones de los roles del usuario (las demás no se dibujan).
 */
export default function StaffLayout() {
  const { user, hasRole, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const items = menu.filter((m) => hasRole(...m.roles));
  const groups = [...new Set(items.map((m) => m.group))];

  return (
    <div className="staff">
      <a className="skip" href="#main">Saltar al contenido</a>
      <header className="staff-top">
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="staff-nav"
                onClick={() => setOpen((o) => !o)}>
          ☰ Menú
        </button>
        <Link className="brand" to="/">Tienda<span>Virtual</span></Link>
      </header>
      <aside id="staff-nav" className={`sidebar${open ? ' open' : ''}`} aria-label="Menú del personal">
        <Link className="brand" to="/">Tienda<span>Virtual</span></Link>
        <p className="who">{user?.name}</p>
        <nav>
          {groups.map((g) => (
            <div key={g} className="nav-group">
              <span className="group">{g}</span>
              {items.filter((m) => m.group === g).map((m) => (
                <NavLink key={m.to} to={m.to} end={m.end}>{m.label}</NavLink>
              ))}
            </div>
          ))}
          <NavLink to="/catalogo">Ver catálogo</NavLink>
        </nav>
        <button type="button" className="link light" onClick={() => { logout(); navigate('/login?salida'); }}>
          Cerrar sesión
        </button>
      </aside>
      {open && <div className="backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}
      <main id="main" className="content">
        <Outlet />
      </main>
    </div>
  );
}
