import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAuthToken } from '../services/api.ts';
import type { UserProfile } from '../types/index.ts';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  adminSetupRequired: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (fullName: string, email: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  claimAdmin: () => Promise<UserProfile>;
  updateProfile: (fullName: string) => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminSetupRequired, setAdminSetupRequired] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.getMe();
      setUser(res.user);
      setAdminSetupRequired(res.adminSetupRequired);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login({ email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const res = await api.register({ fullName, email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setAuthToken(null);
      setUser(null);
    }
  }, []);

  const claimAdmin = useCallback(async () => {
    const res = await api.claimAdmin();
    setUser(res.user);
    setAdminSetupRequired(false);
    return res.user;
  }, []);

  const updateProfile = useCallback(async (fullName: string) => {
    const res = await api.updateProfile(fullName);
    setUser(res.user);
    return res.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        adminSetupRequired,
        login,
        register,
        logout,
        refreshUser,
        claimAdmin,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
