import type { TemplateContext } from '../utils/templates.js';

export function generateEnvExample(context: TemplateContext): string {
  const authSection = context.includeAuth
    ? `
# Development-only auth bypass.
# Keep disabled in production. When enabled, the app accepts the username and
# password below as a mock login (no backend required). Leave the credentials
# blank to keep the bypass off even if the flag is true.
VITE_ENABLE_DEV_AUTH=false
VITE_DEV_AUTH_USERNAME=
VITE_DEV_AUTH_PASSWORD=
`
    : '';

  return `# API Configuration
VITE_SERVER_URL=http://localhost:8000

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=false
${authSection}`;
}
