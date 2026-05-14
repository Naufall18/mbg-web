'use client';

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { ApiClient } from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check auth status saat component mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    setLoading(true);
    const savedToken = ApiClient.getAuthToken();

    if (!savedToken) {
      setToken(null);
      setUser(null);
      setLoading(false);
      return;
    }

    // Demo mode: jika token adalah demo token, restore user dari localStorage
    if (savedToken.startsWith('demo-token-')) {
      const savedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
      if (savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser) as User);
      } else {
        ApiClient.removeAuthToken();
      }
      setLoading(false);
      return;
    }

    try {
      const response = await ApiClient.getProfile();
      if (response.success && response.data) {
        setToken(savedToken);
        setUser(response.data as User);
        if (typeof window !== 'undefined') localStorage.setItem('user', JSON.stringify(response.data));
      } else {
        ApiClient.removeAuthToken();
        setToken(null);
        setUser(null);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      ApiClient.removeAuthToken();
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const response = await ApiClient.login(email, password);

      if (response.success && response.data) {
        const { token, user } = response.data as { token: string; user: User };
        ApiClient.setAuthToken(token);
        setToken(token);
        setUser(user);
        if (typeof window !== 'undefined') localStorage.setItem('user', JSON.stringify(user));
        return true;
      } else {
        // ── Demo Mode: jika backend tidak tersedia, izinkan login dengan demo credentials ──
        if (email === 'admin@mbg.test' && password === 'password123') {
          const demoUser: User = { id: 1, name: 'Admin MBG', email: 'admin@mbg.test', role: 'admin' };
          const demoToken = 'demo-token-' + Date.now();
          ApiClient.setAuthToken(demoToken);
          setToken(demoToken);
          setUser(demoUser);
          if (typeof window !== 'undefined') localStorage.setItem('user', JSON.stringify(demoUser));
          return true;
        }
        setError(response.error || 'Email atau password salah');
        return false;
      }
    } catch (err) {
      // ── Demo Mode fallback jika network error ──
      if (email === 'admin@mbg.test' && password === 'password123') {
        const demoUser: User = { id: 1, name: 'Admin MBG', email: 'admin@mbg.test', role: 'admin' };
        const demoToken = 'demo-token-' + Date.now();
        ApiClient.setAuthToken(demoToken);
        setToken(demoToken);
        setUser(demoUser);
        if (typeof window !== 'undefined') localStorage.setItem('user', JSON.stringify(demoUser));
        return true;
      }
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan saat login';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await ApiClient.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      ApiClient.removeAuthToken();
      setToken(null);
      setUser(null);
      setError(null);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    loading,
    error,
    login,
    logout,
    checkAuth,
    isAuthenticated: !!token && !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
