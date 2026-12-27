import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { auth, googleProvider } from '../lib/firebase.ts';
import { api, setAuthToken, setFirebaseAuthUserId } from '../services/api.ts';
import { syncFirebaseUserProfile } from '../services/firebaseDb.ts';
import type { UserProfile } from '../types/index.ts';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  authReady: boolean;
  isFirebaseUser: boolean;
  adminSetupRequired: boolean;
  signInWithGoogle: () => Promise<UserProfile>;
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
  const [authReady, setAuthReady] = useState(false);
  const [isFirebaseUser, setIsFirebaseUser] = useState(false);
  const [adminSetupRequired, setAdminSetupRequired] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      if (auth.currentUser) {
        const profile = await syncFirebaseUserProfile(auth.currentUser);
        setFirebaseAuthUserId(auth.currentUser.uid);
        setIsFirebaseUser(true);
        setUser(profile);
        setAdminSetupRequired(false);
        return;
      }
      const res = await api.getMe();
      setFirebaseAuthUserId(null);
      setIsFirebaseUser(false);
      setUser(res.user);
      setAdminSetupRequired(res.adminSetupRequired);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setFirebaseAuthUserId(fbUser.uid);
        setIsFirebaseUser(true);
        try {
          const profile = await syncFirebaseUserProfile(fbUser);
          setUser(profile);
          setAdminSetupRequired(false);
        } catch (err) {
          console.error('Failed to sync Firebase user profile:', err);
          setUser({
            id: fbUser.uid,
            fullName: fbUser.displayName || 'Omtecho Couple',
            email: fbUser.email || '',
            role: 'customer',
            status: 'active',
            emailVerified: Boolean(fbUser.emailVerified),
            createdAt: new Date().toISOString(),
          });
        } finally {
          setLoading(false);
          setAuthReady(true);
        }
      } else {
        setFirebaseAuthUserId(null);
        setIsFirebaseUser(false);
        try {
          const res = await api.getMe();
          setUser(res.user);
          setAdminSetupRequired(res.adminSetupRequired);
        } catch {
          setUser(null);
        } finally {
          setLoading(false);
          setAuthReady(true);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    setFirebaseAuthUserId(cred.user.uid);
    setIsFirebaseUser(true);
    const profile = await syncFirebaseUserProfile(cred.user);
    setUser(profile);
    setAdminSetupRequired(false);
    return profile;
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (auth.currentUser) {
      await signOut(auth).catch(() => undefined);
    }
    setFirebaseAuthUserId(null);
    setIsFirebaseUser(false);
    const res = await api.login({ email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    if (auth.currentUser) {
      await signOut(auth).catch(() => undefined);
    }
    setFirebaseAuthUserId(null);
    setIsFirebaseUser(false);
    const res = await api.register({ fullName, email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (auth.currentUser) {
        await signOut(auth);
      } else {
        await api.logout();
      }
    } finally {
      setFirebaseAuthUserId(null);
      setIsFirebaseUser(false);
      setAuthToken(null);
      setUser(null);
    }
  }, []);

  const claimAdmin = useCallback(async () => {
    if (isFirebaseUser && auth.currentUser) {
      const profile = await syncFirebaseUserProfile(auth.currentUser);
      setUser(profile);
      setAdminSetupRequired(false);
      return profile;
    }
    const res = await api.claimAdmin();
    setUser(res.user);
    setAdminSetupRequired(false);
    return res.user;
  }, [isFirebaseUser]);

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
        authReady,
        isFirebaseUser,
        adminSetupRequired,
        signInWithGoogle,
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
