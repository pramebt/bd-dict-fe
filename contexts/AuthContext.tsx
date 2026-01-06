'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types/dictionary';
import { getMe, getUserFromStorage, isAuthenticated, logout as authLogout } from '@/services/auth.service';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // โหลด user จาก localStorage ก่อน
    const storedUser = getUserFromStorage();
    if (storedUser) {
      setUser(storedUser);
    }

    // ถ้ามี token ให้ดึงข้อมูล user จาก server
    if (isAuthenticated()) {
      refreshUser();
    } else {
      setLoading(false);
    }
  }, []);

  async function refreshUser() {
    try {
      const userData = await getMe();
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      // ถ้าไม่สำเร็จให้ลบ token
      authLogout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  function login(userData: User) {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  }

  function logout() {
    authLogout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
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

