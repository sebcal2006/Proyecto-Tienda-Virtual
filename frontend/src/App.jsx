import { Navigate, Route, Routes } from 'react-router-dom';
import ClientLayout from './components/ClientLayout.jsx';
import StaffLayout from './components/StaffLayout.jsx';
import RequireRole from './auth/RequireRole.jsx';
import { useAuth } from './auth/AuthContext.jsx';
import { landingFor } from './utils/roles.js';
import { routes } from './modules.js';
import Loading from './components/Loading.jsx';
import NotFound from './pages/public/NotFound.jsx';

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return <Navigate to={user ? landingFor(user) : '/catalogo'} replace />;
}

const wrap = (r) => (r.roles ? <RequireRole roles={r.roles}>{r.element}</RequireRole> : r.element);

export default function App() {
  const client = routes.filter((r) => r.layout !== 'staff' && r.layout !== 'none');
  const staff = routes.filter((r) => r.layout === 'staff');
  const bare = routes.filter((r) => r.layout === 'none');
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {bare.map((r) => <Route key={r.path} path={r.path} element={wrap(r)} />)}
      <Route element={<ClientLayout />}>
        {client.map((r) => <Route key={r.path} path={r.path} element={wrap(r)} />)}
      </Route>
      <Route element={<StaffLayout />}>
        {staff.map((r) => <Route key={r.path} path={r.path} element={wrap(r)} />)}
      </Route>
      <Route element={<ClientLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
