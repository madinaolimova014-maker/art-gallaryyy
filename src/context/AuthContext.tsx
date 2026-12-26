import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { museumApi, setAuthToken } from '../lib/api.ts';
import type { User } from '../types.ts';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  adminSetupRequired: boolean;
  envAdminPasscodeConfigured: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  claimAdmin: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  updateProfile: (payload: { name?: string; bio?: string }) => Promise<User>;
  refreshStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminSetupRequired, setAdminSetupRequired] = useState(false);
  const [envAdminPasscodeConfigured, setEnvAdminPasscodeConfigured] = useState(false);

  const refreshStatus = useCallback(async () => {
    try {
      const status = await museumApi.authStatus();
      setAdminSetupRequired(status.adminSetupRequired);
      setEnvAdminPasscodeConfigured(status.envAdminPasscodeConfigured);
      if (status.user) {
        setUser(status.user);
      }
    } catch {
      // Keep current flags
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await museumApi.login({ email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await museumApi.register({ name, email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const claimAdmin = useCallback(async (name: string, email: string, password: string) => {
    const res = await museumApi.claimAdmin({ name, email, password });
    setAuthToken(res.token);
    setUser(res.user);
    setAdminSetupRequired(false);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    museumApi.logout().catch(() => {
      // Ignore network errors during logout
    });
  }, []);

  const updateProfile = useCallback(async (payload: { name?: string; bio?: string }) => {
    const updated = await museumApi.updateProfile(payload);
    setUser(updated);
    return updated;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        adminSetupRequired,
        envAdminPasscodeConfigured,
        login,
        register,
        claimAdmin,
        logout,
        updateProfile,
        refreshStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
