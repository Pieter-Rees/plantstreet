import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { clearStoredToken, getStoredToken, setStoredToken } from './api';
import { createApiClient } from '@plantstreet/shared';

type User = { id: string; email: string; displayName: string; role: string };

type AuthContextValue = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const refreshUser = useCallback(async () => {
    const token = await getStoredToken();
    if (!token) {
      setUser(null);
      return;
    }
    const api = createApiClient(token);
    const me = await api.get<User & { role: string }>('/users/me');
    setUser(me);
  }, []);

  useEffect(() => {
    refreshUser().catch(() => setUser(null));
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await createApiClient().post<{ accessToken: string; user: User }>('/auth/login', {
      email,
      password,
    });
    await setStoredToken(res.accessToken);
    setUser(res.user);
  }, []);

  const logout = useCallback(async () => {
    await clearStoredToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth required');
  return ctx;
}
