import type { TemplateContext } from '../../utils/templates.js';

/**
 * Generates `src/lib/i18n.ts` — the i18next runtime configuration.
 *
 * Wires react-i18next together with the browser language detector and the JSON
 * locale files under `src/locales/`. Importing this module (see `main.tsx`)
 * initializes i18next before the app renders.
 */
export function generateI18nConfig(_context: TemplateContext): string {
  return `import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from '@/locales/en/common.json';
import es from '@/locales/es/common.json';

export const defaultNS = 'common';

export const resources = {
  en: { common: en },
  es: { common: es },
} as const;

export const supportedLanguages = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
] as const;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: ['en', 'es'],
    defaultNS,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
`;
}
