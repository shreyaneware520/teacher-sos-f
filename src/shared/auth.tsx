import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { api, ApiError, setToken, setUnauthorizedHandler } from './api';

export type Role = 'admin' | 'teacher' | 'student';
export type User = {
  userId: string; email: string; role: Role; name: string;
  employeeId?: string; studentId?: string; classAssigned?: string; phone?: string; designation?: string;
};
type Session = { token: string; user: User };
type AuthValue = {
  user: User | null; checking: boolean; ended: boolean;
  login: (identifier: string, password: string, role: Role, remember: boolean) => Promise<User>;
  logout: () => void; replaceToken: (token: string) => void;
};

const AuthContext = React.createContext<AuthValue | null>(null);
export const useAuth = () => {
  const value = React.useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
};

const stores = () => [window.localStorage, window.sessionStorage];
function readSession(key: string): Session | null {
  for (const store of stores()) {
    try {
      const session = JSON.parse(store.getItem(key) || 'null') as Session | null;
      if (session?.token && session.user?.role) return session;
    } catch { /* An unreadable saved session is the same as none. */ }
  }
  return null;
}

/** `portal` decides which accounts the backend accepts, exactly as for the two mobile apps. */
export function AuthProvider({ portal, children }: { portal: 'admin-app' | 'teacher-student-app'; children: React.ReactNode }) {
  const key = `sos_${portal}_session`;
  const [session, setSession] = React.useState<Session | null>(() => {
    const saved = readSession(key);
    setToken(saved?.token ?? null);
    return saved;
  });
  const [checking, setChecking] = React.useState(!!session);
  const [ended, setEnded] = React.useState(false);

  const clear = React.useCallback(() => {
    stores().forEach((store) => store.removeItem(key));
    setToken(null);
    setSession(null);
  }, [key]);

  React.useEffect(() => {
    setUnauthorizedHandler(() => { clear(); setEnded(true); });
    // Signing out in one tab signs out the others.
    const onStorage = (event: StorageEvent) => { if (event.key === key && !event.newValue) clear(); };
    window.addEventListener('storage', onStorage);
    return () => { setUnauthorizedHandler(undefined); window.removeEventListener('storage', onStorage); };
  }, [clear, key]);

  React.useEffect(() => {
    if (!checking) return;
    api('/auth/me')
      .catch((error) => { if (error instanceof ApiError && error.status === 403) clear(); })
      .finally(() => setChecking(false));
  }, []);

  const value = React.useMemo<AuthValue>(() => ({
    user: session?.user ?? null, checking, ended,
    async login(identifier, password, role, remember) {
      const next = await api<Session>('/auth/login', { method: 'POST', body: { identifier: identifier.trim(), password, role, clientApp: portal } });
      clear();
      (remember ? window.localStorage : window.sessionStorage).setItem(key, JSON.stringify(next));
      setToken(next.token);
      setSession(next);
      setEnded(false);
      return next.user;
    },
    logout() { clear(); setEnded(false); },
    replaceToken(token) {
      if (!session) return;
      const next = { ...session, token };
      (window.localStorage.getItem(key) ? window.localStorage : window.sessionStorage).setItem(key, JSON.stringify(next));
      setToken(token);
      setSession(next);
    }
  }), [session, checking, ended, clear, key, portal]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Shows its pages only to the given role. The backend checks the role again on every request. */
export function RequireRole({ role, loginPath }: { role: Role; loginPath: string }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <div className="grid min-h-dvh place-items-center text-muted" role="status">Checking your session…</div>;
  if (!user) return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return <Outlet />;
}
