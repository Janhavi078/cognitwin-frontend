import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { User } from '../types';
import { authApi } from '../services/api';
import { storage } from '../services/storage';

interface AuthCtx {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, role: User['role']) => Promise<User>;
  demoLogin: (role: User['role']) => Promise<User>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => storage.get<User | null>('session', null));

  const persist = useCallback((u: User | null) => {
    setUser(u);
    if (u) storage.set('session', u);
    else storage.remove('session');
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      login: async (e, p) => {
        const u = await authApi.login(e, p);
        persist(u);
        return u;
      },
      register: async (n, e, p, r) => {
        const u = await authApi.register(n, e, p, r);
        persist(u);
        return u;
      },
      demoLogin: async (r) => {
        const u = await authApi.demo(r);
        persist(u);
        return u;
      },
      updateProfile: async (patch) => {
        if (!user) return;
        const next = await authApi.updateProfile({ ...user, ...patch });
        persist(next);
      },
      logout: () => persist(null),
    }),
    [user, persist],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
}
