'use client';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  email: string;
  permission: string;
  menuPermissions?: string[];
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is authenticated on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async (): Promise<boolean> => {
    try {
      const email = localStorage.getItem('email');
      const permission = localStorage.getItem('permission');
      const isLoggedIn = localStorage.getItem('isLoggedIn');

      console.log('Checking auth:', { email, permission, isLoggedIn });

      if (email && permission && isLoggedIn === 'true') {
        // Verify user still exists in database
        const res = await fetch(`/admin/api/users?email=${encodeURIComponent(email)}`);
        if (res.ok) {
          const { user: userData } = await res.json();
          if (userData) {
            console.log('User authenticated:', userData);
            setUser({
              email: userData.email,
              permission: userData.permission,
              menuPermissions: userData.menuPermissions
            });
            setIsLoading(false);
            return true;
          }
        }
      }
      
      console.log('No valid auth found, clearing data');
      // Clear invalid data
      localStorage.removeItem('email');
      localStorage.removeItem('permission');
      localStorage.removeItem('isLoggedIn');
      setUser(null);
      setIsLoading(false);
      return false;
    } catch (error) {
      console.error('Auth check error:', error);
      setUser(null);
      setIsLoading(false);
      return false;
    }
  };

  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<boolean> => {
    try {
      console.log('Attempting login for:', email);
      
      // Try to fetch user from DB
      const res = await fetch(`/admin/api/users?email=${encodeURIComponent(email)}`);
      
      if (res.ok) {
        const { user: userData } = await res.json();
        if (userData.password === password) {
          console.log('Login successful for existing user');
          // Store authentication data
          localStorage.setItem('email', email);
          localStorage.setItem('permission', userData.permission || 'user');
          localStorage.setItem('isLoggedIn', 'true');
          
          if (rememberMe) {
            localStorage.setItem('rememberMe', 'true');
          } else {
            localStorage.removeItem('rememberMe');
          }

          setUser({
            email: userData.email,
            permission: userData.permission,
            menuPermissions: userData.menuPermissions
          });
          
          return true;
        } else {
          console.log('Invalid password for existing user');
        }
      } else if (res.status === 404) {
        console.log('Creating new user account');
        // New user, create account
        const createRes = await fetch('/admin/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            email, 
            password, 
            permission: 'user' 
          }),
        });
        
        if (createRes.ok) {
          console.log('New user account created successfully');
          // Store authentication data
          localStorage.setItem('email', email);
          localStorage.setItem('permission', 'user');
          localStorage.setItem('isLoggedIn', 'true');
          
          if (rememberMe) {
            localStorage.setItem('rememberMe', 'true');
          } else {
            localStorage.removeItem('rememberMe');
          }

          setUser({
            email,
            permission: 'user',
            menuPermissions: []
          });
          
          return true;
        } else {
          console.log('Failed to create new user account');
        }
      }
      
      console.log('Login failed');
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    // Clear all authentication data
    localStorage.removeItem('email');
    localStorage.removeItem('permission');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('rememberMe');
    
    setUser(null);
    
    // Redirect to login page
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    checkAuth
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 