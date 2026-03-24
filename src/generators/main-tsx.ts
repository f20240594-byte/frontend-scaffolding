import type { TemplateContext } from '../utils/templates.js';

export function generateMainTsx(context: TemplateContext): string {
  const stylesImport = context.useTailwind ? `import './styles/globals.css'\n` : '';

  return `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
${stylesImport}import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`;
}
