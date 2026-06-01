'use client';

import {
  clearStoredAuthSession,
  createApiClient,
  createSessionApiClient,
  readStoredAuthSession,
  writeStoredAuthSession,
} from '@plantstreet/shared';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

type AuthUser = {
  id: string;
  email: string;
  displayName: string;
  role: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  authReady: boolean;
  isAuthenticated: boolean;
  api: ReturnType<typeof createSessionApiClient>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const api = useMemo(() => createSessionApiClient(), []);

  useEffect(() => {
    const session = readStoredAuthSession();
    if (session) {
      setUser(session.user);
      setToken(session.accessToken);
      api.setToken(session.accessToken);
    }
    setAuthReady(true);
  }, [api]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await createApiClient().post<{ accessToken: string; user: AuthUser }>(
        '/auth/login',
        { email, password },
      );
      writeStoredAuthSession({ user: res.user, accessToken: res.accessToken });
      setUser(res.user);
      setToken(res.accessToken);
      api.setToken(res.accessToken);
    },
    [api],
  );

  const logout = useCallback(() => {
    clearStoredAuthSession();
    setUser(null);
    setToken(null);
    api.clearToken();
  }, [api]);

  const isAuthenticated = Boolean(user && token);

  return (
    <AuthContext.Provider
      value={{ user, token, authReady, isAuthenticated, api, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
