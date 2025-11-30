'use client';

import React, { createContext, useState, useContext, useEffect } from 'react';
import { preloadCsrfToken, invalidateCsrfCache } from './fetch-with-csrf';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  account_status: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  isLoadingPublicSettings: boolean;
  authError: any;
  appPublicSettings: any;
  logout: () => void;
  navigateToLogin: () => void;
  checkAppState: () => void;
  login: (email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USER: User = {
  id: '1',
  email: 'demo@operis360.com',
  full_name: 'Demo User',
  role: 'admin',
  account_status: 'active',
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [appPublicSettings, setAppPublicSettings] = useState(null);

  useEffect(() => {
    // Initialiser le token CSRF au montage de l'application
    preloadCsrfToken().catch(err => {
      console.error('[CSRF] Failed to preload token:', err);
    });

    // Vérifier si un utilisateur est connecté dans localStorage
    const storedUser = localStorage.getItem('operis360_user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (e) {
        console.error('Erreur parsing user:', e);
      }
    }
    setIsLoadingAuth(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoadingAuth(true);
    // Simuler une connexion
    await new Promise(resolve => setTimeout(resolve, 500));

    const mockUser = { ...MOCK_USER, email };
    setUser(mockUser);
    setIsAuthenticated(true);
    localStorage.setItem('operis360_user', JSON.stringify(mockUser));
    setIsLoadingAuth(false);
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('operis360_user');

    // Invalider le cache CSRF lors de la déconnexion
    invalidateCsrfCache();
  };

  const navigateToLogin = () => {
    // Redirection vers login si nécessaire
    logout();
  };

  const checkAppState = () => {
    // Mock function
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      logout,
      navigateToLogin,
      checkAppState,
      login,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
