import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Loading from '../components/Loading.jsx';

/** Protege una ruta: sin sesión va al inicio de sesión; sin el rol, a "Acceso denegado". */
export default function RequireRole({ roles, children }) {
  const { user, loading, hasRole } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !hasRole(...roles)) return <Navigate to="/acceso-denegado" replace />;
  return children;
}
