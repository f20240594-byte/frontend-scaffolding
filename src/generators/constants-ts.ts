import type { TemplateContext } from '../utils/templates.js';

export function generateConstantsTs(context: TemplateContext): string {
  return `export const TOKEN_STORAGE_KEY = '${context.packageName}-token';
export const THEME_STORAGE_KEY = '${context.packageName}-theme';

export const API_ROUTES = {
  LOGIN: '/api/v1/auth/login',
  LOGOUT: '/api/v1/auth/logout',
  ME: '/api/v1/auth/me',
} as const;
`;
}
