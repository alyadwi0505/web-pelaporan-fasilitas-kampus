import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('silafas_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('silafas_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial validation
    const savedToken = localStorage.getItem('silafas_token');
    const savedUser = localStorage.getItem('silafas_user');
    if (savedToken && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch {
        localStorage.removeItem('silafas_token');
        localStorage.removeItem('silafas_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    const authToken = res.token;
    const userData = res.user;

    localStorage.setItem('silafas_token', authToken);
    localStorage.setItem('silafas_user', JSON.stringify(userData));

    setToken(authToken);
    setUser(userData);

    return userData;
  };

  const logout = () => {
    localStorage.removeItem('silafas_token');
    localStorage.removeItem('silafas_user');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin',
    isMahasiswa: user?.role === 'mahasiswa',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
