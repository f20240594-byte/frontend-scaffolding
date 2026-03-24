import type { TemplateContext } from '../utils/templates.js';

export function generateApiTs(context: TemplateContext): string {
  return `import axios, { type AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_SERVER_URL ?? '';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface LoginCredentials {
  phone_number: string;
  password: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
}

export interface User {
  id: string;
  user_name: string;
  user_phone_no: string;
  roles: string[];
}

export interface ApiError {
  detail: string;
}

/**
 * Login API call
 */
export async function login(credentials: LoginCredentials): Promise<AuthToken> {
  const response = await apiClient.post<AuthToken>('/api/v1/auth/login', credentials);
  return response.data;
}

/**
 * Get current user details
 */
export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get<User>('/api/v1/auth/me');
  return response.data;
}

/**
 * Setup auth interceptors for automatic token handling
 */
export function setupAuthInterceptors(
  getToken: () => string | null,
  onUnauthorized: () => void
): () => void {
  const requestInterceptor = apiClient.interceptors.request.use(
    (config) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = \`Bearer \${token}\`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  const responseInterceptor = apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        onUnauthorized();
      }
      return Promise.reject(error);
    }
  );

  return () => {
    apiClient.interceptors.request.eject(requestInterceptor);
    apiClient.interceptors.response.eject(responseInterceptor);
  };
}
`;
}
