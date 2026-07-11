import type { TemplateContext } from '../../utils/templates.js';

/**
 * Sample translation keys used across the generated app (AppLayout nav, etc.).
 * Kept intentionally small — a starting point for real translations.
 */
export function generateEnLocale(_context: TemplateContext): string {
  const messages = {
    app: {
      welcome: 'Welcome to {{name}}',
    },
    nav: {
      menu: 'Menu',
      dashboard: 'Dashboard',
      about: 'About',
    },
    actions: {
      logout: 'Logout',
    },
  };
  return JSON.stringify(messages, null, 2) + '\n';
}

export function generateEsLocale(_context: TemplateContext): string {
  const messages = {
    app: {
      welcome: 'Bienvenido a {{name}}',
    },
    nav: {
      menu: 'Menú',
      dashboard: 'Panel',
      about: 'Acerca de',
    },
    actions: {
      logout: 'Cerrar sesión',
    },
  };
  return JSON.stringify(messages, null, 2) + '\n';
}
