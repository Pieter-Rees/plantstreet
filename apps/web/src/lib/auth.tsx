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
  register: (email: string, password: string, displayName: string) => Promise<void>;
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

  const persist = useCallback(
    (authUser: AuthUser, accessToken: string) => {
      writeStoredAuthSession({ user: authUser, accessToken });
      setUser(authUser);
      setToken(accessToken);
      api.setToken(accessToken);
    },
    [api],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await createApiClient().post<{ accessToken: string; user: AuthUser }>(
        '/auth/login',
        { email, password },
      );
      persist(res.user, res.accessToken);
    },
    [persist],
  );

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      const res = await createApiClient().post<{ accessToken: string; user: AuthUser }>(
        '/auth/register',
        { email, password, displayName },
      );
      persist(res.user, res.accessToken);
    },
    [persist],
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
      value={{ user, token, authReady, isAuthenticated, api, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
