import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loginAccount, loadCurrentUser, registerAccount } from './api.js';
import { clearAuth, readAuth, saveAuth } from '../../lib/authStorage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!readAuth()) {
      setLoading(false);
      return;
    }
    loadCurrentUser()
      .then(setUser)
      .catch(() => clearAuth())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (values) => {
    const result = await loginAccount(values);
    saveAuth({ token: result.token, expiresAt: Date.parse(result.expiresAt), user: result.user });
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback(registerAccount, []);
  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [
    user, loading, login, register, logout,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
