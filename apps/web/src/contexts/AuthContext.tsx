import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User } from '@/types';
import { getCurrentUser, loginUser, registerUser, logoutUser, initializeData, updateCurrentUser } from '@/services/apiData';
import { cleanInput } from '@/utils/sanitize';
import { rateLimiter } from '@/utils/rateLimiter';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  updateProfile: (data: Pick<User, 'name' | 'email'>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeData();
    getCurrentUser().then(u => {
      setUser(u);
      setLoading(false);
    });
    // Global unhandled promise rejection handler
    const handleRejection = (e: PromiseRejectionEvent) => {
      e.preventDefault();
      console.error('[Unhandled Rejection]', e.reason);
    };
    window.addEventListener('unhandledrejection', handleRejection);
    return () => window.removeEventListener('unhandledrejection', handleRejection);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (!rateLimiter.isAllowed('login', 2000)) throw new Error('Too many attempts. Please wait a moment.');
    const u = await loginUser(cleanInput(email), password);
    setUser(u);
  }, []);

  const register = useCallback(async (email: string, password: string, name: string) => {
    if (!rateLimiter.isAllowed('register', 3000)) throw new Error('Too many attempts. Please wait a moment.');
    const u = await registerUser(cleanInput(email), password, cleanInput(name));
    setUser(u);
  }, []);

  const updateProfile = useCallback(async (data: Pick<User, 'name' | 'email'>) => {
    const u = await updateCurrentUser({ name: cleanInput(data.name), email: cleanInput(data.email) });
    setUser(u);
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
