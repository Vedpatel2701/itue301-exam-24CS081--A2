// src/context/AuthContext.jsx
// Task 1: Global authentication state holding { customer, token, role } plus login() and logout()

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore auth state from localStorage on mount
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('sp_token');
      const savedCustomer = localStorage.getItem('sp_customer');
      if (savedToken && savedCustomer) {
        const parsed = JSON.parse(savedCustomer);
        setToken(savedToken);
        setCustomer(parsed);
        setRole(parsed?.role || null);
      }
    } catch {
      localStorage.removeItem('sp_token');
      localStorage.removeItem('sp_customer');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback((newToken, newCustomer) => {
    localStorage.setItem('sp_token', newToken);
    localStorage.setItem('sp_customer', JSON.stringify(newCustomer));
    setToken(newToken);
    setCustomer(newCustomer);
    setRole(newCustomer?.role || null);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_customer');
    setToken(null);
    setCustomer(null);
    setRole(null);
  }, []);

  return (
    <AuthContext.Provider value={{ customer, token, role, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}
