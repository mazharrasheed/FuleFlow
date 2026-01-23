
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { storageService } from '../services/storageService';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('fuel_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = async (username: string, password: string) => {
    // Load current data to check users
    const data = storageService.loadData();
    const foundUser = data.users.find(u => u.username === username && u.password === password);

    if (foundUser) {
      if (!foundUser.active) {
        throw new Error('This account has been deactivated by an administrator.');
      }
      setUser(foundUser);
      localStorage.setItem('fuel_user', JSON.stringify(foundUser));
    } else {
      throw new Error('Invalid security credentials');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('fuel_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
