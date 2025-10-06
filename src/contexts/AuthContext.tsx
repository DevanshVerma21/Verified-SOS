import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { generateToken, verifyToken, getUserById, createUser } from '../utils/mockBackend';
import { calculateTrustScore } from '../utils/trustUtils';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (data: Omit<User, 'id' | 'trustScore'>) => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      const userId = verifyToken(token);
      if (userId) {
        const userData = getUserById(userId);
        if (userData) {
          setUser(userData);
        } else {
          localStorage.removeItem('authToken');
        }
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    // Import demo users dynamically to avoid circular dependencies
    const { authenticateUser } = await import('../utils/demoUsers');
    const authenticatedUser = authenticateUser(email, password);
    
    if (authenticatedUser) {
      const token = generateToken(authenticatedUser);
      localStorage.setItem('authToken', token);
      // Remove password before setting user state
      const { password: _, ...userWithoutPassword } = authenticatedUser;
      setUser(userWithoutPassword);
    } else {
      throw new Error('Invalid credentials');
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
  };

  const register = async (data: Omit<User, 'id' | 'trustScore'>) => {
    const newUser = createUser(data);
    const trustScore = calculateTrustScore(newUser);
    const userWithScore = { ...newUser, trustScore };
    
    const token = generateToken(userWithScore);
    localStorage.setItem('authToken', token);
    setUser(userWithScore);
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...updates };
      const trustScore = calculateTrustScore(updated);
      const userWithScore = { ...updated, trustScore };
      setUser(userWithScore);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        register,
        updateUserProfile,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
