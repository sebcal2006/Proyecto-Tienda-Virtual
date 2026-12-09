import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setUnauthorizedHandler, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

/**
 * Sesión del usuario. El rol NO lo elige el usuario: lo devuelve el backend
 * después de verificar el correo y la contraseña contra la base de datos.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const navigate = useNavigate();

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      navigate('/login?expirada', { replace: true });
    });
  }, [logout, navigate]);

  // Al recargar la página se recupera el usuario con el token guardado.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api.get('/auth/me')
      .then(setUser)
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const session = await api.post('/auth/login', { email, password });
    tokenStore.set(session.token);
    setUser(session.user);
    return session.user;
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login,
    logout,
    hasRole: (...roles) => Boolean(user?.roles.some((r) => roles.includes(r.name))),
  }), [user, loading, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
