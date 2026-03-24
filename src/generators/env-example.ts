import type { TemplateContext } from '../utils/templates.js';

export function generateEnvExample(context: TemplateContext): string {
  return `# API Configuration
VITE_SERVER_URL=http://localhost:8000

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=false
`;
}
