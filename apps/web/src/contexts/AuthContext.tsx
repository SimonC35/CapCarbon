import {
  createContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import type { AuthUserDto } from '@carbonsite/types';
import { getToken, setToken, clearToken, decodeToken } from '../lib/auth';

export interface AuthContextValue {
  user: AuthUserDto | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUserDto) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  const [token, setTokenState] = useState<string | null>(() => {
    // Restore from localStorage on mount; validate expiry
    const stored = getToken();
    if (!stored) return null;
    const decoded = decodeToken(stored);
    if (!decoded) {
      clearToken();
      return null;
    }
    return stored;
  });

  const [user, setUser] = useState<AuthUserDto | null>(() => {
    const stored = getToken();
    if (!stored) return null;
    return decodeToken(stored);
  });

  const login = useCallback((newToken: string, newUser: AuthUserDto) => {
    setToken(newToken);
    setTokenState(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    setUser(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  // Listen for 401 events dispatched by the API client
  useEffect(() => {
    const handler = () => logout();
    window.addEventListener('auth:unauthorized', handler);
    return () => window.removeEventListener('auth:unauthorized', handler);
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: token !== null && user !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
