import type { TemplateContext } from '../utils/templates.js';

export function generateMainTsx(context: TemplateContext): string {
  const stylesImport = context.useTailwind ? `import './styles/globals.css'\n` : '';
  // Side-effect import: initializes i18next before the app renders.
  const i18nImport = context.useI18n ? `import './lib/i18n'\n` : '';

  return `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
${stylesImport}${i18nImport}import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`;
}
