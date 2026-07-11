import type { TemplateContext } from '../../utils/templates.js';

export function generateAuthContext(context: TemplateContext): string {
  return `import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import {
  login as apiLogin,
  getCurrentUser,
  setupAuthInterceptors,
  type LoginCredentials,
  type User,
} from '@/lib/api';
import { isTokenExpired } from '@/lib/utils';
import { TOKEN_STORAGE_KEY } from '@/lib/constants';
import type { AxiosError } from 'axios';

export interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refetchUser: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const getInitialToken = (): string | null => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (storedToken && isTokenExpired(storedToken)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      return null;
    }
    return storedToken;
  };

  const [token, setToken] = useState<string | null>(getInitialToken);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!!getInitialToken());
  const [error, setError] = useState<string | null>(null);

  const getToken = useCallback((): string | null => {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }, []);

  const setAuthToken = useCallback((newToken: string): void => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
  }, []);

  const clearAuthToken = useCallback((): void => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
  }, []);

  const fetchUser = useCallback(
    async (options: { setLoading?: boolean } = {}): Promise<User | null> => {
      const { setLoading = false } = options;
      if (setLoading) setIsLoading(true);
      try {
        const userData = await getCurrentUser();
        setUser(userData);
        return userData;
      } catch {
        setUser(null);
        return null;
      } finally {
        if (setLoading) setIsLoading(false);
      }
    },
    []
  );

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<void> => {
      setError(null);
      setIsLoading(true);
      try {
        // Optional development-only auth bypass. Disabled by default.
        // To enable, set the following in your .env (never in production):
        //   VITE_ENABLE_DEV_AUTH=true
        //   VITE_DEV_AUTH_USERNAME=<your dev username>
        //   VITE_DEV_AUTH_PASSWORD=<your dev password>
        // No credentials are hardcoded in source.
        const devAuthEnabled = import.meta.env.VITE_ENABLE_DEV_AUTH === 'true';
        const devAuthUser = import.meta.env.VITE_DEV_AUTH_USERNAME;
        const devAuthPass = import.meta.env.VITE_DEV_AUTH_PASSWORD;
        if (
          devAuthEnabled &&
          devAuthUser &&
          devAuthPass &&
          credentials.phone_number === devAuthUser &&
          credentials.password === devAuthPass
        ) {
          // Mock successful login with a fake token for local development.
          const devToken = 'dev-token-' + Date.now();
          setAuthToken(devToken);
          setUser({
            id: '1',
            user_name: 'Development User',
            user_phone_no: devAuthUser,
            roles: ['admin', 'user'],
          });
          setIsLoading(false);
          return;
        }

        const response = await apiLogin(credentials);
        setAuthToken(response.access_token);
        await fetchUser({ setLoading: false });
      } catch (error) {
        const err = error as AxiosError<{ detail?: string | unknown }>;
        if (err.response?.status === 401) {
          setError('Incorrect phone number or password. Please check and try again.');
        } else if (err.response?.data?.detail) {
          const details = err.response.data.detail;
          setError(typeof details === 'string' ? details : 'Login failed. Please try again.');
        } else {
          const message = err instanceof Error ? err.message : 'Login failed';
          setError(message);
        }
        setIsLoading(false);
        throw err;
      }
    },
    [setAuthToken, fetchUser]
  );

  const logout = useCallback((): void => {
    clearAuthToken();
  }, [clearAuthToken]);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  useEffect(() => {
    const cleanup = setupAuthInterceptors(getToken, logout);
    return cleanup;
  }, [getToken, logout]);

  useEffect(() => {
    const hasValidToken = token && !isTokenExpired(token);
    if (hasValidToken) {
      fetchUser({ setLoading: true });
    } else {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === TOKEN_STORAGE_KEY) {
        const newToken = e.newValue;
        if (newToken) {
          if (isTokenExpired(newToken)) {
            clearAuthToken();
          } else {
            setToken(newToken);
          }
        } else {
          setToken(null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [clearAuthToken]);

  const value: AuthContextValue = {
    isAuthenticated: !!token && !isTokenExpired(token),
    isLoading,
    user,
    login,
    logout,
    refetchUser: async () => {
      await fetchUser();
    },
    error,
    clearError,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
`;
}
